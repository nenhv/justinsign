# F21-01 — Web Forms builder, schema nhiều trang và điều kiện hiển thị

<!-- BEGIN FEATURE CONTEXT -->
Rank 123 · M21 Web Forms & Document Generation · P2 · Slice S09 · [LOGICAL](../../system/implementation-status.md#design-readiness)

- Phụ thuộc F01-02, F03-03, F08-01 · [gate](../../system/vertical-slices.md) P09 · [support](../../system/dependency-graph.md) —
- [BR](../../system/business-rules.md) BR-05, BR-06, BR-33, BR-35 · [Security](../../system/security-invariants.md) SEC-02, SEC-03, SEC-04, SEC-10, SEC-13 · [quyền](../../system/permissions.md) · [WF-55](../../flows/WF-55_form-design-instance.md)
- [Mô hình logic](../../system/domain-model.md#logical-erd) · BE dự kiến apps/api/src/modules/forms/. Chưa mở DDL, HTTP mới hoặc code cho toàn feature.
<!-- END FEATURE CONTEXT -->

## Quyết định nghiệp vụ

- Chủ thể và quyền: Tác giả sửa draft, chỉ form.publisher mới publish.
- Lệnh và dữ liệu: M21 · saveFormDraft kiểm ID duy nhất, điều kiện và kiểu trường. publishForm tạo FormDefinitionVersion.
- Chuyển trạng thái: Preview cùng luật server, chốt bản bất biến sau duyệt, instance cũ giữ phiên bản cũ.
- Từ chối: Từ chối cycle, điều kiện trỏ trường không tồn tại và giá trị gửi cho trường bị ẩn.
- Cần chốt: Danh mục kiểu field và số trang tối đa.

## Kịch bản nghiệp vụ

- **Phase:** P2. **Actor/permission:** authorized form.author; form.publisher is explicit capability (can separate). **Giá trị:** cấu hình intake form mobile-friendly bằng field type text/number/date/email/select/checkbox, required validation, steps, conditional visibility.
- **Pre/Main/alt/exception:** tạo schema version DRAFT → add pages/fields/type/label/validation and bounded condition expression on earlier answer → preview with test data → validate acyclic, safe conditions/no code and accessible errors → publish version. Invalid reference/cycle/hidden required contradictory → reject publish. Could clone existing permitted schema.
- **Post/security:** Published definition immutable, next changes new version; UI and server use same validate semantics; server ignores hidden/out-of-schema fields, no script/html/URL injection. Form isn't identity proof or digital signature.
- **Liên hệ nghiệp vụ, gồm cả nhánh tùy chọn khi dùng:** F01-02, F03-03/04, F08-01 (reuse optional). Thứ tự triển khai theo hard dependency trong roadmap. Xem Screen và WF ở đầu technical-spec.


- **Nguồn:** [Web Forms API 101](https://developers.docusign.com/docs/web-forms-api/web-forms-101/), [Web Forms product](https://www.docusign.com/products/web-forms).

## Stable acceptance criteria
| AC ID | Kết quả cần quan sát | Phạm vi |
|---|---|---|
| AC-F21-01-01 | step B condition hidden correctly; malicious request hidden value rejected; existing active instance pins v1 after v2 publish; accessibility/responsive labels and errors; unauthorized user cannot publish. | P2 proposed |

## Backend logical implementation (activation-gated)

**Logical owner/design candidate only.** Names below describe use cases, not frozen API paths, DB tables or verified source. Actual physical contract and scoped BE test plan frozen only at activation; current trust rules and existing AC IDs remain authoritative.

- `saveFormDraft` form.author under scope/expected revision validates typed pages + unique stable field IDs, text/number/date/email/select/checkbox, required/default/bounded limits/label and conditions over earlier fields. Normalize condition graph acyclic, reject dangling refs, hidden-required contradictions, arbitrary HTML/script/URL/code. Preview synthetic input using same server validation semantics; `publishForm` form.publisher exact version/digest review and atomic immutable publish + audit. Clone authorized version as draft, never edit existing published definition.
- Server computes visibility from validated earlier answers, not client hidden/required flags; hidden/out-of-schema submitted values rejected, error paths field IDs. Defaults and prefill only server-approved fields, accessible labels/error mapping documented for Stitch later. No identity proof/signature from a form definition.
- Data: logical form definition/version with bounded field/schema payload and existing audit; no separate field/condition row per value unless query requirements at activation prove.
- Tests AC-F21-01-01: conditional page B show/hide, forged hidden value reject, cycle/dangling publish blocked, v1 instance unaffected v2, unauthorized publisher denied, labels/responsive manual B4 only. NOT_RUN. Official [Web Forms](https://www.docusign.com/products/web-forms) describes form product; TrustSign validation rules are proposed.

## Giao diện

<!-- BEGIN SCREEN CONTEXT -->
| Màn hình | Route | Operation thuộc vùng | Thiết kế |
| --- | --- | --- | --- |
| [Screen S67 · Web Form builder/library](../../screens/S67_web-form-builder-library/spec.md) | /w/:workspaceId/forms/builder | Chưa mở | NOT_DESIGNED |
<!-- END SCREEN CONTEXT -->

## Ca kiểm thử

### Kiểm chứng với dữ liệu giả lập · NOT_RUN

- TC-F21-01-01 → AC-F21-01-01. Mở instance v1, phát hành v2 rồi gửi dữ liệu trường ẩn theo v1. Kiểm schema vẫn v1, lỗi gắn đúng control, không tạo Submission.
