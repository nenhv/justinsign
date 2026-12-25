# F07-09 — Conditional, calculated, linked field rules

<!-- BEGIN FEATURE CONTEXT -->
Rank 93 · M07 Document Editor · P2 · Slice S09 · [LOGICAL](../../system/implementation-status.md#design-readiness)

- Phụ thuộc F07-03, F07-05, F07-06, F10-02, F10-03 · [gate](../../system/vertical-slices.md) P09 · [support](../../system/dependency-graph.md) —
- [BR](../../system/business-rules.md) BR-07, BR-12, BR-31, BR-33 · [Security](../../system/security-invariants.md) SEC-02, SEC-03, SEC-04, SEC-10 · [quyền](../../system/permissions.md) · [WF-07](../../flows/WF-07_recipient-field-m06-m07.md), [WF-33](../../flows/WF-33_advanced-route.md), [WF-09](../../flows/WF-09_ky-mot-nguoi-m09m12.md)
- [Mô hình logic](../../system/domain-model.md#logical-erd) · BE dự kiến apps/api/src/modules/envelope/editor/. Chưa mở DDL, HTTP mới hoặc code cho toàn feature.
<!-- END FEATURE CONTEXT -->

## Quyết định nghiệp vụ

- Chủ thể và quyền: Editor có quyền trên toàn bộ tham chiếu. Recipient không được suy ra giá trị ẩn qua kết quả điều kiện.
- Lệnh và dữ liệu: M07 · `validateFieldRules` nhận đồ thị kiểu hóa và field ID. Trả lỗi theo node hoặc sơ đồ hợp lệ để pin vào snapshot.
- Chuyển trạng thái: M10 tính lại ở server khi input thay đổi, bỏ dữ liệu nhánh ẩn khỏi kết quả và làm stale consent phụ thuộc.
- Từ chối: Chặn chu trình, sai kiểu, chia cho 0 và tham chiếu ngoài scope. Không chạy mã tùy ý.
- Cần chốt: Độ chính xác số thập phân và quy tắc làm tròn theo phiên bản.

## Kịch bản nghiệp vụ

- Phase: P2. Actor: SENDER/TEMPLATE_EDITOR. Main: build expression graph với field refs, compare/boolean show-hide conditions, deterministic numeric/date formulas allowlisted, repeated linked values; validate cycles/type/ACL, preview cases, freeze revision; recipient input triggers server recalculation, required chỉ theo active path. Alt static config; exc missing input, cycle/type/division zero/overflow → explicit validation failure, không giá trị bịa.
- Perm/security: no eval arbitrary code, no time/random/external dependency, decimal rounding policy versioned, condition không tiết lộ fields của người ngoài item scope; lock graph trước consent, thay input invalidates intent.
- Dependencies: F07-03, F07-05, F07-06, F10-02, F10-03. Screen: S42, S17, S21, S23. Workflow: WF-07, WF-33, WF-09.


- Source: DS-CALC, DS-COND, DS-E.

## Stable acceptance criteria
| AC ID | Kết quả cần quan sát | Phạm vi |
|---|---|---|
| AC-F07-09-01 | one checkbox shows required field; hidden field không leak previous value; total=price×qty đúng rule; malicious expression/cycle reject; stale calculation snapshot không authorize. | P2 proposed |

## Backend logical implementation (activation-gated)

- **Lệnh:** sender/template editor defines bounded typed conditional/formula graph against exact draft fields; allowlisted boolean/compare/decimal/date operations, no eval/random/network/time implicit values, graph acyclic, dependency field types and scope checked; hidden cross-recipient inputs cannot indirectly disclose via branch outputs. Preview deterministic examples.
- **Durable/guard:** pin rule schema/version and approved references in snapshot, not JS. Evaluate topologically server-side on eligible value save under revision CAS; inactive path not required and previous hidden values omitted from later rendered/response/export; distinguish missing input/zero/overflow/rounding, fail explicit invalid rather than guessed value. Linked fields propagate only within authorized group; update invalidates affected prepared intent, never edits committed signatures. Date signed dependency uses committed context only.
- **Test / AC-F07-09-01:** checkbox toggles required field, old hidden value not returned; price×qty deterministic decimal; cycle/forbidden dependency/malicious expression/revision stale deny; no calculated value under failure. [Vendor conditional fields](https://developers.docusign.com/docs/esign-rest-api/esign101/concepts/tabs/conditional-fields/), [calculated fields](https://developers.docusign.com/docs/esign-rest-api/esign101/concepts/tabs/calculated-fields).

## Giao diện

<!-- BEGIN SCREEN CONTEXT -->
| Màn hình | Route | Operation thuộc vùng | Thiết kế |
| --- | --- | --- | --- |
| [Screen S42 · Field rules](../../screens/S42_field-rules/spec.md) | /w/:workspaceId/envelopes/:envelopeId/field-rules | Chưa mở | NOT_DESIGNED |
| [Screen S17 · Field editor](../../screens/S17_field-editor/spec.md) | /w/:workspaceId/envelopes/:envelopeId/edit/fields | Chưa mở | NOT_DESIGNED |
| [Screen S21 · Template editor](../../screens/S21_template-editor/spec.md) | /w/:workspaceId/templates/:templateId/versions/:templateVersionId/edit | Chưa mở | NOT_DESIGNED |
| [Screen S23 · Signing/approval portal](../../screens/S23_signing-approval-portal/spec.md) | /sign/:assignmentId/review | Chưa mở | NOT_DESIGNED |
<!-- END SCREEN CONTEXT -->

## Ca kiểm thử

### Kiểm chứng theo tình huống

TC-F07-09-01 → AC-F07-09-01 · NOT_RUN. Bật checkbox, nhập đơn giá 5 và lượng 3. So kết quả API bằng 15. Tắt checkbox, kiểm giá trị cũ không có trong response và export. Thử chu trình, đối chiếu DB không ghi rule mới.
