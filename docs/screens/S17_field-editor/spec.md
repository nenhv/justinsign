# S17 — Field editor

> D05: UI pattern retained; only active S01 operation IDs in current OpenAPI are contract candidates. Future regions/endpoints are roadmap illustrations, not frozen implementation.

**Status:** D04 PROPOSED, NOT_RENDERED, not READY_FOR_IMPLEMENTATION. **Route:** /w/:workspaceId/envelopes/:envelopeId/edit/fields. Frontend only, not API route.

**Actor:** Sender with active draft field edit permission

**Purpose:** Prepare field definitions on exact immutable source and preview, never perform digital signing.

**Phase:** - **P0:** ["F07-01", "F07-02", "F07-03", "F07-04"]
- **P1:** ["F05-09", "F07-05", "F07-06", "F10-08"]
- **P2:** ["F06-10", "F07-07", "F07-08", "F07-09", "F07-10", "F10-05", "F15-06", "F21-06"]

**Related features:** [F05-09](../../features/F05-09_watermark-ban-nhap-va-xem-kiem-soat/technical-spec.md), [F06-10](../../features/F06-10_khoa-chinh-sua-va-kiem-soat-cong-tac/technical-spec.md), [F07-01](../../features/F07-01_pdf-canvas-dieu-huong-va-chon-recipient-item/technical-spec.md), [F07-02](../../features/F07-02_dat-va-gan-truong-ky-nhap-lieu/technical-spec.md), [F07-03](../../features/F07-03_field-properties-required-va-constraints/technical-spec.md), [F07-04](../../features/F07-04_luu-nhap-va-preview-truoc-gui/technical-spec.md), [F07-05](../../features/F07-05_thu-vien-truong-esign-va-nhap-lieu-mo-rong/technical-spec.md), [F07-06](../../features/F07-06_truong-prefill-read-only-custom-field-library/technical-spec.md), [F07-07](../../features/F07-07_vi-tri-anchor-tu-dong-theo-van-ban/technical-spec.md), [F07-08](../../features/F07-08_phat-hien-truong-acroform-va-de-xuat-chuyen-doi/technical-spec.md), [F07-09](../../features/F07-09_conditional-calculated-linked-field-rules/technical-spec.md), [F07-10](../../features/F07-10_field-document-markup-co-kiem-soat-va-phe-duyet-sua/technical-spec.md), [F10-05](../../features/F10-05_signer-attachments-va-drawing-co-kiem-soat/technical-spec.md), [F10-08](../../features/F10-08_guided-responsive-signing-accessibility-va-offline-draft/technical-spec.md), [F15-06](../../features/F15-06_ai-de-xuat-field-loai-agreement-cho-editor-va-template-builder/technical-spec.md), [F21-06](../../features/F21-06_docgen-render-jobs-preview-to-immutable-version/technical-spec.md)

**Related workflows:** [WF-06](../../flows/WF-06_tao-envelope-nhieu-tai-lieu-m06.md), [WF-07](../../flows/WF-07_recipient-field-m06-m07.md), [WF-09](../../flows/WF-09_ky-mot-nguoi-m09m12.md), [WF-12](../../flows/WF-12_nguoi-nhan-ben-ngoai-m10-m11.md), [WF-24](../../flows/WF-24_template-m08-m07.md), [WF-29](../../flows/WF-29_import-normalize.md), [WF-32](../../flows/WF-32_correct-reissue-reassign.md), [WF-33](../../flows/WF-33_advanced-route.md), [WF-50](../../flows/WF-50_ai-extraction-field-suggestions-playbook-review.md), [WF-56](../../flows/WF-56_docgen-envelope-draft.md)

## Permissions and access boundary

