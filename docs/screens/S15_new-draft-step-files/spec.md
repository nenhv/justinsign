# S15 — New/draft step Files

> D05: UI pattern retained; only active S01 operation IDs in current OpenAPI are contract candidates. Future regions/endpoints are roadmap illustrations, not frozen implementation.

**Status:** D04 PROPOSED, NOT_RENDERED, not READY_FOR_IMPLEMENTATION. **Route:** /w/:workspaceId/envelopes/:envelopeId/edit/files. Frontend only, not API route.

**Actor:** Sender with envelope draft edit; create mode :envelopeId=new sentinel UI-only

**Purpose:** Tạo envelope draft, chọn immutable version, thứ tự item và loại tài liệu; không gửi yêu cầu.

**Phase:** - **P0:** ["F05-01", "F06-01"]
- **P1:** ["F05-06", "F06-03", "F06-09", "F08-03", "F10-07"]
- **P2:** ["F06-10", "F08-05", "F21-04", "F21-06"]
- **P3:** ["F05-07"]

**Related features:** [F05-01](../../features/F05-01_tai-len-pdf-va-tao-documentversion-dau-tien/technical-spec.md), [F05-06](../../features/F05-06_import-nhieu-dinh-dang-va-chuyen-sang-pdf/technical-spec.md), [F05-07](../../features/F05-07_import-tai-lieu-tu-kho-ngoai-co-quyen/technical-spec.md), [F06-01](../../features/F06-01_khoi-tao-nhap-chon-tai-lieu-va-thu-tu-hien-thi/technical-spec.md), [F06-03](../../features/F06-03_cau-hinh-yeu-cau-ky-va-luu-nhap/technical-spec.md), [F06-09](../../features/F06-09_tai-lieu-bo-sung-per-document-visibility-va-acknowledgement/technical-spec.md), [F06-10](../../features/F06-10_khoa-chinh-sua-va-kiem-soat-cong-tac/technical-spec.md), [F08-03](../../features/F08-03_dung-mau-tao-envelope-moi/technical-spec.md), [F08-05](../../features/F08-05_ghep-nhieu-template-va-tai-lieu-thanh-nhap/technical-spec.md), [F10-07](../../features/F10-07_tu-ky-ho-so-va-trai-nghiem-host-ky-truc-tiep/technical-spec.md), [F21-04](../../features/F21-04_map-du-lieu-form-sang-envelope-template-draft-va-handoff-signi/technical-spec.md), [F21-06](../../features/F21-06_docgen-render-jobs-preview-to-immutable-version/technical-spec.md)

**Related workflows:** [WF-05](../../flows/WF-05_upload-quan-tai-lieu-m05.md), [WF-06](../../flows/WF-06_tao-envelope-nhieu-tai-lieu-m06.md), [WF-07](../../flows/WF-07_recipient-field-m06-m07.md), [WF-09](../../flows/WF-09_ky-mot-nguoi-m09m12.md), [WF-12](../../flows/WF-12_nguoi-nhan-ben-ngoai-m10-m11.md), [WF-24](../../flows/WF-24_template-m08-m07.md), [WF-29](../../flows/WF-29_import-normalize.md), [WF-30](../../flows/WF-30_compose-template.md), [WF-32](../../flows/WF-32_correct-reissue-reassign.md), [WF-36](../../flows/WF-36_external-adapter.md), [WF-55](../../flows/WF-55_form-design-instance.md), [WF-56](../../flows/WF-56_docgen-envelope-draft.md)

## Permissions and access boundary

