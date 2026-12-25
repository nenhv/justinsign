# F05-01 — Tải lên PDF và tạo DocumentVersion đầu tiên

<!-- BEGIN FEATURE CONTEXT -->
Rank 7 · M05 Document Management · P0 · Slice S03 · [DETAILED](../../system/implementation-status.md#design-readiness)

- Phụ thuộc F03-01, F03-03 · [gate](../../system/vertical-slices.md) P03 · [support](../../system/dependency-graph.md) private_document_acl, account_audit_append
- [BR](../../system/business-rules.md) BR-03, BR-05, BR05-01, BR05-02 · [Security](../../system/security-invariants.md) SEC-02, SEC-03, SEC-10, SEC-13 · [quyền](../../system/permissions.md) · [WF-05](../../flows/WF-05_upload-quan-tai-lieu-m05.md), [WF-06](../../flows/WF-06_tao-envelope-nhieu-tai-lieu-m06.md)
- [Mô hình logic](../../system/domain-model.md#logical-erd) · BE dự kiến apps/api/src/modules/documents/upload/. Chưa mở DDL, HTTP mới hoặc code cho toàn feature.
<!-- END FEATURE CONTEXT -->

## Quyết định nghiệp vụ

- Chủ thể và quyền: Thành viên đang hoạt động có DOC_CREATE tại workspace đích. M03 chỉ cần phần quyền mặc định riêng cho chủ sở hữu ở lần tạo đầu.
- Lệnh và dữ liệu: M05 · `createDocumentUpload` nhận PDF, tên hiển thị và mã yêu cầu trong scope. Trả Document, DocumentVersion v1, độ dài và digest sau commit.
- Chuyển trạng thái: Stage riêng → đọc lại khớp → khóa và kiểm lại membership, quota, mã yêu cầu → ghi document, v1 AVAILABLE, con trỏ hiện hành, quyền chủ sở hữu M03 và audit M14 cùng transaction.
- Từ chối: Mất quyền hoặc sai digest thì không công bố. Nếu mất phản hồi commit phải tra mã yêu cầu trước khi dọn object, không tự upload lại.
- Cần chốt: Giới hạn byte, trang và điều kiện thu hồi staging sau P03.

## Kịch bản nghiệp vụ

- Mô tả / giá trị: Đưa PDF hợp lệ vào kho cá nhân/tổ chức để đọc, gửi ký, AI xử lý theo quyền.
- Actor/quyền: MEMBER/SENDER, ORG_ADMIN nếu có DOC_CREATE trong workspace đang chọn. Precondition: account active; quota/size policy còn đủ; tạo metadata chưa trùng tên không phải yêu cầu unique toàn tenant.
- Main: chọn PDF → xác thực policy MIME/magic bytes, parser page count, malware/active-content policy → ghi object có checksum → tạo Document và Version v1 AVAILABLE sau khi lưu bền → trả về detail. Alt: hủy upload trước commit; chọn folder có quyền. Exception: timeout, corrupted/encrypted PDF, vượt limit/quota, kiểm định lỗi; hiển thị lỗi theo file, không cấp truy cập/không trỏ currentVersion đến file chưa sẵn sàng; cleanup object mồ côi.
- Post: logical Document thuộc workspace, owner, v1 immutable và audit creation; Slice S03 chưa index AI. Slice S08 chỉ index bản AVAILABLE đã kiểm ACL. Rules BR05-01–03; security: upload limit, safe filename không dùng làm path object, content-disposition, preview isolation, validate lại phía server.
- Dependencies: M01/M03, storage ở mức khái niệm, M14 audit; [Vùng UI](#giao-diện).

## Stable acceptance criteria
| AC ID | Kết quả cần quan sát | Phạm vi |
|---|---|---|
| AC-F05-01-01 | PDF hợp lệ tạo đúng 1 v1/checksum; file không phải PDF/đã hỏng không AVAILABLE; người khác tenant không thấy; retry không tạo duplicates sau request được xác nhận đã commit. | P0 slice; phase expanded AC review |

## Logical implementation context

### Intent and acceptance linkage
- Capability: Upload allowed bounded PDF and publish original immutable version.

### Decision logic and guard
Validate authenticated workspace, DOC_CREATE and quota/policy; stream under bounded size, MIME/magic/parser page check, malformed/encrypted/active-content policy, sanitized display name never storage path. Fixture-only environment for proof; do not assume PDF accepted by browser is safe.

### Request, state and data flow
1. Resolve actor, authoritative resource version/state, permission and scope from server; validate inputs and relevant current policy (not UI authority).
2. Stage private object with generated key; compute SHA-256 and length over exact bytes, verify readback; outside DB transaction storage may fail. Only after durable digest/length match, atomic creation of logical Document + Version v1 AVAILABLE + current pointer/initial ACL/audit. On failure stage not visible; orphan cleanup/reconcile. Retry with exact request identity/committed result when necessary, no content-hash dedup across tenant.
3. Upload progress/error, actual detail only after AVAILABLE; invalid/quota returns actionable safe error, backend unavailable no fake success. No AI job/preview/signing dependency in S03. Safe PDF library ingestion and public verification are separate from SEND eligibility; P0 signing rejects already signed/encrypted/XFA/unsupported PDF without stripping signatures.
4. Failure path must not publish a transition or expose forbidden resource facts; show bounded safe result. Evaluate stale inputs explicitly. Verify exact state/effect inside relevant owner boundary.

### Failure/edge verification and user story
Upload one synthetic valid PDF then download identical digest; reject disguised/malformed/oversized; crash after staging before DB commit, no listed version; retry committed request has one v1; wrong tenant cannot fetch.


## Slice S03 activation and implementation sequence (proposed, NOT_RUN)
**Gate:** P03; **AC:** AC-F05-01-01. No implementation until prerequisite minimum capabilities and mandatory PoC evidence.

| Task | Target / observable result | Verification |
|---|---|---|
| F05-01-A | Inspect actual source, current scope/permissions, compare dependencies; record P03 proof and selected logical design. | Reconciled plan/paths, no future physical contracts. |
| F05-01-B | Upload allowed bounded PDF and publish original immutable version. Freeze only needed current-slice contracts and add owner guard/command. | Real positive and denial/validation test per technical spec. |
| F05-01-C | Implement transaction/state transitions and relevant integrations; validate fault/retry/revocation behavior without speculative infrastructure. | Upload one synthetic valid PDF then download identical digest; reject disguised/malformed/oversized; crash after staging before DB commit, no listed version; retry committed request has one v1; wrong tenant cannot fetch. |
| F05-01-D | Wire only applicable approved UI/real API or worker boundary; demonstrate expected state/errors and update docs from actual code. | AC-F05-01-01; actual integration and browser/technical evidence, no mock completion. |

## Giao diện

<!-- BEGIN SCREEN CONTEXT -->
| Màn hình | Route | Operation thuộc vùng | Thiết kế |
| --- | --- | --- | --- |
| [Screen S11 · Kho tài liệu](../../screens/S11_kho-tai-lieu/spec.md) | /w/:workspaceId/documents | Chưa mở | NOT_DESIGNED |
| [Screen S15 · New/draft step Files](../../screens/S15_new-draft-step-files/spec.md) | /w/:workspaceId/envelopes/:envelopeId/edit/files | Chưa mở | NOT_DESIGNED |
<!-- END SCREEN CONTEXT -->

## Ca kiểm thử

### Activation fixture · NOT_RUN

TC-F05-01-01 → AC-F05-01-01 · P03 · SEC-02/03/13. Upload a bounded synthetic PDF as A. Deny B outside the workspace even with the locator. Require private S3-compatible readback with matching digest and length before publishing one v1 and ACL. Interrupt between blob write and DB commit, then retry. No AVAILABLE orphan or duplicate. A changed payload under the same retry identity must conflict. Reject a malformed PDF without indexing it.

### Kiểm chứng theo tình huống

TC-F05-01-02 → AC-F05-01-01 · NOT_RUN. A có DOC_CREATE. Giữ writer ngay sau readback PDF, thu hồi membership rồi cho tiếp tục. Qua API và PostgreSQL xác nhận không có v1, grant hay audit thành công. Đọc kho bằng tài khoản khác cũng không thấy file.
