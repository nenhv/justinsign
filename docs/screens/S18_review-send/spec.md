# S18 — Review & send

> D05: UI pattern retained; only active S01 operation IDs in current OpenAPI are contract candidates. Future regions/endpoints are roadmap illustrations, not frozen implementation.

**Status:** D04 PROPOSED, NOT_RENDERED, not READY_FOR_IMPLEMENTATION. **Route:** /w/:workspaceId/envelopes/:envelopeId/review. Frontend only, not API route.

**Actor:** Sender / delegated sender (workspace ACL)

**Purpose:** Rà soát đúng snapshot và xác nhận gửi, không phải ký số.

**Phase:** - P0
- P1
- P2
- P3

**Related features:** [F03-08](../../features/F03-08_branding-workspace-va-ho-so-gui-ky/technical-spec.md), [F05-09](../../features/F05-09_watermark-ban-nhap-va-xem-kiem-soat/technical-spec.md), [F06-03](../../features/F06-03_cau-hinh-yeu-cau-ky-va-luu-nhap/technical-spec.md), [F06-04](../../features/F06-04_preflight-khoa-snapshot-va-gui-yeu-cau/technical-spec.md), [F06-07](../../features/F06-07_metadata-nghiep-vu-cau-hinh-tren-envelope/technical-spec.md), [F06-08](../../features/F06-08_correct-reissue-ho-so-dang-gui-theo-revision-an-toan/technical-spec.md), [F06-09](../../features/F06-09_tai-lieu-bo-sung-per-document-visibility-va-acknowledgement/technical-spec.md), [F07-04](../../features/F07-04_luu-nhap-va-preview-truoc-gui/technical-spec.md), [F18-01](../../features/F18-01_email-su-kien-ky-hoan-tat/technical-spec.md), [F18-05](../../features/F18-05_delivery-nhieu-kenh-sms-whatsapp-va-fallback-email/technical-spec.md), [F21-04](../../features/F21-04_map-du-lieu-form-sang-envelope-template-draft-va-handoff-signi/technical-spec.md), [F22-04](../../features/F22-04_human-approvals-finalization-handoff-to-signing-lifecycle/technical-spec.md)

**Related workflows:** [WF-06](../../flows/WF-06_tao-envelope-nhieu-tai-lieu-m06.md), [WF-07](../../flows/WF-07_recipient-field-m06-m07.md), [WF-09](../../flows/WF-09_ky-mot-nguoi-m09m12.md), [WF-16](../../flows/WF-16_hoan-tat-envelope-m09-m12-m14-m18.md), [WF-26](../../flows/WF-26_notification-nhac-m18.md), [WF-32](../../flows/WF-32_correct-reissue-reassign.md), [WF-34](../../flows/WF-34_manage-delegate-permission.md), [WF-35](../../flows/WF-35_report-export-archive-retention.md), [WF-36](../../flows/WF-36_external-adapter.md), [WF-55](../../flows/WF-55_form-design-instance.md), [WF-56](../../flows/WF-56_docgen-envelope-draft.md), [WF-57](../../flows/WF-57_agreement-desk.md)

## Permissions and access boundary