- createEnvelopeDraft: envelope.create; MEMBER or scoped SENDER/delegate
- getEnvelope: envelope.read; MEMBER or scoped SENDER/delegate
- listDocuments: document.read; MEMBER or scoped SENDER/delegate
- listDocumentVersions: document.read; MEMBER or scoped SENDER/delegate
- getDocumentVersion: document.read; MEMBER or scoped SENDER/delegate
- createDocumentUpload: document.create or document.edit; MEMBER or scoped SENDER/delegate
- putDocumentUploadBytes: document.create/edit + upload ownership; session uploader
- completeDocumentUpload: document.create/edit; MEMBER or scoped SENDER/delegate
- getDocumentUpload: document.create/edit; MEMBER or scoped SENDER/delegate
- cancelDocumentUpload: document.create/edit; MEMBER or scoped SENDER/delegate
- replaceDraftItems: envelope.edit; MEMBER or scoped SENDER/delegate
- patchEnvelopeDraftSettings: envelope.edit; MEMBER or scoped SENDER/delegate
- createDocumentConversion: document.create/edit; MEMBER or scoped SENDER/delegate
- getDocumentImportJob: document.read or document.import; MEMBER or scoped SENDER/delegate
- createConnectorDocumentImport: document.import + connector.use; MEMBER or scoped SENDER/delegate
- listTemplateVersions: template.read; MEMBER or scoped SENDER/delegate
- instantiateTemplate: template.use + envelope.create; MEMBER or scoped SENDER/delegate
- composeTemplates: template.use + envelope.create; MEMBER or scoped SENDER/delegate
- confirmTemplateComposition: template.use + envelope.create; MEMBER or scoped SENDER/delegate
- createSelfSignDraft: envelope.create; MEMBER
- createEnvelopeDraftFromForm: envelope.create; sender
- startGenerationJob: generation.run; sender/generation operator
- getGenerationJob: generation.read; generation operator
- acquireEnvelopeEditLease: envelope.edit or envelope.correct; MEMBER or scoped SENDER/delegate
- releaseEnvelopeEditLease: envelope.edit or envelope.correct; MEMBER or scoped SENDER/delegate

## Layout regions / components

- Wizard shell Stepper 1 Files/2 Recipients/3 Fields/4 Review
- title/settings summary; FileUploader and permitted version picker
- List envelope items with order, kind SIGNABLE/SUPPLEMENTAL, requireAck P1, preview and remove
- P1 template/self-sign entry; P2 compose/generation/form import/correction separate; P3 connector import

## ASCII wireframe

```text

[Back] 1 Files > 2 Recipients > 3 Fields > 4 Review
[Title] [Upload PDF] [Choose version]
[1. A.pdf | version | signable | ↑↓ | Remove]
[Preview] [Save & exit] [Next]

```

## Data inventory

