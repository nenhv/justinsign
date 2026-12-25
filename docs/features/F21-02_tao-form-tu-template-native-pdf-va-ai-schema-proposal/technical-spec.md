# F21-02 — Tạo form từ template/native PDF và AI schema proposal

<!-- BEGIN FEATURE CONTEXT -->
Rank 124 · M21 Web Forms & Document Generation · P2 · Slice S09 · [LOGICAL](../../system/implementation-status.md#design-readiness)

- Phụ thuộc F08-02, F15-01, F15-06, F21-01 · [gate](../../system/vertical-slices.md) P09 · [support](../../system/dependency-graph.md) —
- [BR](../../system/business-rules.md) BR-05, BR-06, BR-33, BR-35 · [Security](../../system/security-invariants.md) SEC-02, SEC-03, SEC-04, SEC-10, SEC-13 · [quyền](../../system/permissions.md) · [WF-55](../../flows/WF-55_form-design-instance.md)
- [Mô hình logic](../../system/domain-model.md#logical-erd) · BE dự kiến apps/api/src/modules/forms/. Chưa mở DDL, HTTP mới hoặc code cho toàn feature.
<!-- END FEATURE CONTEXT -->

## Quyết định nghiệp vụ

- Chủ thể và quyền: Tác giả form có quyền đọc template hoặc PDF và quyền AI khi dùng gợi ý.
- Lệnh và dữ liệu: M21 · deriveFormDraft lập candidate theo nguồn, confirmCandidate đối chiếu từng trường trước lưu draft.
- Chuyển trạng thái: Chuyển text và date hợp lệ thành trường nhập sau review, giữ anchor và version.
- Từ chối: Không tự sinh ô ký ẩn danh. Hủy gợi ý nếu thay nguồn hoặc mất ACL.
- Cần chốt: Danh mục trường template hỗ trợ chuyển đổi một cách xác định.

## Kịch bản nghiệp vụ

- **Phase:** P2. **Actor/permission:** form.author with source doc/template.read and ai.analyze optional. **Giá trị:** chuyển field definitions từ template thành form, hoặc nhận gợi ý section/input từ PDF.
- **Pre/Main/alt/exception:** select allowed version → transform declared template fields or parse PDF → candidate schema + source anchors/type → editor verify field mapping, sensitivity, recipient info → save DRAFT; non-readable source/manual mode, stale template mismatch flagged.
- **Post/security:** proposal may be rejected; no auto publish or map identity/cert; PDF original unchanged. No collect/share hidden fields beyond validation.
- **Liên hệ nghiệp vụ, gồm cả nhánh tùy chọn khi dùng:** F21-01, F15-01, F15-06 optional, F08-02. Thứ tự triển khai theo hard dependency trong roadmap. Xem Screen và WF ở đầu technical-spec.


- **Nguồn:** [Build a Web Form](https://support.docusign.com/s/document-item?bundleId=gmi1660583110357&language=en_US&topicId=euk1665093155272.html).

## Stable acceptance criteria
| AC ID | Kết quả cần quan sát | Phạm vi |
|---|---|---|
| AC-F21-02-01 | template text/date map correctly, signature placeholder never becomes unauthenticated signature input; AI suggestion stale on source change; author confirms all fields; source ACL revoked blocks generate. | P2 proposed |

## Backend logical implementation (activation-gated)

**Logical owner/design candidate only.** Names below describe use cases, not frozen API paths, DB tables or verified source. Actual physical contract and scoped BE test plan frozen only at activation; current trust rules and existing AC IDs remain authoritative.

- `deriveFormDraft` form.author chooses immutable template/native PDF version, live read ACL. Map declared supported data fields (text/date/etc.) into typed F21-01 candidate IDs with provenance; do not map signature/tab to unauthenticated signature collection; recipient metadata only authorized candidate. Optional AI extraction local authorized exact version via F15-01/06, output schema-proposal only, validate type/anchor/conflict/suspect output and abstain manual on unsupported PDF.
- `confirmCandidate` human author reviews each field/condition and source provenance, recheck source version/access at application then create/update DRAFT under expected revision, never publish implicitly. Source changed or revoked returns stale/denied, no document mutation. Generated proposal only copies approved fields; no duplicate backend for manual form schema.
- Data reuse form draft/schema and source reference, proposal provenance via existing AI context only when necessary; no new conversion storage if pure mapping.
- Tests AC-F21-02-01: supported text/date map; signature excluded; malicious/injected field no tool or publish; source v2 marks stale candidate, revoke denies, all candidates human confirmed. NOT_RUN.

## Giao diện

<!-- BEGIN SCREEN CONTEXT -->
| Màn hình | Route | Operation thuộc vùng | Thiết kế |
| --- | --- | --- | --- |
| [Screen S67 · Web Form builder/library](../../screens/S67_web-form-builder-library/spec.md) | /w/:workspaceId/forms/builder | Chưa mở | NOT_DESIGNED |
<!-- END SCREEN CONTEXT -->

## Ca kiểm thử

### Kiểm chứng với dữ liệu giả lập · NOT_RUN

- TC-F21-02-01 → AC-F21-02-01. PDF có Date và Signature. Đối chiếu preview chỉ đề xuất dữ liệu an toàn. Thay version trước confirm, kiểm không có draft từ nguồn cũ.
