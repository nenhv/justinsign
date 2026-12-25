# F21-05 — Dynamic Document Generation template, typed placeholders và tables

<!-- BEGIN FEATURE CONTEXT -->
Rank 127 · M21 Web Forms & Document Generation · P2 · Slice S09 · [LOGICAL](../../system/implementation-status.md#design-readiness)

- Phụ thuộc F05-01, F08-01, F21-01 · [gate](../../system/vertical-slices.md) P09 · [support](../../system/dependency-graph.md) —
- [BR](../../system/business-rules.md) BR-05, BR-06, BR-33, BR-35 · [Security](../../system/security-invariants.md) SEC-02, SEC-03, SEC-04, SEC-10, SEC-13 · [quyền](../../system/permissions.md) · [WF-56](../../flows/WF-56_docgen-envelope-draft.md)
- [Mô hình logic](../../system/domain-model.md#logical-erd) · BE dự kiến apps/api/src/modules/forms/. Chưa mở DDL, HTTP mới hoặc code cho toàn feature.
<!-- END FEATURE CONTEXT -->

## Quyết định nghiệp vụ

- Chủ thể và quyền: Tác giả có quyền nguồn và quyền tạo mẫu sinh tài liệu, publisher duyệt bản cụ thể.
- Lệnh và dữ liệu: M21 · saveGenerationTemplateDraft khai báo placeholder có kiểu và bảng lặp, publishGenerationTemplate ghim DocTemplateVersion.
- Chuyển trạng thái: Mô phỏng số hàng biên trước phát hành, chỉnh sửa sau publish thành version mới.
- Từ chối: Từ chối biến lạ, macro, biểu thức tùy ý hoặc đọc mạng, render chuỗi như text.
- Cần chốt: Bộ font cho phép và giới hạn ngắt trang bảng.

## Kịch bản nghiệp vụ

- **Phase:** P2 simple deterministic template, P3 DOCX conversion/complex table adapter. **Actor/permission:** generation.template.author/publish with tenant role and source doc rights. **Giá trị:** tạo mẫu dùng lại có text field, number/date values, conditional sections, repeat rows (ví dụ bảng dịch vụ).
- **Pre/Main/alt/exception:** tạo approved template draft from safe format chosen D02/D03 → define typed variables/allowlist conditioned blocks/table schemas → preview fixture with 0/1/multiple rows → validate limits and sanitization → publish immutable version. Malformed template/unsupported format/macros/scripts/formula/unbounded loops → reject; manual PDF upload F05 alternative.
- **Post/security:** no execute arbitrary template code or macros, no external URLs during render, fonts/layout test; variable defaults and escape text; no signing fields until editor mapping review.
- **Liên hệ nghiệp vụ, gồm cả nhánh tùy chọn khi dùng:** F05-01/04, F08-01/02, F21-01 optional. Thứ tự triển khai theo hard dependency trong roadmap. Xem Screen và WF ở đầu technical-spec.


- **Nguồn:** [Document generation concepts](https://developers.docusign.com/docs/esign-rest-api/esign101/concepts/documents/document-generation/), [Dynamic tables](https://support.docusign.com/s/document-item?_LANG=enus&bundleId=als1679428547895&language=en_US&topicId=zhi1724987563409.html).

## Stable acceptance criteria
| AC ID | Kết quả cần quan sát | Phạm vi |
|---|---|---|
| AC-F21-05-01 | repeat table rows correct and pagination deterministic; unknown variable or overflow blocked/warned; HTML/script inserted as safe text; update published creates v2 not mutates old generated PDF. | P2 proposed |

## Backend logical implementation (activation-gated)

**Logical owner/design candidate only.** Names below describe use cases, not frozen API paths, DB tables or verified source. Actual physical contract and scoped BE test plan frozen only at activation; current trust rules and existing AC IDs remain authoritative.

- `saveGenerationTemplateDraft` authorized author with source doc rights and expected revision, safe chosen format; typed named variables (text/number/date/select), deterministic bounded conditional blocks and repeat table schema, escaped text only, explicit required/default/length/count limits. Reject undefined/clashing IDs, arbitrary code/formulas/macros/HTML/network references, unsupported fonts/format. Preview fixture 0/1/n rows with same render policy and page/size limits; no PDF persisted as final approval merely preview.
- `publishGenerationTemplate` authorized publisher exact reviewed version+digest under CAS/atomic audit; immutable version, later edits new draft. Layout changes may affect editor field placement; no consent or signer rights. P3 DOCX/complex adapter after sandbox proof, not default dependency.
- Data reuse template aggregate/version and bounded variable/render schema; no separate engine/variable table unless needed. Renderer pure/deterministic in selected scope; concrete library and limits at activation.
- Tests AC-F21-05-01: repeat rows zero/one/many with page limit and correct formatting, unknown/overflow reject or explicit review, injection literal escaped, old generated PDF unchanged after v2. NOT_RUN. Official [Document generation](https://developers.docusign.com/docs/esign-rest-api/esign101/concepts/documents/document-generation/) describes sender fields, conditional text and dynamic tables in DOCX; TrustSign safe-format subset is not literal DOCX parity.

## Giao diện

<!-- BEGIN SCREEN CONTEXT -->
| Màn hình | Route | Operation thuộc vùng | Thiết kế |
| --- | --- | --- | --- |
| [Screen S69 · DocGeneration designer/preview](../../screens/S69_docgeneration-designer-preview/spec.md) | /w/:workspaceId/document-generation | Chưa mở | NOT_DESIGNED |
<!-- END SCREEN CONTEXT -->

## Ca kiểm thử

### Kiểm chứng với dữ liệu giả lập · NOT_RUN

- TC-F21-05-01 → AC-F21-05-01. Render mẫu bảng với 0, 1 và số hàng tối đa có giá trị giống HTML. So thứ tự, phân trang và không chạy script. Đổi template không sửa PDF đã sinh.
