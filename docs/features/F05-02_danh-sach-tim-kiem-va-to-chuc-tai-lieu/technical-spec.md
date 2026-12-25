# F05-02 — Danh sách, tìm kiếm và tổ chức tài liệu

<!-- BEGIN FEATURE CONTEXT -->
Rank 9 · M05 Document Management · P0 · Slice S03 · [DETAILED](../../system/implementation-status.md#design-readiness)

- Phụ thuộc F03-04, F05-01 · [gate](../../system/vertical-slices.md) P03 · [support](../../system/dependency-graph.md) —
- [BR](../../system/business-rules.md) BR-03, BR-25, BR05-03, BR05-02, BR05-04 · [Security](../../system/security-invariants.md) SEC-02, SEC-03, SEC-10, SEC-13 · [quyền](../../system/permissions.md) · [WF-05](../../flows/WF-05_upload-quan-tai-lieu-m05.md), [WF-28](../../flows/WF-28_dashboard-quyen-truy-cap-va-tim-kiem-m03-m04-m05-m17.md)
- [Mô hình logic](../../system/domain-model.md#logical-erd) · BE dự kiến apps/api/src/modules/documents/catalog/. Chưa mở DDL, HTTP mới hoặc code cho toàn feature.
<!-- END FEATURE CONTEXT -->

## Quyết định nghiệp vụ

- Chủ thể và quyền: Thành viên có DOC_READ trên từng tài liệu. Đổi tên cần DOC_EDIT, kể cả khi có thể xem.
- Lệnh và dữ liệu: M05 · `listDocuments` nhận filter/sort/cursor, trả metadata, tổng và trang đã giới hạn quyền. `patchDocumentMetadata` nhận tên và revision kỳ vọng, trả revision mới.
- Chuyển trạng thái: Query lọc ACL trước count và sắp xếp có khóa phụ ID. Đổi tên dùng CAS Document và audit M14 cùng commit, DocumentVersion không đổi.
- Từ chối: Cursor khác phạm vi không được nới tập đọc. Conflict revision phải tải lại trước khi sửa tiếp.
- Cần chốt: Tập sort và khóa phân trang theo query thực, tag/folder để sau P0.

## Kịch bản nghiệp vụ

**Phạm vi** · List, metadata/search cơ bản; folder/tag SHOULD.

- Mô tả/giá trị: Tìm đúng tài liệu trong workspace nhanh chóng, quản lý metadata.
- Actor/quyền: MEMBER/SENDER DOC_READ với view, DOC_EDIT với đổi title/tag/folder. Pre: workspace active.
- Main: list phân trang → tìm title, lọc trạng thái/owner/update date → sắp xếp; mở detail; sửa metadata khi được phép. Alt: thư mục 1 cấp + tags đơn giản khi có thời gian; no results. Exception: search lỗi, stale metadata, đổi workspace; dừng request cũ không trộn kết quả.
- Post: query/result đúng ACL; metadata update có log, không đổi hash. Rules BR05-02–03, BR05-04; security: search backend ACL trước tính count/snippet; sanitize metadata đầu vào, không rò qua facet.
- Dep: F05-01, M03;

## Stable acceptance criteria
| AC ID | Kết quả cần quan sát | Phạm vi |
|---|---|---|
| AC-F05-02-01 | search theo tên trả đúng item được cấp; tenant B không thấy cả count/snippet tenant A; đổi tên không sinh version byte; pagination/filter ổn định; empty/loading/error rõ. | P0 slice; phase expanded AC review |

## Logical implementation context

### Intent and acceptance linkage
- Capability: Query authorized document list by title/filter/sort and edit metadata.

### Decision logic and guard
Scope ACL/membership and workspace before filter, sort, count or pagination. Read authorization differs from metadata edit. Reject invalid bounded paging/sort filters; sort stable with tie-breaker, not post-filter frontend list.

### Request, state and data flow
1. Resolve actor, authoritative resource version/state, permission and scope from server; validate inputs and relevant current policy (not UI authority).
2. Only permitted metadata changes under stale-write check; document currentVersion and every immutable digest remain unchanged. Include query context in cache; discard old in-flight responses after workspace change or ACL revocation.
3. Loading/empty/no-access/error distinguished without leaking forbidden existence. Display metadata actually returned, no fake aggregate counts; optional folders/tags not required to implement full management in S03.
4. Failure path must not publish a transition or expose forbidden resource facts; show bounded safe result. Evaluate stale inputs explicitly. Verify exact state/effect inside relevant owner boundary.

### Failure/edge verification and user story
Two tenant fixtures incl same title: search/total never include unauthorized rows; paginate stable duplicates; concurrent title edits conflict rather than silent overwrite; file hash unchanged after metadata edit.


## Slice S03 activation and implementation sequence (proposed, NOT_RUN)
**Gate:** P03; **AC:** AC-F05-02-01. No implementation until prerequisite minimum capabilities and mandatory PoC evidence.

| Task | Target / observable result | Verification |
|---|---|---|
| F05-02-A | Inspect actual source, current scope/permissions, compare dependencies; record P03 proof and selected logical design. | Reconciled plan/paths, no future physical contracts. |
| F05-02-B | Query authorized document list by title/filter/sort and edit metadata. Freeze only needed current-slice contracts and add owner guard/command. | Real positive and denial/validation test per technical spec. |
| F05-02-C | Implement transaction/state transitions and relevant integrations; validate fault/retry/revocation behavior without speculative infrastructure. | Two tenant fixtures incl same title: search/total never include unauthorized rows; paginate stable duplicates; concurrent title edits conflict rather than silent overwrite; file hash unchanged after metadata edit. |
| F05-02-D | Wire only applicable approved UI/real API or worker boundary; demonstrate expected state/errors and update docs from actual code. | AC-F05-02-01; actual integration and browser/technical evidence, no mock completion. |

## Giao diện

<!-- BEGIN SCREEN CONTEXT -->
| Màn hình | Route | Operation thuộc vùng | Thiết kế |
| --- | --- | --- | --- |
| [Screen S11 · Kho tài liệu](../../screens/S11_kho-tai-lieu/spec.md) | /w/:workspaceId/documents | Chưa mở | NOT_DESIGNED |
<!-- END SCREEN CONTEXT -->

## Ca kiểm thử

### Kiểm chứng theo tình huống

TC-F05-02-01 → AC-F05-02-01 · NOT_RUN. Chuẩn bị hai title trùng ở W1 và một ở W2, A chỉ có quyền đọc một bản W1. Tìm theo tên với trang một dòng. Kiểm API chỉ trả đúng một dòng và tổng một, không có snippet W2. Gửi đổi tên trái quyền, đối chiếu DB giữ nguyên tên và digest.
