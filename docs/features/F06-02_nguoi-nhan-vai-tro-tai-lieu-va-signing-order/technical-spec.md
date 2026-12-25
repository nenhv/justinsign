# F06-02 — Người nhận, vai trò, tài liệu và signing order

<!-- BEGIN FEATURE CONTEXT -->
Rank 13 · M06 Envelope Management · P0 · Slice S04 · [DETAILED](../../system/implementation-status.md#design-readiness)

- Phụ thuộc F06-01 · [gate](../../system/vertical-slices.md) P04 · [support](../../system/dependency-graph.md) —
- [BR](../../system/business-rules.md) BR-06, BR-07, BR-08, BR05-03, BR06-01, BR06-02, BR06-03, BR07-01 · [Security](../../system/security-invariants.md) SEC-02, SEC-04, SEC-08, SEC-10, SEC-11 · [quyền](../../system/permissions.md) · [WF-07](../../flows/WF-07_recipient-field-m06-m07.md), [WF-08](../../flows/WF-08_phe-duyet-m09-m10.md), [WF-10](../../flows/WF-10_ky-nhieu-nguoi-tuan-tu-m09m12.md), [WF-11](../../flows/WF-11_ky-song-song-ve-nghiep-vu-m09-m12.md)
- [Mô hình logic](../../system/domain-model.md#logical-erd) · BE dự kiến apps/api/src/modules/envelope/recipients/. Chưa mở DDL, HTTP mới hoặc code cho toàn feature.
<!-- END FEATURE CONTEXT -->

## Quyết định nghiệp vụ

- Chủ thể và quyền: ENV_EDIT trên DRAFT. Địa chỉ người nhận chỉ xác định đích mời, chưa chứng minh tài khoản.
- Lệnh và dữ liệu: M06 · `saveDraftRecipients` nhận revision, email, vai trò, item và thứ tự. Trả danh sách Recipient theo ID và thứ tự, không chứa invitation token.
- Chuyển trạng thái: Trong cùng CAS nháp, giải quyết field phụ thuộc qua M07 trước khi xóa hoặc đổi vai trò. P0 hai signer tuần tự dùng một item. Chỉ lúc SEND mới khởi tạo lượt M09.
- Từ chối: Chặn item của nháp khác, field ký của VIEWER và thứ tự ngoài policy. Thiếu signer phải chặn SEND.
- Cần chốt: Quy tắc trùng recipient sau chuẩn hóa và thời điểm kiểm khi lưu nháp chưa đủ dữ liệu.

## Kịch bản nghiệp vụ

**Phạm vi** · P0 two signers sequential; P1 multiple docs, viewer/CC/approver simple, P2 complex assignment/conditional routing/groups.

- Mô tả/giá trị: Định rõ ai cần ký/duyệt/xem, theo trình tự và item scope.
- Actor/quyền: MEMBER/SENDER ENV_EDIT; Pre: DRAFT có item.
- Main: thêm email/tên → role SIGNER/APPROVER/VIEWER → gán item scope hoặc all-items default → chọn routing tuần tự, order 1..n; hiển thị tác động từng role. Alt: recipient ngoài tenant qua email invite scoped; order group parallel nếu enabled; chỉnh recipient/order trước gửi, reassign hoặc xóa field đã gán có confirm. Exception: email không hợp lệ/trùng, không signer, approver gắn field ký, item scope không hợp lệ, conflict editor; hiển thị lỗi cụ thể.
- Post: danh sách recipient và order lưu draft; chưa kích hoạt token. BR06-01–03, BR07-01; security: không mời recipient có quyền đọc kho ngoài envelope, order validate server-side, không dùng email làm proof identity.
- Dep F06-01, M09/M10/M11 policies. [Vùng UI](#giao-diện).

## Stable acceptance criteria
| AC ID | Kết quả cần quan sát | Phạm vi |
|---|---|---|
| AC-F06-02-01 | tạo hai signer thứ tự 1 và 2; viewer không tạo signature field; recipient chỉ thấy item được phép; recipient bị xóa kéo theo xử lý field liên quan; send bị chặn nếu role/order sai. OPEN mức document-level scope nếu ảnh hưởng MVP, default all-items và test rõ. | P0 slice; phase expanded AC review |

## Logical implementation context

### Intent and acceptance linkage
- Capability: Add draft recipients, assign permitted role/item and ordered routing.

### Decision logic and guard
Require ENV_EDIT in DRAFT with current revision. Normalize recipient addresses, enforce allowed role and item ownership, unique eligible recipients/order under policy; at least one signer at preflight. P0 two sequential signers; parallel groups legal concept only later. Email is a locator not identity or member.

### Request, state and data flow
1. Resolve actor, authoritative resource version/state, permission and scope from server; validate inputs and relevant current policy (not UI authority).
2. Update recipient routing, field ownership and draft revision consistently; when deleting/changing recipient with fields require explicit reassignment/removal and invalidate preview; not issue invitation until send commits.
3. List recipient role, order and item scope; invalid/duplicate email/role mismatch gives local and server errors. Avoid claiming approver is signer or adding recipient to organization.
4. Failure path must not publish a transition or expose forbidden resource facts; show bounded safe result. Evaluate stale inputs explicitly. Verify exact state/effect inside relevant owner boundary.

### Failure/edge verification and user story
Two signers ordered A then B saved; invalid foreign field/item/approver signature denied; changing recipient invalidates affected preview only; no live token before send.


## Slice S04 activation and implementation sequence (proposed, NOT_RUN)
**Gate:** P04; **AC:** AC-F06-02-01. No implementation until prerequisite minimum capabilities and mandatory PoC evidence.

| Task | Target / observable result | Verification |
|---|---|---|
| F06-02-A | Inspect actual source, current scope/permissions, compare dependencies; record P04 proof and selected logical design. | Reconciled plan/paths, no future physical contracts. |
| F06-02-B | Add draft recipients, assign permitted role/item and ordered routing. Freeze only needed current-slice contracts and add owner guard/command. | Real positive and denial/validation test per technical spec. |
| F06-02-C | Implement transaction/state transitions and relevant integrations; validate fault/retry/revocation behavior without speculative infrastructure. | Two signers ordered A then B saved; invalid foreign field/item/approver signature denied; changing recipient invalidates affected preview only; no live token before send. |
| F06-02-D | Wire only applicable approved UI/real API or worker boundary; demonstrate expected state/errors and update docs from actual code. | AC-F06-02-01; actual integration and browser/technical evidence, no mock completion. |

## Giao diện

<!-- BEGIN SCREEN CONTEXT -->
| Màn hình | Route | Operation thuộc vùng | Thiết kế |
| --- | --- | --- | --- |
| [Screen S16 · Draft step recipients](../../screens/S16_draft-step-recipients/spec.md) | /w/:workspaceId/envelopes/:envelopeId/edit/recipients | Chưa mở | NOT_DESIGNED |
<!-- END SCREEN CONTEXT -->

## Ca kiểm thử

### Kiểm chứng theo tình huống

TC-F06-02-01 → AC-F06-02-01 · NOT_RUN. Nháp có signer A bước 1, B bước 2 đã gán field ký. Đổi B thành VIEWER nhưng giữ field. Kiểm API từ chối và DB không có thay đổi nửa chừng. Lưu lại hai signer đúng thứ tự không cấp link hay gửi mail.