- getEnvelope: envelope.read; MEMBER or scoped SENDER/delegate
- getDocumentVersion: document.read; MEMBER or scoped SENDER/delegate
- issueDocumentViewHandle: document.read or document.download; MEMBER or scoped SENDER/delegate
- listDraftFields: envelope.edit; MEMBER or scoped SENDER/delegate
- saveDraftFields: envelope.edit; MEMBER or scoped SENDER/delegate
- previewDraftFields: envelope.edit; MEMBER or scoped SENDER/delegate
- preflightEnvelope: envelope.send; MEMBER or scoped SENDER/delegate
- acquireEnvelopeEditLease: envelope.edit or envelope.correct; MEMBER or scoped SENDER/delegate
- releaseEnvelopeEditLease: envelope.edit or envelope.correct; MEMBER or scoped SENDER/delegate
- listFieldPresets: fieldPreset.read; MEMBER or scoped SENDER/delegate
- createFieldPreset: fieldPreset.manage; MEMBER or scoped SENDER/delegate
- suggestAnchorFields: envelope.edit; MEMBER or scoped SENDER/delegate
- acceptFieldSuggestions: envelope.edit; MEMBER or scoped SENDER/delegate
- replaceDraftFieldRules: envelope.edit; MEMBER or scoped SENDER/delegate
- createFieldMarkupProposal: envelope.edit; MEMBER or scoped SENDER/delegate
- reviewFieldMarkupProposal: envelope.edit; MEMBER or scoped SENDER/delegate
- enqueueFieldPlacementSuggestions: draft.edit OR template.edit + ai.analyze; Active MEMBER/SENDER granted explicit operation; ORG_ADMIN not implicit content read
- readIntelAnalysis: ai.analyze or ai.ask + doc.read; Active MEMBER/SENDER granted explicit operation; ORG_ADMIN not implicit content read
- recordCandidateReview: ai.metadata.review and source ACL / relevant draft review; Authorized human reviewer, never AI worker or recipient by default
- dismissIntelProposal: proposal.read + own proposal or explicit reviewer scope; Active MEMBER/SENDER granted explicit operation; ORG_ADMIN not implicit content read

## Layout regions / components

- Dedicated editor header 64: Back, draft title, saved revision, step 3/4, Preview/Next
- left 240: item/page chooser, RecipientSelector, FieldPalette, thumbnails, Add field
- center PDF canvas scrollable, PDFPageNavigator, current doc + page count/zoom/rotate controls
- right 320: current field properties, assigned role, page x/y/w/h/rotation, required/read-only, error list; P2 AI suggestions/rules panel separate
- P2 collaboration lease status

## ASCII wireframe

```text

[Back] [Draft title · rev]  3/4 [Saved] [Preview] [Next]
[Item ▼][Recipient ▼] | [PDF page on Canvas] | [Properties]
[Signature][Text]     | [Selected field box]  | [Recipient]
[Thumbnails]          | [Zoom][Page][Rotate]  | [Required][x y w h]
                      |                       | [Issues]

```

## Data inventory

- {"field": "envelopeId/title/status/draftRevision/stateVersion/snapshotId/expiresAt/items/recipients/updatedAt", "origin": "getEnvelope; chỉ projection DTO được phép"}
- {"field": "version/pages/canDownload", "origin": "getDocumentVersion; chỉ projection DTO được phép"}
- {"field": "url/expiresAt/sourceSha256/servedSha256/watermarked", "origin": "issueDocumentViewHandle; chỉ projection DTO được phép"}
- {"field": "draftRevision/fields", "origin": "listDraftFields; chỉ projection DTO được phép"}
- {"field": "draftRevision/fields/validated", "origin": "saveDraftFields; chỉ projection DTO được phép"}
- {"field": "draftRevision/previewSha256/viewerUrl/expiresAt/missingRequiredFieldIds/issues", "origin": "previewDraftFields; chỉ projection DTO được phép"}
- {"field": "ready/preparedSnapshotId/manifestSha256/preparedForDraftRevision/itemPreviews/issues", "origin": "preflightEnvelope; chỉ projection DTO được phép"}
- {"field": "leaseId/fenceNo/expiresAt", "origin": "acquireEnvelopeEditLease; chỉ projection DTO được phép"}
- {"field": "leaseId/released", "origin": "releaseEnvelopeEditLease; chỉ projection DTO được phép"}
- {"field": "items/nextCursor", "origin": "listFieldPresets; chỉ projection DTO được phép"}
- {"field": "presetId/versionNo/state", "origin": "createFieldPreset; chỉ projection DTO được phép"}
- {"field": "suggestionJobId/state/basedOnArtifactSha256/suggestions", "origin": "suggestAnchorFields; chỉ projection DTO được phép"}
- {"field": "draftRevision/fields", "origin": "acceptFieldSuggestions; chỉ projection DTO được phép"}
- {"field": "draftRevision/ruleIds/issues", "origin": "replaceDraftFieldRules; chỉ projection DTO được phép"}
- {"field": "proposalId/state", "origin": "createFieldMarkupProposal; chỉ projection DTO được phép"}
- {"field": "proposalId/state/newDocumentVersionId/draftRevision", "origin": "reviewFieldMarkupProposal; chỉ projection DTO được phép"}
- {"field": "jobId/state/scopeId/errorCode/retryable", "origin": "enqueueFieldPlacementSuggestions; chỉ projection DTO được phép"}
- {"field": "analysisId/mode/state/scopeIds/claims/fields/modelVersion/proposals", "origin": "readIntelAnalysis; chỉ projection DTO được phép"}
- {"field": "reviewDecisionId/candidateId/decisionNo/decision/provenanceKind", "origin": "recordCandidateReview; chỉ projection DTO được phép"}
- {"field": "proposalId/state", "origin": "dismissIntelProposal; chỉ projection DTO được phép"}
- {"field": "screen state, focus, pending action, validation, filters; không thay domain state", "origin": "UI transient"}

