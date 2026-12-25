# S36 — Contacts

> D05: UI pattern retained; only active S01 operation IDs in current OpenAPI are contract candidates. Future regions/endpoints are roadmap illustrations, not frozen implementation.

**Status:** D04 PROPOSED, NOT_RENDERED, not READY_FOR_IMPLEMENTATION. **Route:** /w/:workspaceId/contacts. Frontend only, not API route.

**Actor:** Member/sender scoped contact owner or shared access

**Purpose:** Tạo/sửa nhóm người liên hệ và import CSV để chọn recipient; không tự gửi.

**Phase:** - **P1:** ["F02-04"]

**Related features:** [F02-04](../../features/F02-04_so-dia-chi-va-nhom-lien-he/technical-spec.md)

**Related workflows:** [WF-07](../../flows/WF-07_recipient-field-m06-m07.md), [WF-23](../../flows/WF-23_tai-khoan-phien-m01-m02.md)

## Permissions and access boundary

- listContacts: contact.read; Workspace member
- createContact: contact.write; Member
- updateContact: contact.write; Member
- archiveContact: contact.write; Member
- validateContactImport: contact.write; Member
- commitContactImport: contact.write; Member
- createContactGroup: contact.write; Member
- updateContactGroup: contact.write; Member
- listContactGroups: contact.read; Member

## Layout regions / components

- AppShell Contacts tabs Personal/Shared/Groups
- SearchBar and table name/email/scope/status
- Modal create/edit/archive; group picker
- Import preview drawer CSV rows, errors, manifest summary and confirm

## ASCII wireframe

```text

[Danh bạ] [Personal] [Shared] [Groups]
[Search] [+ Contact] [Import CSV]
[Name | Email | Scope | Actions]
[CSV Preview → Confirm]

```

## Data inventory

- {"field": "items/nextCursor", "origin": "listContacts; chỉ projection DTO được phép"}
- {"field": "contactId/displayName/email/visibility/revision", "origin": "createContact; chỉ projection DTO được phép"}
- {"field": "contactId/displayName/email/visibility/revision", "origin": "updateContact; chỉ projection DTO được phép"}
- {"field": "status", "origin": "archiveContact; chỉ projection DTO được phép"}
- {"field": "previewDigest/validCount/invalidRows", "origin": "validateContactImport; chỉ projection DTO được phép"}
- {"field": "createdCount/skippedCount", "origin": "commitContactImport; chỉ projection DTO được phép"}
- {"field": "groupId/revision", "origin": "createContactGroup; chỉ projection DTO được phép"}
- {"field": "groupId/revision", "origin": "updateContactGroup; chỉ projection DTO được phép"}
- {"field": "items/nextCursor", "origin": "listContactGroups; chỉ projection DTO được phép"}
- {"field": "screen state, focus, pending action, validation, filters; không thay domain state", "origin": "UI transient"}

## Browser API mapping — current S01 only
No mounted contract for this roadmap screen. Define minimal API at relevant slice; previous D04 candidates in historical snapshot.

## Interactions

- Fetch list and groups exact actor/workspace; pick recipient returns suggestion only to S16
- Edit/create allowed scope; archive confirm no envelope change
- Import CSV safe artifact preview with invalid rows; explicit clean plan confirm known digest; reload
- Group membership changes require all contacts visible

## Form validation and state guards

- email syntax and duplicate policy; shared scope restricted; CSV cap and validated file optional only if upload contract exists
- No auto send after import

## States

- **loading:** Skeleton list/import preview
- **empty:** No contacts/group
- **error:** Invalid or duplicate rows, stale preview/ACL
- **success:** Contact/group updated or accepted clean import
- **disabled:** Confirm when invalid/pending/permission missing
- **conditional:** P1 all; no public contact search

## Responsive behavior

Cards on phone, import table scroll; explicit upload alternative.

## Accessibility

Search label, error cells announced, focus invalid import summary; keyboard list/group selection.

## Security surface

- Contact identity suggestion not verified legal identity; scope limited; CSV formula escaping on export if added; no PII in logs.

## Review amendments / unresolved decisions

No screen-specific review override; shared D03 review/gates apply.

## Acceptance criteria (proposed, NOT_RUN)

- UIAC-S36-01: Unauthorized shared create denied — NOT_RUN

- UIAC-S36-02: Import invalid row not committed as valid; stale preview needs revalidate — NOT_RUN

- UIAC-S36-03: Choosing contact never sends request. — NOT_RUN

## Source basis (static, observation, proposed)

- Tài liệu chính thức DocuSign eSignature: https://www.docusign.com/products/electronic-signature/features (khảo sát tính năng, không xác nhận UI live).
- D03 screens/S36_contacts/spec.md và registry API/feature; wireframe đề xuất TrustSign, chưa triển khai/test.

## OPEN / scope notes

- OPEN: import expects authorized CSV artifact; upload flow for CSV must be pinned, PDF-only document upload not reused casually.
- F02-04 → listContacts, createContact, updateContact, archiveContact, validateContactImport, commitContactImport, createContactGroup, updateContactGroup, listContactGroups

No claim actual UI rendered or tested, no Stitch call. D04 design tokens [canonical JSON](../../system/design-tokens.json).
