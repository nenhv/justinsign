# F03-04 — ACL tài liệu và kiểm soát quyền chia sẻ

<!-- BEGIN FEATURE CONTEXT -->
Rank 8 · M03 Organization & Workspace · P0 · Slice S03 · [DETAILED](../../system/implementation-status.md#design-readiness)

- Phụ thuộc F03-01, F03-03, F05-01 · [gate](../../system/vertical-slices.md) P03 · [support](../../system/dependency-graph.md) private_document_acl
- [BR](../../system/business-rules.md) BR-03, BR-25, BR03-10, BR03-11, BR03-12 · [Security](../../system/security-invariants.md) SEC-01, SEC-02, SEC-10, SEC-15 · [quyền](../../system/permissions.md) · [WF-28](../../flows/WF-28_dashboard-quyen-truy-cap-va-tim-kiem-m03-m04-m05-m17.md), [WF-05](../../flows/WF-05_upload-quan-tai-lieu-m05.md)
- [Mô hình logic](../../system/domain-model.md#logical-erd) · BE dự kiến apps/api/src/modules/workspace/document-access/. Chưa mở DDL, HTTP mới hoặc code cho toàn feature.
<!-- END FEATURE CONTEXT -->

## Quyết định nghiệp vụ

- Chủ thể và quyền: Chủ tài liệu hoặc actor có quyền share trên đúng resource, target là member ACTIVE cùng tenant.
- Lệnh và dữ liệu: M03 · authorizeDocument, grantDocument, revokeDocument xử lý DocumentAccessGrant. M05 cung cấp owner, workspace và version chính xác.
- Chuyển trạng thái: Đọc scope theo membership và ACL. Khi thay đổi khóa actor, target và resource theo thứ tự, kiểm revision rồi ghi grant hoặc revoke cùng audit. Chặn stale publication.
- Từ chối: Không lộ count, snippet hay download qua quyền admin, recipient assignment hoặc URL cũ. Sau revoke hủy cả kết quả đang xử lý trước release.
- Cần chốt: P03 chốt granularity grant theo document/version và cơ chế kiểm lại link tải trước phát bytes.

## Canonical scope amendment
P0/S03: F03-04 sở hữu đánh giá quyền và mutation grant/revoke; F05-01 bắt buộc ACL private ngay trong giao dịch publish, F05-05 chỉ tái sử dụng ACL cho UX/quản lý nâng cao và archive/restore.

## Kịch bản nghiệp vụ

**Phạm vi** · ACL tối thiểu P0; UI grant chi tiết SHOULD, thống nhất owner permission với M05.

- Giá trị: bảo vệ hợp đồng bí mật dù chung tenant. Actor MEMBER/SENDER là owner/grantor, recipient theo scope khác (không grant). Pre: active membership, document tồn tại đúng tenant, có quyền grant.
- Main: owner xem access matrix tối thiểu (VIEW/EDIT/MANAGE/SHARE theo chính sách; DOWNLOAD tách nếu yêu cầu); chọn member cùng tenant, scope, quyền được phép; server tạo/cập nhật grant; đối tượng được chia sẻ có thể truy cập ở API document, download, AI cùng ACL; revoke quyền làm mất truy cập ngay cả link cũ. Public verification là hành vi file-upload riêng, không public ACL tài liệu.
- Alternative: không chia sẻ, tài liệu private; quy định grant theo folder có thể COULD; sender chia sẻ qua envelope người ngoài theo M06/M09/M10, không tạo workspace grant tự động.
- Exception: khác tenant, user không member, kiểu role vượt quyền, document signed read-only, grant/revoke race; fail-closed; không cấp URL công khai vô hạn.
- Post: grant scope xác định và audit; tài liệu đã ký không chỉnh nội dung. Rules BR03-10 default deny; membership và ACL đều được kiểm tra; BR03-11 ACL áp dụng search, count, snippet, download, AI retrieval, export; BR03-12 người nhận chỉ tài liệu phiên bản/routing được gán, không được liệt kê kho.
- Permission document.grant.manage / document.read/write/download. Security: tenant ID binding, prevent privilege escalation, pre-signed link ngắn hạn hoặc authenticated stream, auth tại download/RAG, revoke/cache invalidation. Dependencies M05, M06, M09, M10, M16, M14. Screens Document share/access dialog + Document detail M05.

## Stable acceptance criteria
| AC ID | Kết quả cần quan sát | Phạm vi |
|---|---|---|
| AC-F03-04-01 | người không ACL không thấy kết quả tìm kiếm/count/snippet/RAG; admin không mặc nhiên xem tài liệu private; sau revoke, request download/chat mới bị chặn; cấp quyền khác tenant bị từ chối; người ngoài chỉ đọc envelope được mời. | P0; áp dụng theo slice và các phần regression ghi bên dưới |

## Logical implementation context

### Intent and acceptance linkage
- Capability: Resolve access or grant/revoke document permissions.

### Decision logic and guard
Default deny; check live account + membership + document ownership/grant within same workspace, action-specific rights (read/edit/manage/share and download as specified). Org admin not automatic private-file reader; external recipient authorization only exact assignment/snapshot, not library ACL.

### Request, state and data flow
1. Resolve actor, authoritative resource version/state, permission and scope from server; validate inputs and relevant current policy (not UI authority).
2. Grant/revoke bounded to current tenant and authorized target member; serialize conflicting updates or use version compare; audit. Re-evaluate ACL before list/count/snippet/download/AI lookup and at publication boundaries; do not rely on object URL, hash or UI visibility. Signed bytes never mutable.
3. Access matrix displays allowed operations, not all persons/document metadata to unauthorized users. Revoked access invalidates newly requested reads and stale result display; scoped short-lived downloads only under policy, no public cache.
4. Failure path must not publish a transition or expose forbidden resource facts; show bounded safe result. Evaluate stale inputs explicitly. Verify exact state/effect inside relevant owner boundary.

### Failure/edge verification and user story
S03: Cross-tenant ID and former member denied; admin without grant sees no filename/count/snippet; revoke blocks newly requested preview/download. S04: recipient cannot browse repository. S08: revoke during retrieval rejects fresh result (deferred).


## Slice S03 activation and implementation sequence (proposed, NOT_RUN)
**Gate:** P03; **AC:** AC-F03-04-01. No implementation until prerequisite minimum capabilities and mandatory PoC evidence.

| Task | Target / observable result | Verification |
|---|---|---|
| F03-04-A | Inspect actual source, current scope/permissions, compare dependencies; record P03 proof and selected logical design. | Reconciled plan/paths, no future physical contracts. |
| F03-04-B | Resolve access or grant/revoke document permissions. Freeze only needed current-slice contracts and add owner guard/command. | Real positive and denial/validation test per technical spec. |
| F03-04-C | Implement transaction/state transitions and relevant integrations; validate fault/retry/revocation behavior without speculative infrastructure. | S03: Cross-tenant ID and former member denied; admin without grant sees no filename/count/snippet; revoke blocks newly requested preview/download. S04: recipient cannot browse repository. S08: revoke during retrieval rejects fresh result (deferred). |
| F03-04-D | Wire only applicable approved UI/real API or worker boundary; demonstrate expected state/errors and update docs from actual code. | AC-F03-04-01 S03 subset; actual integration/browser evidence; S04/S08 integration pending. |

## Ownership và AC-F03-04-01 theo slice
- F03-04 là owner duy nhất của policy evaluation + grant/revoke command; F05-01 thiết lập private document ACL atomically khi publish (không có cửa sổ tenant-wide public access). F05-05 gọi cùng authorization service, không bổ sung bảng/quy tắc grant trùng; archive visibility != revoke, snapshot/evidence immutable.
- S03/P03: owner/private document, explicit member grant/revoke tối thiểu và UI access matrix; live account+membership+ACL theo operation, backend filter trước count/search/snippet/list, check lại tại download/preview handle. System hoặc org admin không mặc nhiên đọc; cross-tenant grant deny. Không giữ URL công khai; revoked request mới deny.
- S04/P04: recipient bên ngoài chỉ đọc assigned exact envelope snapshot, không browse library, không tự thành member; mở grant ký tách khỏi document ACL.
- S08/P08: rerun ACL trước retrieval, generation và render; revoke/stale during flight drops output và không lộ chat/citation/count.
- AC-F03-04-01 giữ nguyên ID, toàn bộ NOT_RUN. Chỉ mark minimum S03 behavior verified với test thật; phần regression sau phải giữ pending cho đến proof.

## Giao diện

<!-- BEGIN SCREEN CONTEXT -->
| Màn hình | Route | Operation thuộc vùng | Thiết kế |
| --- | --- | --- | --- |
| [Screen S12 · Chi tiết Document](../../screens/S12_chi-tiet-document/spec.md) | /w/:workspaceId/documents/:documentId | Chưa mở | NOT_DESIGNED |
<!-- END SCREEN CONTEXT -->

## Ca kiểm thử

### Kiểm chứng với dữ liệu giả lập · NOT_RUN

- TC-F03-04-01 → AC-F03-04-01. A có grant đọc, giữ request tải tới trước release rồi revoke. Kiểm API không trả bytes, số bản ghi grant hoạt động về 0, tìm kiếm và AI không còn hit khi các slice đó kích hoạt.