## Browser API mapping — current S01 only
No mounted contract for this roadmap screen. Define minimal API at relevant slice; previous D04 candidates in historical snapshot.

## Interactions

- Load DRAFT exact item documentVersionId + server parser pages widthPt/heightPt/rotation and authorized view handle; verify source hash; use CropBox canonical coordinates. listDraftFields revision must match draft context
- Choose item and eligible recipient assigned to it; palette only role/phase-supported (P0 SIGNATURE/TEXT; DATE/CHECKBOX conditional after core). Drag or Add then keyboard numeric position/size; select move resize delete local buffer, Undo/Redo only unsaved buffer
- Save with expectedDraftRevision and complete fields list; fields fieldId null on new, itemId/recipientId/config each; response saved revision and validated; stale preserve local edits separately until reload/manual apply
- Overlay transform: percent x,y origin normalized top-left CropBox in canonical server rotation mapping, width,height fractions; inverse viewport transform for input, use exact widthPt/heightPt and rotation (0/90/180/270). Zoom, CSS/device pixels and user view rotation only change projection; never persist viewport pixels or mutate canonical geometry; item/page switching resets selection.
- Preview only server previewDraftFields expected revision/itemId/recipientId, show preview hash, expiresAt/issues and missingRequiredFieldIds; discard when edits/version switch. Preflight S18 must verify manifest; S17 Next only saved draft and issues resolved
- P1 field presets, prefill/read-only and additional typed fields; P2 suggest anchors/AI field placement exact version+revision, display ghosts with provenance/uncertainty; user accepts separate domain command then validator; conditional rules/markup and attachments routed own phase; lease acquisition/release only when enabled

## Form validation and state guards

- Required itemId and assigned recipientId; signature only signers. P0 SIGNATURE/TEXT; optional DATE/CHECKBOX if P0 release approved, other types P1/2. Page range from exact version, field pageNo >=1; geometry x/y in [0,1], w/h >0, x+w ≤1/y+h ≤1; rotation enum 0/90/180/270; use canonical parser transform BR07-01, detect forbidden overlap, field type required flags and label constraints
- Required+readOnly unsafe unless valid policy/prefill, validate min/maxLength, format and options only applicable typed fields; invalid ghost not persisted
- Supplemental no signable field; recipient ACL exact item, role, scope; expectedDraftRevision mismatch never overwrite
- On viewport invalid/missing page dimensions or page indexing discrepancy, disable placement; no guessing
- No code, raw Canvas/API signature action; preview not consent

## States

- **loading:** Skeleton exact version/pages/fields; separate preview jobs
- **empty:** No fields in eligible item: select recipient then Add; no eligible recipient go S16
- **error:** Page metadata mismatch/render fail/out-of-bounds/overlap/stale revision; field+summary focus
- **success:** Server validated, saved revision visible; ready for S18
- **disabled:** No recipient assigned/item not signable, stale lease, pending save, mobile read-only
- **conditional:** P0 signature/text, P1 advanced fields/presets, P2 AI ghosts/rules/collab/attachments; sent/frozen read-only

## Responsive behavior

Desktop >=1024 three panes, tablet left/right drawers and canvas maximized; phone read-only preview and message use larger screen to author; zoom 50–200% proposed UX; keyboard coordinate entry independent drag.

## Accessibility

Keyboard choose item/recipient/field Add; numeric page/x/y/w/h with units; arrows nudge and delete confirmation; focus outline selected field; errors associated to field and toolbar; labels on colored recipient chips; accessible text view.

## Security surface

- Save only DRAFT exact source revision, active lease if applicable; server revalidates all fields and ownership; inert PDF viewer (no active actions); view handle short-lived and no log
- AI ghost read-only until human explicit accept through normal draft validation, no signer inference, no signing authority; no keys/private sign endpoint
- Preview hash non-authorizing, sign only recipient consent + gateway in S22–28.

## Review amendments / unresolved decisions

