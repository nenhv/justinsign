# F07-08 — Phát hiện trường AcroForm và đề xuất chuyển đổi

<!-- BEGIN FEATURE CONTEXT -->
Rank 92 · M07 Document Editor · P2 · Slice S09 · [LOGICAL](../../system/implementation-status.md#design-readiness)

- Phụ thuộc F05-01, F05-06, F07-02, F07-05 · [gate](../../system/vertical-slices.md) P09 · [support](../../system/dependency-graph.md) —
- [BR](../../system/business-rules.md) BR-07, BR-12, BR-31, BR-33 · [Security](../../system/security-invariants.md) SEC-02, SEC-03, SEC-04, SEC-10 · [quyền](../../system/permissions.md) · [WF-29](../../flows/WF-29_import-normalize.md), [WF-07](../../flows/WF-07_recipient-field-m06-m07.md)
- [Mô hình logic](../../system/domain-model.md#logical-erd) · BE dự kiến apps/api/src/modules/envelope/editor/. Chưa mở DDL, HTTP mới hoặc code cho toàn feature.
<!-- END FEATURE CONTEXT -->

## Quyết định nghiệp vụ

- Chủ thể và quyền: Sender được phép đọc PDF và sửa draft đích.
- Lệnh và dữ liệu: M07 · `inspectWidgets` đọc widget AcroForm của version bất biến, trả tên, type và hình học để ánh xạ role.
- Chuyển trạng thái: Đề xuất tạm → người dùng chọn widget và recipient → CAS định nghĩa đã kiểm. Không thay PDF gốc.
- Từ chối: Không thực thi action/script, không nhập chữ ký cũ. XFA hoặc widget không hỗ trợ phải báo rõ.
- Cần chốt: Danh sách widget được phép và quy tắc xử lý nhiều widget cùng tên.

## Kịch bản nghiệp vụ

- Phase: P2. Actor: SENDER editor.
- Main: scan PDF interactive fields không thực thi action script, map known AcroForm widgets sang field definitions draft, preview name/type/page/geometry, assign recipients, confirm; alt manual fields; exc unsupported dynamic/XFA/encrypted/malformed form → explicit skip/reject.
- Perm/security: conversion chỉ draft, originals immutable; no execution embedded scripts; no signed PDF rewrite; unsupported never silent.
- Dependencies: F05-01, F05-06, F07-02, F07-05. Screen: S17, S42. Workflow: WF-29, WF-07.


- Source: DS-E, DS-TABS.

## Stable acceptance criteria
| AC ID | Kết quả cần quan sát | Phạm vi |
|---|---|---|
| AC-F07-08-01 | test fixture text/checkbox map đúng geometry/role sau confirm, unsupported báo lỗi; không tự biến preexisting signature thành chữ ký mới; parse failure không publish. | P2 proposed |

## Backend logical implementation (activation-gated)

- **Lệnh:** authorized sender asks inspect interactive PDF fields from immutable source version; safe parser returns candidate widget name/type/page/normalized geometry only for allowlist, ignores JavaScript/actions and external resources. XFA/encryption/malformed/unknown widgets explicit unsupported; preexisting signatures not imported as signer authority. Do not transform signed doc silently.
- **Durable:** candidate read-only/cache only if justified; user selects maps and required role then CAS draft, validate field type/geometry with F07-02/05, store selected definitions on draft; original immutable, prepare R0 via existing freeze when valid. Parser failure cannot partially publish selection or mutate PDF; no script execution.
- **Test / AC-F07-08-01:** text+checkbox widgets map valid after confirm, crop/rotation geometry correct; malformed widget/XFA warns or rejects, old signed source unmodified, no automatic signature, deny unauthorized source. [Vendor PDF form field transformation](https://developers.docusign.com/docs/esign-rest-api/esign101/concepts/tabs/).

## Giao diện

<!-- BEGIN SCREEN CONTEXT -->
| Màn hình | Route | Operation thuộc vùng | Thiết kế |
| --- | --- | --- | --- |
| [Screen S17 · Field editor](../../screens/S17_field-editor/spec.md) | /w/:workspaceId/envelopes/:envelopeId/edit/fields | Chưa mở | NOT_DESIGNED |
| [Screen S42 · Field rules](../../screens/S42_field-rules/spec.md) | /w/:workspaceId/envelopes/:envelopeId/field-rules | Chưa mở | NOT_DESIGNED |
<!-- END SCREEN CONTEXT -->

## Ca kiểm thử

### Kiểm chứng theo tình huống

TC-F07-08-01 → AC-F07-08-01 · NOT_RUN. PDF có text và checkbox. Đối chiếu vị trí sau xác nhận bằng parser và DB, hash nguồn không đổi. Thử XFA, kiểm không công bố một phần hoặc sinh FieldDefinition từ lần lỗi.
