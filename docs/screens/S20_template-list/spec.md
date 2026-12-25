# S20 — Template list

> D05: UI pattern retained; only active S01 operation IDs in current OpenAPI are contract candidates. Future regions/endpoints are roadmap illustrations, not frozen implementation.

**Status:** D04 PROPOSED, NOT_RENDERED, not READY_FOR_IMPLEMENTATION. **Route:** /w/:workspaceId/templates. Frontend only, not API route.

**Actor:** Template curator/sender

**Purpose:** Tìm và dùng template version đã publish, quản lý lifecycle và grants.

**Phase:** - P1
- P2

**Related features:** [F08-01](../../features/F08-01_tao-mau-danh-sach-va-quan-ly-metadata/technical-spec.md), [F08-03](../../features/F08-03_dung-mau-tao-envelope-moi/technical-spec.md), [F08-04](../../features/F08-04_archive-phuc-hoi-va-pham-vi-su-dung-mau/technical-spec.md), [F08-05](../../features/F08-05_ghep-nhieu-template-va-tai-lieu-thanh-nhap/technical-spec.md), [F08-06](../../features/F08-06_xuat-ban-mau-dung-chung-co-quan-ly-version-va-constraints/technical-spec.md)

**Related workflows:** [WF-06](../../flows/WF-06_tao-envelope-nhieu-tai-lieu-m06.md), [WF-24](../../flows/WF-24_template-m08-m07.md), [WF-30](../../flows/WF-30_compose-template.md)

## Permissions and access boundary

Only authorized workspace template curator or sender. Live membership+template grant for preview/use; create/edit/publish/archive requires exact scoped capability. Denied search/count/list/preview must not reveal title. Instantiation creates independent draft; never SEND or sign.

## Layout regions / components

- AppShell
- List DataTable search + status
- Create drawer
- Template versions panel
- Sharing dialog

## ASCII wireframe

```text

[Templates] [Create]
[Search] [Published/Draft/Archived]
Title    version   lifecycle    actions
NDA      v3         published   [Use] [Edit]
[Version details / grants]

```

## Data inventory (logical, not DTO)

Template title and version, publish/archive state, role placeholders and item count, available actions from server. Search/filter only authorized entries. Do not infer permissions from row visibility.

## Browser API mapping — current S01 only
No mounted contract for this roadmap screen. Define minimal API at relevant slice; previous D04 candidates in historical snapshot.

## Interactions

- Open version → preview metadata → use exact published version creates envelope draft, never sends
- Edit opens S21 new draft version
- Grant dialog identifies target and permission explicitly
- Archive confirmation explains impact
- Composition conflicts require resolving role/item mapping and recheck

## Form validation and state guards

- Published versions immutable
-  grant/role checks server
-  no implicit merge conflict
-  no direct signing

## States

- **loading:** Loading list
- **empty:** No templates; create/import via approved contract
- **error:** Grant/stale version error
- **success:** Draft created, opens builder
- **disabled:** Use unavailable if archived/revoked
- **conditional:** P2 composition drawer

## Responsive behavior

Cards mobile, version/grant drawers

## Accessibility

Keyboard selectable table; clear disabled reason; no color-only badges

## Security surface

- No template PDF from outside grants
-  no cross-tenant search
-  instantiate does not send

## Review amendments / unresolved decisions

No screen-specific review override; shared D03 review/gates apply.

## Acceptance criteria (proposed, NOT_RUN)

- UIAC-S20-01: Archived version use denied by server — NOT_RUN

- UIAC-S20-02:  same template version instantiates explicit draft — NOT_RUN

- UIAC-S20-03:  denied grant no template title leak — NOT_RUN

## Source basis (static, observation, proposed)

- DOC: D01 product/research-sources.md DM-04 pinned Documenso EnvelopeEditor three-step preview
- DOC: https://www.docusign.com/products/electronic-signature/features static product inventory
- PROPOSED: screens/S20_template-list/spec.md + D03 operation registry, no live test

## OPEN / scope notes

- P2 composition conflict contract validate before use; no unsupported import/export.

No claim actual UI rendered or tested, no Stitch call. D04 design tokens [canonical JSON](../../system/design-tokens.json).
