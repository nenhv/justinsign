# S41 — Template composition

> D05: UI pattern retained; only active S01 operation IDs in current OpenAPI are contract candidates. Future regions/endpoints are roadmap illustrations, not frozen implementation.

**Status:** D04 PROPOSED, NOT_RENDERED, not READY_FOR_IMPLEMENTATION. **Route:** /w/:workspaceId/templates/compositions. Frontend only, not API route.

**Actor:** Template user / scoped Sender; template grant management only as explicit administrator

**Purpose:** Compose pinned published templates into an envelope draft with conflict preview, not auto-send.

**Phase:** - P1
- P2

**Related features:** [F08-05](../../features/F08-05_ghep-nhieu-template-va-tai-lieu-thanh-nhap/technical-spec.md), [F08-06](../../features/F08-06_xuat-ban-mau-dung-chung-co-quan-ly-version-va-constraints/technical-spec.md)

**Related workflows:** [WF-24](../../flows/WF-24_template-m08-m07.md), [WF-30](../../flows/WF-30_compose-template.md)

## Permissions and access boundary

- template.read | MEMBER or scoped SENDER/delegate
- template.read/use | MEMBER or scoped SENDER/delegate
- template.share | MEMBER or scoped SENDER/delegate
- template.use + envelope.create | MEMBER or scoped SENDER/delegate

## Layout regions / components

AppShell > Breadcrumb > Stepper > source list, composition order, role mapping; preview manifest panel.

## ASCII wireframe

```text

+ Templates / Compose | Step 1 Sources > 2 Review > 3 Confirm
| Source template versions | Ordered selection          |
| Search [____] Published  | 1 NDA v3 / prefix NDA      |
| [+] Service agreement v2 | 2 Service v2 / prefix SVC  |
|                           | Documents + roles          |
|                           | Conflicts / manifest hash  |
+ [Back] [Validate] [Confirm draft]                        

```

## Data inventory

- {"field/DTO": "items, nextCursor", "origin": "listTemplates documented output; query state derived client-side only"}
- {"field/DTO": "items, nextCursor", "origin": "listTemplateVersions documented output; query state derived client-side only"}
- {"field/DTO": "compositionId, manifestSha256, issues, roles", "origin": "composeTemplates documented output; query state derived client-side only"}
- {"field/DTO": "envelopeId, title, status, draftRevision, stateVersion, snapshotId, expiresAt, items, recipients, updatedAt", "origin": "confirmTemplateComposition documented output; query state derived client-side only"}
- {"field/DTO": "items, nextCursor", "origin": "listTemplateGrants documented output; query state derived client-side only"}
- {"field/DTO": "grantId, granteeUserId, revokedAt", "origin": "grantTemplateAccess documented output; query state derived client-side only"}
- {"field/DTO": "grantId, revokedAt", "origin": "revokeTemplateAccess documented output; query state derived client-side only"}

## Browser API mapping — current S01 only
No mounted contract for this roadmap screen. Define minimal API at relevant slice; previous D04 candidates in historical snapshot.

## Interactions

- Choose only granted published version; show pinned version and order; use explicit role namespace.
- Validate via composeTemplates; show returned issues and role slots, block confirmation on unresolved collisions.
- Confirm exact proposal digest using confirmTemplateComposition, navigate to existing envelope draft editor; no automatic send.
- Grant manager mode: show current grants and grant/revoke only allowed capability; refresh list and clear stale selection.

## Form validation and state guards

- Published source and positive use grant, distinct ordering and explicit rolePrefix; manifest digest must match selected version.
- Server revalidates composition, source grants and all document ACL; changing input invalidates preview.

## States

- **loading:** Skeleton source list; validate button busy with retained draft selection.
- **empty:** No eligible published templates; offer existing template-library link only.
- **error:** Conflict banner lists merge issues; forbidden/not found generic resource unavailable.
- **success:** Composition validated with roles and digest; confirmed envelope draft link.
- **disabled:** Confirm disabled on stale manifest, unresolved issues, lost permission, or P2 off.
- **conditional:** Grant tab P1 when authorized; composition P2 only.

## Responsive behavior

Desktop two columns; tablet stacked source and review; mobile read-only manifest and role list, no reorder authoring.

## Accessibility

Keyboard buttons move source order; explicit list labels, digest text selectable, focus on conflicts.

## Security surface

Tenant, template and every source document ACL server-side; never reveal private template titles through validation; no raw secrets; confirm does not send.

## Review amendments / unresolved decisions

No screen-specific review override; shared D03 review/gates apply.

## Acceptance criteria (proposed, NOT_RUN)

- UIAC-S41-01: Given two published versions with available grants, validation renders actual returned role slots and composition digest. — NOT_RUN

- UIAC-S41-02: Changing source invalidates confirmation until revalidated. — NOT_RUN

- UIAC-S41-03: Given inaccessible source, no title/role disclosure or confirm; only generic failure. — NOT_RUN

- UIAC-S41-04: Confirm returns draft only; no sending control. — NOT_RUN

## Source basis (static, observation, proposed)

- DocuSign official eSignature feature overview — https://www.docusign.com/products/electronic-signature/features (static product capability, not exact UI)
- DocuSign developer center, static — https://developers.docusign.com/
- D01 prior pinned KMAEdu screen specification (static, not re-tested): https://github.com/tgiap04/kmaedu/blob/4132ccb9266582526f23dfe48679f6f101e0c497/docs/screens/SCR008_LoginPage/spec.md ; methodology for per-screen contract only.
- D01–D03 static registry and screen spec, no live vendor UI or acceptance test; all layout proposals are independent TrustSign design.
- D01 UXS05/06 static DocuSeal builder and field properties; pattern only: https://github.com/docusealco/docuseal/blob/9147d81883d646429e0f069a3d31e0cda8a376c5/app/javascript/template_builder/builder.vue#L30-L145 ; https://github.com/docusealco/docuseal/blob/9147d81883d646429e0f069a3d31e0cda8a376c5/app/javascript/template_builder/field_settings.vue#L1-L200

## OPEN / scope notes

- P2 requires validated merge; old P1 grant management stays independently gated.

No claim actual UI rendered or tested, no Stitch call. D04 design tokens [canonical JSON](../../system/design-tokens.json).
