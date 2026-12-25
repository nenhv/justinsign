# F07-02 — Đặt và gán trường ký/nhập liệu

<!-- BEGIN FEATURE CONTEXT -->
Rank 15 · M07 Document Editor · P0 · Slice S04 · [DETAILED](../../system/implementation-status.md#design-readiness)

- Phụ thuộc F06-02, F07-01 · [gate](../../system/vertical-slices.md) P04 · [support](../../system/dependency-graph.md) —
- [BR](../../system/business-rules.md) BR-07, BR-12, BR06-02, BR07-01, BR07-02 · [Security](../../system/security-invariants.md) SEC-02, SEC-03, SEC-04, SEC-10 · [quyền](../../system/permissions.md) · [WF-07](../../flows/WF-07_recipient-field-m06-m07.md), [WF-24](../../flows/WF-24_template-m08-m07.md)
- [Mô hình logic](../../system/domain-model.md#logical-erd) · BE dự kiến apps/api/src/modules/envelope/editor/. Chưa mở DDL, HTTP mới hoặc code cho toàn feature.
<!-- END FEATURE CONTEXT -->

## Quyết định nghiệp vụ

- Chủ thể và quyền: Người gửi có ENV_EDIT, recipient và item thuộc cùng draft M06. Chỉ SIGNER nhận trường ký.
- Lệnh và dữ liệu: M07 · `setDraftField` nhận revision, loại, item, trang, hình chữ nhật và người nhận. Trả FieldDefinition với ID ổn định và revision mới.
- Chuyển trạng thái: Dùng khóa nháp của M06 và kiểm role, CropBox, số trang trước khi lưu definition cùng revision. Không sinh FieldValue, appearance đã ký hoặc bằng chứng.
- Từ chối: Chặn tọa độ không hữu hạn, cạnh không dương, tràn trang, item hoặc recipient từ nháp khác. Không sửa sau SEND.
- Cần chốt: Độ chính xác tọa độ và tiêu chí overlap cần chặn khi lưu thay vì cảnh báo.

## Kịch bản nghiệp vụ

**Phạm vi** · Tối thiểu field signature và text; date/checkbox nếu kịp sau core.

- Mô tả/giá trị: Drag/drop hoặc nút add field để chuẩn bị signature, text, date, checkbox tương ứng signer.
- Actor/quyền: MEMBER/SENDER ENV_EDIT draft / TMP_EDIT draft. Pre: F07-01 load xong và role phù hợp.
- Main: chọn recipient → chọn field type → drag/drop hoặc đặt mặc định rồi chỉnh x/y/w/h → change recipient, move/resize/delete khi draft; list fields side panel. Alt: sử dụng bàn phím nhập vị trí/kích thước, copy field trong item. Exception: field nằm ngoài trang, page không tồn tại, geometry invalid, role không signer; hiển thị lỗi, không persist invalid.
- Post: FieldDefinition lưu draft, chưa FieldValue/Signature; role/field ID ổn định. Rules BR06-02, BR07-01–02; security: validate server recipient-item belongs to same envelope, page range and rectangle, không cho write sent.
- Dep F07-01, F06-02, M08 template role slots ở phase sau.

## Stable acceptance criteria
| AC ID | Kết quả cần quan sát | Phạm vi |
|---|---|---|
| AC-F07-02-01 | assigned editable signature field của A chỉ A được thao tác trong portal; B không thể đọc input nháp riêng/thao tác field A; dấu chữ ký hiển thị đã commit trong PDF vẫn xem được theo quyền đọc artifact; viewer không gắn field ký; đổi zoom không trượt; out-of-bounds input bị reject cả khi bypass UI; remove field không xóa evidence sent. | P0 slice; phase expanded AC review |

## Logical implementation context

### Intent and acceptance linkage
- Capability: Place/move/resize/delete draft field definition.

### Decision logic and guard
Require current draft revision, ENV_EDIT, recipient/item belonging same envelope, role-compatible type, physical page 1..count and finite positive rectangle within canonical normalized CropBox. Source coordinates derived with verified rotation roundtrip.

### Request, state and data flow
1. Resolve actor, authoritative resource version/state, permission and scope from server; validate inputs and relevant current policy (not UI authority).
2. Normalize geometry at boundary; reject unknown field types, out-of-page or wrong item. Commit field + revision together; stable field ID, no signature/values yet. UI may optimistic preview only with rollback on error.
3. Overlay labels by recipient, accessible keyboard input; stale or rejected fields restored/marked unsaved. Do not persist screenshot coordinates or perform sender signature on placement.
4. Failure path must not publish a transition or expose forbidden resource facts; show bounded safe result. Evaluate stale inputs explicitly. Verify exact state/effect inside relevant owner boundary.

### Failure/edge verification and user story
Place on rotated/cropped page at 2 zoom levels -> equivalent canonical rect; zero/NaN/off-page or another assignment denied; stale tab update conflict; sent envelope write denied.


## Slice S04 activation and implementation sequence (proposed, NOT_RUN)
**Gate:** P04; **AC:** AC-F07-02-01. No implementation until prerequisite minimum capabilities and mandatory PoC evidence.

| Task | Target / observable result | Verification |
|---|---|---|
| F07-02-A | Inspect actual source, current scope/permissions, compare dependencies; record P04 proof and selected logical design. | Reconciled plan/paths, no future physical contracts. |
| F07-02-B | Place/move/resize/delete draft field definition. Freeze only needed current-slice contracts and add owner guard/command. | Real positive and denial/validation test per technical spec. |
| F07-02-C | Implement transaction/state transitions and relevant integrations; validate fault/retry/revocation behavior without speculative infrastructure. | Place on rotated/cropped page at 2 zoom levels -> equivalent canonical rect; zero/NaN/off-page or another assignment denied; stale tab update conflict; sent envelope write denied. |
| F07-02-D | Wire only applicable approved UI/real API or worker boundary; demonstrate expected state/errors and update docs from actual code. | AC-F07-02-01; actual integration and browser/technical evidence, no mock completion. |

## AC-F07-02-01 observation closure
S04 draft editor: rotated page/CropBox coordinates at two zooms, server rejects out-of-page and cross-envelope recipient fields even when client bypassed; viewer cannot receive signature field. Portal observation: after actual SEND and assigned account resolution, A sees only A fields and B cannot read/fill A; sent snapshot immutable, draft mutation cannot delete evidence. Template role-slot behavior in S21 belongs to later template activation, not S04 prerequisite. Record editor, actual portal and sent-evidence observations separately; full AC NOT_RUN until all applicable observations pass.

## Giao diện

<!-- BEGIN SCREEN CONTEXT -->
| Màn hình | Route | Operation thuộc vùng | Thiết kế |
| --- | --- | --- | --- |
| [Screen S17 · Field editor](../../screens/S17_field-editor/spec.md) | /w/:workspaceId/envelopes/:envelopeId/edit/fields | Chưa mở | NOT_DESIGNED |
| [Screen S21 · Template editor](../../screens/S21_template-editor/spec.md) | /w/:workspaceId/templates/:templateId/versions/:templateVersionId/edit | Chưa mở | NOT_DESIGNED |
<!-- END SCREEN CONTEXT -->

## Ca kiểm thử

### Kiểm chứng theo tình huống

TC-F07-02-01 → AC-F07-02-01 · NOT_RUN. Đặt trường cho A ở x=0,9 và rộng 0,2 trên khung chuẩn hóa. API từ chối, DB không tăng revision. Sửa chiều rộng thành 0,05, kiểm ID và vị trí sau reload. Gán lại cho VIEWER phải thất bại.