- {"field": "envelopeId/title/status/draftRevision/stateVersion/snapshotId/expiresAt/items/recipients/updatedAt", "origin": "createEnvelopeDraft; chỉ projection DTO được phép"}
- {"field": "envelopeId/title/status/draftRevision/stateVersion/snapshotId/expiresAt/items/recipients/updatedAt", "origin": "getEnvelope; chỉ projection DTO được phép"}
- {"field": "items/nextCursor", "origin": "listDocuments; chỉ projection DTO được phép"}
- {"field": "items/nextCursor", "origin": "listDocumentVersions; chỉ projection DTO được phép"}
- {"field": "version/pages/canDownload", "origin": "getDocumentVersion; chỉ projection DTO được phép"}
- {"field": "uploadId/state/expiresAt/maxSizeBytes/allowedMime/uploadUrl/completedVersion/failureCode", "origin": "createDocumentUpload; chỉ projection DTO được phép"}
- {"field": "uploadId/state/expiresAt/maxSizeBytes/allowedMime/uploadUrl/completedVersion/failureCode", "origin": "putDocumentUploadBytes; chỉ projection DTO được phép"}
- {"field": "uploadId/state/expiresAt/maxSizeBytes/allowedMime/uploadUrl/completedVersion/failureCode", "origin": "completeDocumentUpload; chỉ projection DTO được phép"}
- {"field": "uploadId/state/expiresAt/maxSizeBytes/allowedMime/uploadUrl/completedVersion/failureCode", "origin": "getDocumentUpload; chỉ projection DTO được phép"}
- {"field": "uploadId/state/expiresAt/maxSizeBytes/allowedMime/uploadUrl/completedVersion/failureCode", "origin": "cancelDocumentUpload; chỉ projection DTO được phép"}
- {"field": "envelopeId/title/status/draftRevision/stateVersion/snapshotId/expiresAt/items/recipients/updatedAt", "origin": "replaceDraftItems; chỉ projection DTO được phép"}
- {"field": "envelopeId/title/status/draftRevision/stateVersion/snapshotId/expiresAt/items/recipients/updatedAt", "origin": "patchEnvelopeDraftSettings; chỉ projection DTO được phép"}
- {"field": "jobId/state/documentVersion/failureCode", "origin": "createDocumentConversion; chỉ projection DTO được phép"}
- {"field": "jobId/state/documentVersion/failureCode", "origin": "getDocumentImportJob; chỉ projection DTO được phép"}
- {"field": "jobId/state/documentVersion/failureCode", "origin": "createConnectorDocumentImport; chỉ projection DTO được phép"}
- {"field": "items/nextCursor", "origin": "listTemplateVersions; chỉ projection DTO được phép"}
- {"field": "envelopeId/title/status/draftRevision/stateVersion/snapshotId/expiresAt/items/recipients/updatedAt", "origin": "instantiateTemplate; chỉ projection DTO được phép"}
- {"field": "compositionId/manifestSha256/issues/roles", "origin": "composeTemplates; chỉ projection DTO được phép"}
- {"field": "envelopeId/title/status/draftRevision/stateVersion/snapshotId/expiresAt/items/recipients/updatedAt", "origin": "confirmTemplateComposition; chỉ projection DTO được phép"}
- {"field": "envelopeId/state/draftRevision/ownRecipientId", "origin": "createSelfSignDraft; chỉ projection DTO được phép"}
- {"field": "envelopeId/state", "origin": "createEnvelopeDraftFromForm; chỉ projection DTO được phép"}
- {"field": "generationJobId/state", "origin": "startGenerationJob; chỉ projection DTO được phép"}
- {"field": "id/state/documentVersionId/outputSha256/errorCode", "origin": "getGenerationJob; chỉ projection DTO được phép"}
- {"field": "leaseId/fenceNo/expiresAt", "origin": "acquireEnvelopeEditLease; chỉ projection DTO được phép"}
- {"field": "leaseId/released", "origin": "releaseEnvelopeEditLease; chỉ projection DTO được phép"}
- {"field": "screen state, focus, pending action, validation, filters; không thay domain state", "origin": "UI transient"}

## Browser API mapping — current S01 only
No mounted contract for this roadmap screen. Define minimal API at relevant slice; previous D04 candidates in historical snapshot.

## Interactions

- New mode submit title and optional authorized version IDs to createEnvelopeDraft; replace route with issued envelopeId
- Existing draft getEnvelope; choose only AVAILABLE version, preview exact item version; upload flow S11 then attach
- Drag/reorder also up/down; replaceDraftItems with expectedDraftRevision and full item list sorted; if field loss decline or explicitly confirm discardInvalidFields after server issue; next uses returned revision and S16
- P1 multiple item/template, supplemental (no signing field), self-sign creates normal draft (not sign command); P2 composition generation form mapping separate preview/approval; editing lease if enabled
- Back or exit save then navigate S14; stale reload/diff, not overwrite

## Form validation and state guards

- P0 one valid SIGNABLE PDF slice (no pretend phase-enabled multi-doc); P1 multiple authorized distinct item refs; validate kind/ack, contiguous sortOrder, at least one SIGNABLE before Next
- Client cannot alter documentVersionId of existing frozen item; state DRAFT and latest expectedDraftRevision
- No silent field deletions; no draft write if lease stale

## States

- **loading:** File picker/upload or draft load skeleton/progress
- **empty:** New no items, clear instruction
- **error:** Quarantine/size denied, conversion failed, staleRevision or lease conflict
- **success:** Saved DraftRevision; next allowed
- **disabled:** Next while invalid/pending; any non-DRAFT read-only
- **conditional:** P0 one PDF; P1 multi-doc/templates/import; P2 composition/lease/generation; P3 connectors

