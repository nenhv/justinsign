# S16 — Draft step recipients

> D05: UI pattern retained; only active S01 operation IDs in current OpenAPI are contract candidates. Future regions/endpoints are roadmap illustrations, not frozen implementation.

**Status:** D04 PROPOSED, NOT_RENDERED, not READY_FOR_IMPLEMENTATION. **Route:** /w/:workspaceId/envelopes/:envelopeId/edit/recipients. Frontend only, not API route.

**Actor:** Sender with DRAFT edit

**Purpose:** Xác định chính xác ai nhận tài liệu nào, vai trò và thứ tự nghiệp vụ; chưa gửi invite.

**Phase:** - **P0:** ["F06-02", "F09-01"]
- **P1:** ["F02-04", "F06-03", "F06-09", "F09-05"]
- **P2:** ["F09-07", "F10-09", "F21-04"]

**Related features:** [F02-04](../../features/F02-04_so-dia-chi-va-nhom-lien-he/technical-spec.md), [F06-02](../../features/F06-02_nguoi-nhan-vai-tro-tai-lieu-va-signing-order/technical-spec.md), [F06-03](../../features/F06-03_cau-hinh-yeu-cau-ky-va-luu-nhap/technical-spec.md), [F06-09](../../features/F06-09_tai-lieu-bo-sung-per-document-visibility-va-acknowledgement/technical-spec.md), [F09-01](../../features/F09-01_dieu-phoi-thu-tu-va-song-song/technical-spec.md), [F09-05](../../features/F09-05_vai-tro-recipient-mo-rong-cc-can-xem-dien-dieu-phoi/technical-spec.md), [F09-07](../../features/F09-07_nhom-nguoi-ky-any-one-of-group/technical-spec.md), [F10-09](../../features/F10-09_access-code-bo-sung-theo-risk-policy/technical-spec.md), [F21-04](../../features/F21-04_map-du-lieu-form-sang-envelope-template-draft-va-handoff-signi/technical-spec.md)

**Related workflows:** [WF-06](../../flows/WF-06_tao-envelope-nhieu-tai-lieu-m06.md), [WF-07](../../flows/WF-07_recipient-field-m06-m07.md), [WF-08](../../flows/WF-08_phe-duyet-m09-m10.md), [WF-09](../../flows/WF-09_ky-mot-nguoi-m09m12.md), [WF-10](../../flows/WF-10_ky-nhieu-nguoi-tuan-tu-m09m12.md), [WF-11](../../flows/WF-11_ky-song-song-ve-nghiep-vu-m09-m12.md), [WF-12](../../flows/WF-12_nguoi-nhan-ben-ngoai-m10-m11.md), [WF-23](../../flows/WF-23_tai-khoan-phien-m01-m02.md), [WF-33](../../flows/WF-33_advanced-route.md), [WF-55](../../flows/WF-55_form-design-instance.md), [WF-56](../../flows/WF-56_docgen-envelope-draft.md)

## Permissions and access boundary

- getEnvelope: envelope.read; MEMBER or scoped SENDER/delegate
- replaceDraftRecipients: envelope.edit; MEMBER or scoped SENDER/delegate
- patchEnvelopeDraftSettings: envelope.edit; MEMBER or scoped SENDER/delegate
- listContacts: contact.read; Workspace member
- listContactGroups: contact.read; Member
- createContact: contact.write; Member
- configureRecipientAccessCode: envelope.recipient.access_code.manage; SENDER
- createWorkspaceSigningGroup: envelope.signing_group.manage; ORG_ADMIN
- publishSigningGroupVersion: envelope.signing_group.manage; ORG_ADMIN

## Layout regions / components

- Wizard Stepper 2/4
- Recipient cards/table email, name, role, item assignment chips, routingOrder, required
- P1 Multi-doc parallel/sequential group ruler, contacts picker, view/CC
- P2 signing group/access code settings where contract supports
- Settings email subject/message + Save/Next

## ASCII wireframe

```text

[1 Files] > [2 Recipients] > [3 Fields] > [4 Review]
[+ Add recipient] [Contacts P1]
[Order 1] [Name, email] [SIGNER ▼] [Assigned items]
[Order 2] [Approver P1] [Role ▼] [Items]
[Message] [Back] [Save] [Next]

```

## Data inventory

- {"field": "envelopeId/title/status/draftRevision/stateVersion/snapshotId/expiresAt/items/recipients/updatedAt", "origin": "getEnvelope; chỉ projection DTO được phép"}
- {"field": "envelopeId/title/status/draftRevision/stateVersion/snapshotId/expiresAt/items/recipients/updatedAt", "origin": "replaceDraftRecipients; chỉ projection DTO được phép"}
- {"field": "envelopeId/title/status/draftRevision/stateVersion/snapshotId/expiresAt/items/recipients/updatedAt", "origin": "patchEnvelopeDraftSettings; chỉ projection DTO được phép"}
- {"field": "items/nextCursor", "origin": "listContacts; chỉ projection DTO được phép"}
- {"field": "items/nextCursor", "origin": "listContactGroups; chỉ projection DTO được phép"}
- {"field": "contactId/displayName/email/visibility/revision", "origin": "createContact; chỉ projection DTO được phép"}
- {"field": "gateId/generation/status/expiresAt", "origin": "configureRecipientAccessCode; chỉ projection DTO được phép"}
- {"field": "groupId/groupVersionId/revisionNo", "origin": "createWorkspaceSigningGroup; chỉ projection DTO được phép"}
- {"field": "groupId/groupVersionId/revisionNo", "origin": "publishSigningGroupVersion; chỉ projection DTO được phép"}
- {"field": "screen state, focus, pending action, validation, filters; không thay domain state", "origin": "UI transient"}