- {"operation": "getEnvelope", "capability": "envelope.read", "scope": "Active member in workspace + envelope ownership/delegated capability, scope each item/recipient/version; state/revision guard on backend; recipient sessions denied admin endpoints. after SEND resolve current immutable snapshot; display recipient status from canonical workflow projection, not independent source; no private sign job"}
- {"operation": "patchEnvelopeDraftSettings", "capability": "envelope.edit", "scope": "Active member in workspace + envelope ownership/delegated capability, scope each item/recipient/version; state/revision guard on backend; recipient sessions denied admin endpoints. DRAFT + expected revision; enforce expiry policy; P0 minimum expiry/subject defaults; email advanced P1; no hidden data in email"}
- {"operation": "listDraftFields", "capability": "envelope.edit", "scope": "Active member in workspace + envelope ownership/delegated capability, scope each item/recipient/version; state/revision guard on backend; recipient sessions denied admin endpoints. DRAFT and scoped field item/recipient ids; shape bound exact item version and pages."}
- {"operation": "previewDraftFields", "capability": "envelope.edit", "scope": "Active member in workspace + envelope ownership/delegated capability, scope each item/recipient/version; state/revision guard on backend; recipient sessions denied admin endpoints. DRAFT, exact revision; selected item and hypothetical recipient scope; server-render no actual signature, transient derived artifact handle only"}
- {"operation": "preflightEnvelope", "capability": "envelope.send", "scope": "Active member in workspace + envelope ownership/delegated capability, scope each item/recipient/version; state/revision guard on backend; recipient sessions denied admin endpoints. DRAFT, expected revision, recheck all item SEND grants/version/hash, signer/role/order/required field/geometry/expiry, prepared immutable normalized PDF artifacts verified readback and complete canonical manifest. Viewer preview non-authorizing."}
- {"operation": "sendEnvelope", "capability": "envelope.send", "scope": "Active member in workspace + envelope ownership/delegated capability, scope each item/recipient/version; state/revision guard on backend; recipient sessions denied admin endpoints. DRAFT, expected rev+preparedSnapshotId+exact hash; server revalidate artifact digest/source ACL/route/expiry; explicit confirmation. No crypto signature or grant reuse. M09 initializes route assignments first due step M10 invitation via durable outbox; envelope_epoch remains scoped."}
- {"operation": "writeEnvelopeMetadata", "capability": "envelope.metadata.edit", "scope": "Active member in workspace + envelope ownership/delegated capability, scope each item/recipient/version; state/revision guard on backend; recipient sessions denied admin endpoints. published same-tenant schema, expected metadataRevision, validate allowed types/keys; signed intent metadata not editable after send"}
- {"operation": "getWorkspaceBrand", "capability": "workspace.brand.read", "scope": "Session required; allow active member with branding read capability OR verified external recipient account with explicit assigned envelope snapshot referencing same brandVersionId; reject other versions, no org membership implied."}
- {"operation": "getEnvelopeNotificationDelivery", "capability": "notification.read", "scope": "Server derives workspace and active membership or explicit resource grant; check current actor capability, resource ACL, expected version/state; deny otherwise. Query only matching envelope event+recipient and view permission."}

## Layout regions / components

- Topbar Stepper 4/4 + Breadcrumb
- Summary items, recipient order, expiry, field issues
- PDFViewer + recipient preview
- Panel email subject/message + Confirm modal

## ASCII wireframe

```text

[TrustSign] 1 Docs > 2 Fields > 3 Review
[Items and versions] [Preview selected recipient]
[Recipient order, required fields, expiry]
[Email subject/message] [Preflight status]
[Back] [Run checks] [Confirm & send]

```

## Data inventory

- {"field": "envelopeId/title/status/draftRevision/stateVersion/snapshotId/expiresAt/items/recipients/updatedAt", "origin": "getEnvelope"}
- {"field": "envelopeId/title/status/draftRevision/stateVersion/snapshotId/expiresAt/items/recipients/updatedAt", "origin": "patchEnvelopeDraftSettings"}
- {"field": "draftRevision/fields", "origin": "listDraftFields"}
- {"field": "draftRevision/previewSha256/viewerUrl/expiresAt/missingRequiredFieldIds/issues", "origin": "previewDraftFields"}
- {"field": "ready/preparedSnapshotId/manifestSha256/preparedForDraftRevision/itemPreviews/issues", "origin": "preflightEnvelope"}
- {"field": "envelopeId/snapshotId/manifestSha256/status/stateVersion/notificationState", "origin": "sendEnvelope"}
- {"field": "envelopeId/metadataRevision/schemaId", "origin": "writeEnvelopeMetadata"}
- {"field": "brandVersionId/version/primaryColor/displayLabel/logoArtifactId", "origin": "getWorkspaceBrand"}
- {"field": "items/nextCursor", "origin": "getEnvelopeNotificationDelivery"}

