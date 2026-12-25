# F21-06 — DocGen render jobs & preview to immutable version

<!-- BEGIN FEATURE CONTEXT -->
Rank 128 · M21 Web Forms & Document Generation · P2 · Slice S09 · [LOGICAL](../../system/implementation-status.md#design-readiness)

- Phụ thuộc F05-01, F06-01, F07-01, F21-03, F21-05 · [gate](../../system/vertical-slices.md) P09 · [support](../../system/dependency-graph.md) —
- [BR](../../system/business-rules.md) BR-05, BR-06, BR-33, BR-35 · [Security](../../system/security-invariants.md) SEC-02, SEC-03, SEC-04, SEC-10, SEC-13 · [quyền](../../system/permissions.md) · [WF-56](../../flows/WF-56_docgen-envelope-draft.md)
- [Mô hình logic](../../system/domain-model.md#logical-erd) · BE dự kiến apps/api/src/modules/forms/. Chưa mở DDL, HTTP mới hoặc code cho toàn feature.
<!-- END FEATURE CONTEXT -->

## Quyết định nghiệp vụ

- Chủ thể và quyền: Người có generation.run và ACL trên cả template lẫn nguồn.
- Lệnh và dữ liệu: M21 · requestGeneration nhận DocTemplateVersion và DataBindingSnapshot, trả GenerationArtifact tham chiếu version của M05.
- Chuyển trạng thái: Render cô lập ngoài transaction, kiểm bytes rồi công bố immutable version. Retry cùng intent trả lại artifact có quyền.
- Từ chối: Render lỗi không tạo phiên bản khả dụng hoặc tự gửi envelope.
- Cần chốt: Trần tài nguyên renderer và thời hạn dọn bản staging.

## Kịch bản nghiệp vụ

- **Phase:** P2. **Actor/permission:** generation.run + template.read and input scopes. **Giá trị:** từ typed sender values/form input/allowed connector snapshot tạo PDF native, preview trước đưa workflow ký.
- **Pre/Main/alt/exception:** choose template version + input snapshot and schema mapping → validate types/permission → render sandbox with resource limits → compute output hash, create DocumentVersion GENERATED + provenance (templateVersion,inputHash,rendererVersion) → preview → user accept/add to envelope DRAFT F06-01; retry failed jobs with same runKey, reject size/unsafe render; source updates make new generation, not overwrite.
- **Post/security:** output persisted bytes/revision immutable; no signature/consent implied; renderer read scope only; no fetching arbitrary network. Confirm/remap fields on generated layout; actual PDF signing uses current verified output.
- **Liên hệ nghiệp vụ, gồm cả nhánh tùy chọn khi dùng:** F21-05, F05-01/04, F06-01, F07-01..04; F21-03 mapping optional. Thứ tự triển khai theo hard dependency trong roadmap. Xem Screen và WF ở đầu technical-spec.


- **Nguồn:** [DocGen documentation](https://developers.docusign.com/docs/esign-rest-api/esign101/concepts/documents/document-generation/), [Workflow Builder](https://www.docusign.com/products/platform/workflow-builder).

## Stable acceptance criteria
| AC ID | Kết quả cần quan sát | Phạm vi |
|---|---|---|
| AC-F21-06-01 | generated version hash stable artifact, input v2 creates distinct version; rendering failure never creates sent envelope; replay run returns same artifact, not duplicate document; no signature occurs. | P2 proposed |

## Backend logical implementation (activation-gated)

**Logical owner/design candidate only.** Names below describe use cases, not frozen API paths, DB tables or verified source. Actual physical contract and scoped BE test plan frozen only at activation; current trust rules and existing AC IDs remain authoritative.

- `requestGeneration`: generation.run + template/input ACL, published templateVersion, exact typed input or immutable submission/approved connector snapshot; validate mapping and limits, derive canonical input digest and scoped run key. Repeated same intent resolves same authorized result, new input/version new intent. Commit pending run only if out-of-process renderer required; prefer simple bounded local deterministic render if appropriate.
- Renderer sandbox no network, bounded CPU/bytes/pages; verify safe PDF with F05 owner, hash bytes and commit immutable DocumentVersion GENERATED + provenance templateVersion,inputHash,rendererVersion under owner transaction/CAS after current ACL/version/policy recheck. Temporary output quarantine on failure/unknown, no published version/draft/send until commit. Replay cannot duplicate authoritative document/version; if artifact exists verify digest before returning. Preview exact verified bytes; human add to envelope DRAFT and review fields after generated page geometry.
- Data minimal logical generation intent/result provenance + existing version/artifact owner, no new queue if job owner exists.
- Tests AC-F21-06-01: stored artifact digest matches preview, v2 different provenance, rendering failure no sent envelope, duplicate run one version, revoke during render denies publication, no signature. NOT_RUN.

## Giao diện

<!-- BEGIN SCREEN CONTEXT -->
| Màn hình | Route | Operation thuộc vùng | Thiết kế |
| --- | --- | --- | --- |
| [Screen S69 · DocGeneration designer/preview](../../screens/S69_docgeneration-designer-preview/spec.md) | /w/:workspaceId/document-generation | Chưa mở | NOT_DESIGNED |
| [Screen S15 · New/draft step Files](../../screens/S15_new-draft-step-files/spec.md) | /w/:workspaceId/envelopes/:envelopeId/edit/files | Chưa mở | NOT_DESIGNED |
| [Screen S17 · Field editor](../../screens/S17_field-editor/spec.md) | /w/:workspaceId/envelopes/:envelopeId/edit/fields | Chưa mở | NOT_DESIGNED |
<!-- END SCREEN CONTEXT -->

## Ca kiểm thử

### Kiểm chứng với dữ liệu giả lập · NOT_RUN

- TC-F21-06-01 → AC-F21-06-01. Chạy hai lần cùng input, so một version và cùng hash. Thay input tạo version mới. Ép lỗi renderer, không có envelope được gửi hoặc chữ ký.