- UI-REV-01 APPLIED: D03 getDocumentVersion.pages.pageNo minimum corrected to 1; viewer internal zero-based index translates once. CropBox/rotation round-trip and upper bounds remain NOT_RUN.

## Acceptance criteria (proposed, NOT_RUN)

- UIAC-S17-01: Drag at two zoom levels yields same normalized geometry within defined rounding; rotate viewer then move maps correct canonical position; wrong page dimensions or out-of-range blocked — NOT_RUN

- UIAC-S17-02: Two recipients A/B on same item: selecting A exposes only A editable fields and B marked; cross-item field denied — NOT_RUN

- UIAC-S17-03: Stale expectedDraftRevision rejected and local buffer not erased silently — NOT_RUN

- UIAC-S17-04: Preview scoped to exact current revision and invalidated on edit; required fields missing focus issue — NOT_RUN

- UIAC-S17-05: P0 disabled advanced types; AI suggestions cannot create fields until explicit acceptance and server validation. — NOT_RUN

## Source basis (static, observation, proposed)

- Tài liệu chính thức DocuSign eSignature: https://www.docusign.com/products/electronic-signature/features (khảo sát tính năng, không xác nhận UI live). D01 static pins (không test): Documenso UXS01 https://github.com/documenso/documenso/blob/1af80278910157ec04783552cfeafd2ce017fbad/apps/remix/app/components/general/app-nav-desktop.tsx#L30-L108 (nav/team), UXS04 https://github.com/documenso/documenso/blob/1af80278910157ec04783552cfeafd2ce017fbad/apps/remix/app/components/general/document/document-page-view-recipients.tsx#L48-L231 (recipient status); multi-PDF official docs https://github.com/documenso/documenso/blob/main/apps/docs/content/docs/developers/api/documents.mdx. D01 static UXS05 https://github.com/docusealco/docuseal/blob/9147d81883d646429e0f069a3d31e0cda8a376c5/app/javascript/template_builder/builder.vue#L30-L145 (drawer, files, selected submitter, fields), UXS06 https://github.com/docusealco/docuseal/blob/9147d81883d646429e0f069a3d31e0cda8a376c5/app/javascript/template_builder/field_settings.vue#L1-L200 (typed field properties); không chứng minh server validation hoặc runtime. D01 ghi nhận screenshot editor/PDF và AI side panel; không trực tiếp thấy screenshot trong lượt D04.
- D03 screens/S17_field-editor/spec.md và registry API/feature; wireframe đề xuất TrustSign, chưa triển khai/test.

## OPEN / scope notes

- UI-REV-01 APPLIED: wire pageNo now 1-based; verify adapter at runtime. Verify parser CropBox origin/rotation, round-trip transforms at 90/180/270 and mixed page sizes; D03 notes not validated. F10-05 recipient attachment UI S23, not editor upload; P2 config only. F07-09/10 dedicated advanced policy screens; no direct internal signing. F21-06 generation routes separate. S18 Review owns exact preflight/send; do not dispatch from editor.
- F05-09 → issueDocumentViewHandle
- F06-10 → acquireEnvelopeEditLease, releaseEnvelopeEditLease
- F07-01 → getDocumentVersion, issueDocumentViewHandle, listDraftFields, saveDraftFields, previewDraftFields
- F07-02 → listDraftFields, saveDraftFields
- F07-03 → listDraftFields, saveDraftFields
- F07-04 → listDraftFields, saveDraftFields, previewDraftFields, preflightEnvelope
- F07-05 → saveDraftFields, listFieldPresets, createFieldPreset
- F07-06 → saveDraftFields, listFieldPresets, createFieldPreset, replaceDraftFieldRules
- F07-07 → suggestAnchorFields, acceptFieldSuggestions
- F07-08 → suggestAnchorFields, acceptFieldSuggestions
- F07-09 → replaceDraftFieldRules
- F07-10 → createFieldMarkupProposal, reviewFieldMarkupProposal
- F10-05 OPEN: chưa có browser operation phù hợp vai trò màn hình; read/navigate hoặc chờ đặc tả.
- F10-08 OPEN: chưa có browser operation phù hợp vai trò màn hình; read/navigate hoặc chờ đặc tả.
- F15-06 → enqueueFieldPlacementSuggestions, readIntelAnalysis, recordCandidateReview, dismissIntelProposal
- F21-06 OPEN: chưa có browser operation phù hợp vai trò màn hình; read/navigate hoặc chờ đặc tả.

No claim actual UI rendered or tested, no Stitch call. D04 design tokens [canonical JSON](../../system/design-tokens.json).