## Browser API mapping — current S01 only
No mounted contract for this roadmap screen. Define minimal API at relevant slice; previous D04 candidates in historical snapshot.

## Interactions

- Edit message or expiry increments draft revision and clears prior preflight
- Choose recipient preview shows only simulated assigned fields, not final PDF
- Preflight returns prepared candidate only if server validates
- Confirm modal names recipients and version then sends with exact candidate hash
- Success navigates S19 and shows queued notice distinct from delivered

## Form validation and state guards

- Required role/order and current SEND ACL all items
- Expected draft revision and prepared hash required
- No send if validation issues or candidate stale

## States

- **loading:** Skeleton, no active send
- **empty:** No recipients or docs: return builder
- **error:** Show field-specific issue and return editor; conflict refresh and re-preflight
- **success:** SENT/IN_PROGRESS + notification QUEUED
- **disabled:** Send disabled until valid current candidate + explicit confirmation
- **conditional:** P1 metadata/brand P2 source workflow badges only when permitted

## Responsive behavior

Desktop split summary/preview; mobile single-column summary and preview drawer, confirm sticky

## Accessibility

Navigate stepper keyboard; errors link affected field; focus modal title and restore trigger

## Security surface

- No crypto sign
-  preview nonauthorizing
-  idempotency retry cannot create duplicate envelope
-  no provider receipt assumed delivered

## Review amendments / unresolved decisions

No screen-specific review override; shared D03 review/gates apply.

## Acceptance criteria (proposed, NOT_RUN)

- UIAC-S18-01: Changing email subject invalidates candidate — NOT_RUN

- UIAC-S18-02:  send same key once gives same result — NOT_RUN

- UIAC-S18-03:  expired item ACL denies send — NOT_RUN

- UIAC-S18-04:  notification queue distinct from completion — NOT_RUN

## Source basis (static, observation, proposed)

- DOC: D01 product/research-sources.md DM-04 pinned Documenso EnvelopeEditor three-step preview
- DOC: https://www.docusign.com/products/electronic-signature/features static product inventory
- PROPOSED: screens/S18_review-send/spec.md + D03 operation registry, no live test

## OPEN / scope notes

- P2 correction lives S39; form/CLM drafts originate separate flow; provider P3 receipts not direct UI.
- OPEN UI scope/contract: F05-09 — Watermark bản nháp và xem kiểm soát; backend-only, related screen or later-phase read-only until exact UI contract approved.
- OPEN UI scope/contract: F06-08 — Correct/reissue hồ sơ đang gửi theo revision an toàn; backend-only, related screen or later-phase read-only until exact UI contract approved.
- OPEN UI scope/contract: F06-09 — Tài liệu bổ sung, per-document visibility và acknowledgement; backend-only, related screen or later-phase read-only until exact UI contract approved.
- OPEN UI scope/contract: F18-05 — Delivery nhiều kênh SMS/WhatsApp và fallback email; backend-only, related screen or later-phase read-only until exact UI contract approved.
- OPEN UI scope/contract: F21-04 — Map dữ liệu form sang envelope/template draft và handoff signing; backend-only, related screen or later-phase read-only until exact UI contract approved.
- OPEN UI scope/contract: F22-04 — Human approvals, finalization & handoff to signing lifecycle; backend-only, related screen or later-phase read-only until exact UI contract approved.

No claim actual UI rendered or tested, no Stitch call. D04 design tokens [canonical JSON](../../system/design-tokens.json).

## User-provided AdminView reference (visual only, NOT_EXECUTED)
[Exact TSX source and adaptation map](../S10_to-chuc-thanh-vien/admin-reference.md). Vùng Sending Defaults gợi ý bố cục form cho thời hạn/advanced settings đúng feature. Demo numeric bounds không phải approved domain policy; server expiry + policy, expected revision. No global default endpoint added.