## Browser API mapping — current S01 only
No mounted contract for this roadmap screen. Define minimal API at relevant slice; previous D04 candidates in historical snapshot.

## Interactions

- Load exact draft and items. Add recipient row with recipientId null, email/name, supported role, order, isRequired, itemIds
- P0 SIGNER, one item; same-order model later for parallel; P1 scope multi-doc and advanced roles as approved
- Clicking assigned item shows title/version and assignment access warning; change role/email/removal triggers revalidation of dependent fields and explicit discardInvalidFields only after informed consent
- Save expectedDraftRevision full recipient list; server response canonical IDs/revision, update locally before S17; patch title/subject/message/expiresAt with latest revision
- Contacts only suggestion no identity proof; P2 group/access-code config only exact draft/group contract and possible dedicated screens

## Form validation and state guards

- Normalize backend email, local valid syntax, role enum SIGNER/APPROVER/VIEWER/CC; at least one allowed signer for required signable item; itemIds present from same envelope; no viewer signature
- routingOrder integer >=1; same-order implies parallel eligibility not same PDF byte signing; no arbitrary role enum
- P0 roles per F06-02 scope; reject contradictory recipient field assignments and stale revision
- Do not treat email match as identity verification or legal signer.

## States

- **loading:** Load draft and contacts separately
- **empty:** No recipients; add one
- **error:** Duplicate/invalid email, role/item incompatibility, stale draftRevision, invalid dependent fields
- **success:** Saved IDs and revision; ready next
- **disabled:** Next invalid or saving; sent read-only
- **conditional:** P0 required signer; P1 contacts, multi-doc/ordering features; P2 groups/access code conditional

## Responsive behavior

Card per recipient on mobile, accessible order Move up/down; multi-doc chips with wrap and summary.

## Accessibility

Role labels text and plain meanings, not icon/color only; controls per row accessible names; keyboard item picker; dialog focus.

## Security surface

- Never send invite before S18 explicit dispatch; workspace ACL+draft permission; no contact enumeration; no group membership leaks; no signer auth proof generated here.

## Review amendments / unresolved decisions

No screen-specific review override; shared D03 review/gates apply.

## Acceptance criteria (proposed, NOT_RUN)

- UIAC-S16-01: Changing role from SIGNER to viewer with assigned signature cannot silently remove field — NOT_RUN

- UIAC-S16-02: Each recipient itemIds exact; CC/viewer does not sign — NOT_RUN

- UIAC-S16-03: Stale draftRevision blocked; response routes S17 only when success — NOT_RUN

- UIAC-S16-04: UI marks same routingOrder parallel only when feature enabled. — NOT_RUN

## Source basis (static, observation, proposed)

- Tài liệu chính thức DocuSign eSignature: https://www.docusign.com/products/electronic-signature/features (khảo sát tính năng, không xác nhận UI live). D01 static pins (không test): Documenso UXS01 https://github.com/documenso/documenso/blob/1af80278910157ec04783552cfeafd2ce017fbad/apps/remix/app/components/general/app-nav-desktop.tsx#L30-L108 (nav/team), UXS04 https://github.com/documenso/documenso/blob/1af80278910157ec04783552cfeafd2ce017fbad/apps/remix/app/components/general/document/document-page-view-recipients.tsx#L48-L231 (recipient status); multi-PDF official docs https://github.com/documenso/documenso/blob/main/apps/docs/content/docs/developers/api/documents.mdx.
- D03 screens/S16_draft-step-recipients/spec.md và registry API/feature; wireframe đề xuất TrustSign, chưa triển khai/test.

## OPEN / scope notes

- OPEN: role naming draft VIEWER vs recipient NEEDS_VIEW and P0 APPROVER capability need final D03 mapping; F10-09 group slot claiming only recipient flow, no sender action. Form import goes through dedicated mapping before draft; no duplicate send.
- F02-04 → listContacts, listContactGroups, createContact
- F06-02 → replaceDraftRecipients
- F06-03 → patchEnvelopeDraftSettings
- F06-09 → replaceDraftRecipients
- F09-01 OPEN: chưa có browser operation phù hợp vai trò màn hình; read/navigate hoặc chờ đặc tả.
- F09-05 OPEN: chưa có browser operation phù hợp vai trò màn hình; read/navigate hoặc chờ đặc tả.
- F09-07 → createWorkspaceSigningGroup, publishSigningGroupVersion
- F10-09 → configureRecipientAccessCode
- F21-04 OPEN: chưa có browser operation phù hợp vai trò màn hình; read/navigate hoặc chờ đặc tả.

No claim actual UI rendered or tested, no Stitch call. D04 design tokens [canonical JSON](../../system/design-tokens.json).
