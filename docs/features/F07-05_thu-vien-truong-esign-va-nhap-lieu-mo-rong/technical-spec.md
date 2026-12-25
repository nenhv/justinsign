# F07-05 — Thư viện trường eSign và nhập liệu mở rộng

<!-- BEGIN FEATURE CONTEXT -->
Rank 57 · M07 Document Editor · P1 · Slice S09 · [LOGICAL](../../system/implementation-status.md#design-readiness)

- Phụ thuộc F07-02, F07-03, F10-02, F10-03 · [gate](../../system/vertical-slices.md) P09 · [support](../../system/dependency-graph.md) —
- [BR](../../system/business-rules.md) BR-07, BR-12, BR-31, BR-33 · [Security](../../system/security-invariants.md) SEC-02, SEC-03, SEC-04, SEC-10 · [quyền](../../system/permissions.md) · [WF-07](../../flows/WF-07_recipient-field-m06-m07.md), [WF-09](../../flows/WF-09_ky-mot-nguoi-m09m12.md)
- [Mô hình logic](../../system/domain-model.md#logical-erd) · BE dự kiến apps/api/src/modules/envelope/editor/. Chưa mở DDL, HTTP mới hoặc code cho toàn feature.
<!-- END FEATURE CONTEXT -->

## Quyết định nghiệp vụ

- Chủ thể và quyền: Sender có quyền cấu hình, recipient chỉ nhập theo assignment đúng lượt.
- Lệnh và dữ liệu: M07 · `configureChoiceField` lưu type, option key và required trên FieldDefinition. M10 kiểm lại FieldValue theo schema đã pin.
- Chuyển trạng thái: Publish cùng snapshot. Server kiểm một lựa chọn cho radio, option hợp lệ cho dropdown. Date signed chỉ lấy từ ngữ cảnh commit, không phải timestamp độc lập.
- Từ chối: Không nhận option ngoài tập, hai giá trị cho radio hoặc ngày ký do client gửi.
- Cần chốt: Định dạng số, ngày và giới hạn tập lựa chọn theo phase.

## Kịch bản nghiệp vụ

- Phase: P1 initial/name/date signed/email/company/title/number/date/checkbox/radio/dropdown; P2 currency, multiline/note, attachment/drawing, masked inputs; password/SSN đặc thù ngoại quốc không cam kết.
- Actor: SENDER editor, RECIPIENT điền đúng assignment. Main: field type config, label/required/choice/format, preview keyboard/manual; recipient render safe values, validate client/server; auto-populated identity/date sourced from verified profile/server time có label. Alt text fallback chỉ nếu schema cho phép; exc datatype/mapping sai, hidden required, geometry conflict.
- Perm/security: field.edit draft and recipient.field.fill scoped; schema allowlist length/precision, escape all; no sensitive field xuất mặc định; initials/appearance không đồng nghĩa chữ ký số riêng, ký CMS sau consent F12-01.
- Dependencies: F07-02, F07-03, F10-02, F10-03. Screen: S17, S21, S23. Workflow: WF-07, WF-09.


- Source: DS-E, DS-TABS, DS-TABREF.

## Stable acceptance criteria
| AC ID | Kết quả cần quan sát | Phạm vi |
|---|---|---|
| AC-F07-05-01 | radio mutually exclusive, required dropdown invalid blocked, date signed from commit context not fake trusted TSA time; viewer không đặt signature; server reject forged type/options. | P1 proposed |

## Backend logical implementation (activation-gated)

- **Lệnh:** editor chọn typed field definition trên draft/item/recipient, geometry và required/choices/format; F07-03 server validate allowlisted types theo phase. Recipient submit typed values trên exact eligible assignment, active rule path, expected value revision. Radio group one selection, dropdown must match defined option key, decimal/date formats bounded, checkbox boolean; identity/name/email derived from verified profile only where field configured read-only.
- **Durable:** reuse field definition/value/assignment model; schema revision pin on freeze. Server computes validation, escapes labels/text và reject unknown type/option/forged readonly field. Date signed from committed operation context (not client clock/TSA guarantee); initials/appearance input không tạo crypto signature independently. Non-signer cannot own signature field. Mutation CAS + invalidate stale review/consent as F10-03.
- **Test / AC-F07-05-01:** exclusive radio, invalid dropdown, forged type/options/recipient rejected, stale values conflict; valid date signed records actual commit time not client; viewer signature field rejected. [Vendor tabs](https://developers.docusign.com/docs/esign-rest-api/esign101/concepts/tabs/).

## Giao diện

<!-- BEGIN SCREEN CONTEXT -->
| Màn hình | Route | Operation thuộc vùng | Thiết kế |
| --- | --- | --- | --- |
| [Screen S17 · Field editor](../../screens/S17_field-editor/spec.md) | /w/:workspaceId/envelopes/:envelopeId/edit/fields | Chưa mở | NOT_DESIGNED |
| [Screen S21 · Template editor](../../screens/S21_template-editor/spec.md) | /w/:workspaceId/templates/:templateId/versions/:templateVersionId/edit | Chưa mở | NOT_DESIGNED |
| [Screen S23 · Signing/approval portal](../../screens/S23_signing-approval-portal/spec.md) | /sign/:assignmentId/review | Chưa mở | NOT_DESIGNED |
<!-- END SCREEN CONTEXT -->

## Ca kiểm thử

### Kiểm chứng theo tình huống

TC-F07-05-01 → AC-F07-05-01 · NOT_RUN. Cấu hình radio A/B bắt buộc. Thử gửi cả A và B rồi key C. API chặn cả hai và không ghi giá trị hợp lệ. Chọn A, đối chiếu DB và preview chỉ có một lựa chọn.