## Responsive behavior

Wizard single-column on phone; thumbnails + list desktop; file order with keyboard buttons; sticky next.

## Accessibility

File drag/drop optional keyboard picker; accessible ordered list and Move up/down; Stepper current step via aria-current.

## Security surface

- Server ACL each item/immutable version; untrusted PDF upload isolated; prevent stale draft revision overwrites; no client-held signing keys, no signing on save; correction workflow not generic edit.

## Review amendments / unresolved decisions

No screen-specific review override; shared D03 review/gates apply.

## Acceptance criteria (proposed, NOT_RUN)

- UIAC-S15-01: P0 single-source setup persists itemID then reload; invalid/stale request leaves current draft unchanged — NOT_RUN

- UIAC-S15-02: Removing item with dependent field requires explicit discard confirmation — NOT_RUN

- UIAC-S15-03: All steps share returned draftRevision; unauthorized version cannot attach — NOT_RUN

- UIAC-S15-04: Supplemental no signing field; P1 multi-doc distinct sort preserved. — NOT_RUN

## Source basis (static, observation, proposed)

- Tài liệu chính thức DocuSign eSignature: https://www.docusign.com/products/electronic-signature/features (khảo sát tính năng, không xác nhận UI live). D01 static pins (không test): Documenso UXS01 https://github.com/documenso/documenso/blob/1af80278910157ec04783552cfeafd2ce017fbad/apps/remix/app/components/general/app-nav-desktop.tsx#L30-L108 (nav/team), UXS04 https://github.com/documenso/documenso/blob/1af80278910157ec04783552cfeafd2ce017fbad/apps/remix/app/components/general/document/document-page-view-recipients.tsx#L48-L231 (recipient status); multi-PDF official docs https://github.com/documenso/documenso/blob/main/apps/docs/content/docs/developers/api/documents.mdx. D01 static UXS05 https://github.com/docusealco/docuseal/blob/9147d81883d646429e0f069a3d31e0cda8a376c5/app/javascript/template_builder/builder.vue#L30-L145 (drawer, files, selected submitter, fields), UXS06 https://github.com/docusealco/docuseal/blob/9147d81883d646429e0f069a3d31e0cda8a376c5/app/javascript/template_builder/field_settings.vue#L1-L200 (typed field properties); không chứng minh server validation hoặc runtime.
- D03 screens/S15_new-draft-step-files/spec.md và registry API/feature; wireframe đề xuất TrustSign, chưa triển khai/test.

## OPEN / scope notes

- OPEN: P0/P1 multi-doc and supplemental behavior validated by D03 capability/phase not only schema; D03 supports documentVersionIds array P0 op but feature F06-03 P1. Correction uses dedicated proposal/confirm in S19 (do not reuse draft editor); form/generation features navigate own flow first.
- F05-01 → createDocumentUpload, putDocumentUploadBytes, completeDocumentUpload, getDocumentUpload, cancelDocumentUpload
- F05-06 → completeDocumentUpload, getDocumentUpload, createDocumentConversion, getDocumentImportJob
- F05-07 → getDocumentImportJob, createConnectorDocumentImport
- F06-01 → createEnvelopeDraft, replaceDraftItems, instantiateTemplate
- F06-03 → createEnvelopeDraft, patchEnvelopeDraftSettings
- F06-09 → replaceDraftItems
- F06-10 → acquireEnvelopeEditLease, releaseEnvelopeEditLease
- F08-03 → listTemplateVersions, instantiateTemplate, composeTemplates
- F08-05 → composeTemplates, confirmTemplateComposition
- F10-07 → createSelfSignDraft
- F21-04 → createEnvelopeDraftFromForm
- F21-06 → startGenerationJob, getGenerationJob

No claim actual UI rendered or tested, no Stitch call. D04 design tokens [canonical JSON](../../system/design-tokens.json).

**AC-F06-01-01 scope:** P0 one item and pinned version only; two-item distinct ordering is later P1/S09. A successful P0 observation does not close full multi-item AC.
