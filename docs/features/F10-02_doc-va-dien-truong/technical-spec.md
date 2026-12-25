# F10-02 — Đọc và điền trường

<!-- BEGIN FEATURE CONTEXT -->
Rank 24 · M10 Signing Portal · P0 · Slice S04 · [DETAILED](../../system/implementation-status.md#design-readiness)

- Phụ thuộc F09-01, F10-01 · [gate](../../system/vertical-slices.md) P04 · [support](../../system/dependency-graph.md) —
- [BR](../../system/business-rules.md) BR-07, BR-09, BR-12, BR10-02 · [Security](../../system/security-invariants.md) SEC-01, SEC-02, SEC-04, SEC-05, SEC-10, SEC-11 · [quyền](../../system/permissions.md) · [WF-09](../../flows/WF-09_ky-mot-nguoi-m09m12.md), [WF-12](../../flows/WF-12_nguoi-nhan-ben-ngoai-m10-m11.md)
- [Mô hình logic](../../system/domain-model.md#logical-erd) · BE dự kiến apps/api/src/modules/signing/portal/. Chưa mở DDL, HTTP mới hoặc code cho toàn feature.
<!-- END FEATURE CONTEXT -->

## Quyết định nghiệp vụ

- Chủ thể và quyền: Recipient chỉnh field của mình trên item được phép. Approver chỉ đọc.
- Lệnh và dữ liệu: M10 · saveAssignedValues(assignment, head, fields) → tập giá trị chờ hợp lệ.
- Chuyển trạng thái: Kiểm type, required và ownership, CAS theo head. Thay đổi làm cũ preview và consent. Bytes snapshot bất biến.
- Từ chối: Sai người, stale revision hoặc field ẩn trái scope thì không cập nhật.
- Cần chốt: Quy tắc canonical hóa ngày và chuỗi cho digest giá trị.

## Kịch bản nghiệp vụ

M10. Value: xem đúng tài liệu, nhập field hợp lệ. Actor RECIPIENT/APPROVER; pre authenticated scoped. Main: render immutable snapshot + current revision; highlight assigned fields; nhập text/date/checkbox/appearance; validate client/server; preview trước consent. Alt: AI panel readonly M16, keyboard navigation; approver readonly. Exception field owner sai/invalid required/revision stale => reject/reload. Post field values pending, no signature. Rules BR10-02. Perm recipient.read/field.edit scoped. Security sanitize input, no arbitrary PDF edits after sent. Dep M07/F09-01/F10-01. M16 chỉ dùng khi có AI. Screen Signing portal.

## Stable acceptance criteria
| AC ID | Kết quả cần quan sát | Phạm vi |
|---|---|---|
| AC-F10-02-01 | thiếu required chặn API; không sửa field khác; ảnh ký không tạo cryptographic signature. | P0 slice; phase expanded AC review |

## Logical implementation context

### Intent and acceptance linkage
- Capability: Review immutable envelope snapshot and fill assigned allowed fields.

### Decision logic and guard
Check live scoped recipient, eligible role, current reviewed revision and field ownership; read-only approver cannot fill signer fields. Validate required/type/format/length content server-side and escape display.

### Request, state and data flow
1. Resolve actor, authoritative resource version/state, permission and scope from server; validate inputs and relevant current policy (not UI authority).
2. Store pending values scoped exact assignment/field and base revision; do not edit original/sent bytes, other assignment or create signature. Value or revision change invalidates stale prepared consent state; use separate sign authorization later.
3. Highlight required fields, allow keyboard navigation and review; stale reload mandatory; appearance labelled visual only; AI panel optional read-only unavailable until S08.
4. Failure path must not publish a transition or expose forbidden resource facts; show bounded safe result. Evaluate stale inputs explicitly. Verify exact state/effect inside relevant owner boundary.

### Failure/edge verification and user story
Try edit foreign field or invalid required value -> deny; pending appearance not PDF signature; source bytes unchanged; stale head cannot be submitted as current.


## Slice S04 activation and implementation sequence (proposed, NOT_RUN)
**Gate:** P04; **AC:** AC-F10-02-01. No implementation until prerequisite minimum capabilities and mandatory PoC evidence.

| Task | Target / observable result | Verification |
|---|---|---|
| F10-02-A | Inspect actual source, current scope/permissions, compare dependencies; record P04 proof and selected logical design. | Reconciled plan/paths, no future physical contracts. |
| F10-02-B | Review immutable envelope snapshot and fill assigned allowed fields. Freeze only needed current-slice contracts and add owner guard/command. | Real positive and denial/validation test per technical spec. |
| F10-02-C | Implement transaction/state transitions and relevant integrations; validate fault/retry/revocation behavior without speculative infrastructure. | Try edit foreign field or invalid required value -> deny; pending appearance not PDF signature; source bytes unchanged; stale head cannot be submitted as current. |
| F10-02-D | Wire only applicable approved UI/real API or worker boundary; demonstrate expected state/errors and update docs from actual code. | AC-F10-02-01; actual integration and browser/technical evidence, no mock completion. |

## Giao diện

<!-- BEGIN SCREEN CONTEXT -->
| Màn hình | Route | Operation thuộc vùng | Thiết kế |
| --- | --- | --- | --- |
| [Screen S23 · Signing/approval portal](../../screens/S23_signing-approval-portal/spec.md) | /sign/:assignmentId/review | Chưa mở | NOT_DESIGNED |
<!-- END SCREEN CONTEXT -->

## Ca kiểm thử

### Kiểm thử theo quyết định · NOT_RUN

TC-F10-02-01 → AC-F10-02-01 · fixture tổng hợp. A gửi kèm field B rồi gửi appearance của A. So DB không có sửa trái quyền, digest PDF giữ nguyên, gateway chưa gọi.
