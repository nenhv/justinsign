# F08-02 — Thiết kế mẫu, role slots và xuất bản phiên bản

<!-- BEGIN FEATURE CONTEXT -->
Rank 59 · M08 Template Management · P1 · Slice S09 · [LOGICAL](../../system/implementation-status.md#design-readiness)

- Phụ thuộc F07-01, F08-01 · [gate](../../system/vertical-slices.md) P09 · [support](../../system/dependency-graph.md) —
- [BR](../../system/business-rules.md) BR-07, BR-24, BR05-03, BR08-01, BR06-02, BR07-01 · [Security](../../system/security-invariants.md) SEC-02, SEC-03, SEC-04, SEC-10 · [quyền](../../system/permissions.md) · [WF-24](../../flows/WF-24_template-m08-m07.md)
- [Mô hình logic](../../system/domain-model.md#logical-erd) · BE dự kiến apps/api/src/modules/template/. Chưa mở DDL, HTTP mới hoặc code cho toàn feature.
<!-- END FEATURE CONTEXT -->

## Quyết định nghiệp vụ

- Chủ thể và quyền: Editor có TMP_EDIT trên phiên bản nháp. Khi bật policy F08-06, kiểm thêm quyền publisher.
- Lệnh và dữ liệu: M08 · `publishTemplateVersion` nhận revision, item, role slot, order và cấu hình field. Trả định danh bản công bố bất biến.
- Chuyển trạng thái: Kiểm nguồn, role và hình học qua M07. CAS DRAFT → PUBLISHED, cập nhật con trỏ và audit cùng commit. Thay đổi sau tạo nháp v2.
- Từ chối: Thiếu signer slot, field mồ côi hoặc stale revision đều chặn publish.
- Cần chốt: Quy tắc chọn bản mặc định khi nhiều version còn được sử dụng.

## Kịch bản nghiệp vụ

- Mô tả/giá trị: Chuẩn hóa layout và role trước nhiều lần ký.
- Actor/quyền: MEMBER/SENDER TMP_EDIT. Pre: template draft.
- Main: đặt role slot (ví dụ Bên A/B) và order → chọn items → field editor gán slot → validate → publish version immutable. Alt: thay đổi published bằng draft v2; preview role slots; bỏ draft không ảnh hưởng published. Exception: thiếu signer slot, fields orphan/role invalid, stale version; reject.
- Post: v1/v2 published active; mẫu không trực tiếp gửi ký, chưa có certificate/Signature. Rules BR08-01, BR06-02, BR07-01–03. Security: version immutable, no temporary token/actual PII, editor access enforced.
- Dep F08-01, F07-01–04. reuse template mode.

## Stable acceptance criteria
| AC ID | Kết quả cần quan sát | Phạm vi |
|---|---|---|
| AC-F08-02-01 | publish v1 có slot/fields hợp lệ; v2 không đổi v1; invalid geometry blocked; template editor không kích hoạt email/crypto signature. | P1 proposed |

## Backend logical implementation (activation-gated)

- **Lệnh:** TMP_EDIT modifies editable version with abstract role-slot ID, allowed recipient role/order, referenced doc versions, field configs/geometry linked to slot (not identity), expected revision. Publish after role/field/routing/visibility/source checks; require publisher role only if F08-06 policy enabled, no actual recipients invited. Duplicate new editable version from published only explicit create.
- **Durable/guard:** existing template version ownership and CAS: DRAFT→PUBLISHED immutable snapshot/version pointer; all pinned document references and field/role config, no data entered by actual signers. Later change to v2 never edits published v1; archive/deprecate separate lifecycle. Publish commits audit and pointer after checks; no SEND/OTP/key/cert operations.
- **Test / AC-F08-02-01:** valid v1 published, v2 draft/publish leaves v1 deterministic; missing signer/orphan field/out-of-page geometry/stale revision denied with no publication; no invite or signature. [Vendor template concept](https://developers.docusign.com/docs/esign-rest-api/esign101/concepts/templates/).

## Giao diện

<!-- BEGIN SCREEN CONTEXT -->
| Màn hình | Route | Operation thuộc vùng | Thiết kế |
| --- | --- | --- | --- |
| [Screen S21 · Template editor](../../screens/S21_template-editor/spec.md) | /w/:workspaceId/templates/:templateId/versions/:templateVersionId/edit | Chưa mở | NOT_DESIGNED |
<!-- END SCREEN CONTEXT -->

## Ca kiểm thử

### Kiểm chứng theo tình huống

TC-F08-02-01 → AC-F08-02-01 · NOT_RUN. Công bố v1 với hai slot, xóa một slot đang có field trong nháp v2 rồi publish. Kiểm API báo lỗi, DB vẫn trỏ v1 và không có invitation. Sửa mapping rồi publish v2, so v1 không đổi.
