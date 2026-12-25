# S21 — Template editor

> D05: UI pattern retained; only active S01 operation IDs in current OpenAPI are contract candidates. Future regions/endpoints are roadmap illustrations, not frozen implementation.

**Status:** D04 PROPOSED, NOT_RENDERED, not READY_FOR_IMPLEMENTATION. **Route:** /w/:workspaceId/templates/:templateId/versions/:templateVersionId/edit. Frontend only, not API route.

**Actor:** Template author/curator

**Purpose:** Thiết kế version template bằng role placeholders, fields, tài liệu; publish riêng.

**Phase:** - P0
- P1
- P2

**Related features:** [F07-02](../../features/F07-02_dat-va-gan-truong-ky-nhap-lieu/technical-spec.md), [F07-05](../../features/F07-05_thu-vien-truong-esign-va-nhap-lieu-mo-rong/technical-spec.md), [F07-06](../../features/F07-06_truong-prefill-read-only-custom-field-library/technical-spec.md), [F07-07](../../features/F07-07_vi-tri-anchor-tu-dong-theo-van-ban/technical-spec.md), [F07-09](../../features/F07-09_conditional-calculated-linked-field-rules/technical-spec.md), [F08-02](../../features/F08-02_thiet-ke-mau-role-slots-va-xuat-ban-phien-ban/technical-spec.md), [F08-03](../../features/F08-03_dung-mau-tao-envelope-moi/technical-spec.md), [F08-06](../../features/F08-06_xuat-ban-mau-dung-chung-co-quan-ly-version-va-constraints/technical-spec.md), [F15-06](../../features/F15-06_ai-de-xuat-field-loai-agreement-cho-editor-va-template-builder/technical-spec.md)

**Related workflows:** [WF-06](../../flows/WF-06_tao-envelope-nhieu-tai-lieu-m06.md), [WF-07](../../flows/WF-07_recipient-field-m06-m07.md), [WF-09](../../flows/WF-09_ky-mot-nguoi-m09m12.md), [WF-24](../../flows/WF-24_template-m08-m07.md), [WF-30](../../flows/WF-30_compose-template.md), [WF-33](../../flows/WF-33_advanced-route.md), [WF-50](../../flows/WF-50_ai-extraction-field-suggestions-playbook-review.md)

## Permissions and access boundary

Authorized author/curator for exact workspace template draft and expected version. Validate role slots and field coordinates server-side; published versions read-only. New draft on edit. Template IDs distinct from envelope assignment IDs. AI suggestions not write authority.

## Layout regions / components

- Editor full screen
- Topbar version + save/publish
- Left Role selector+FieldPalette
- PDFViewer center
- Right FieldPropertiesPanel/validation

## ASCII wireframe

```text

[Back] Template vDraft  [Save] [Publish]
[Roles/fields] 
 [PDF canvas] 
 [Properties]
[Required field list] [Preview] [Issues]

```

## Data inventory (logical, not DTO)

Template draft version, source item/page geometry, normalized field definitions, role slots, draft/published state and validation errors. No real recipient token, signed values or key references.

## Browser API mapping — current S01 only
No mounted contract for this roadmap screen. Define minimal API at relevant slice; previous D04 candidates in historical snapshot.

## Interactions

- Select placeholder role, page
-  drag or keyboard position field with units/rotation from contract
- Save expected draft version
- Preview role mapping
- Publish confirmation locks new version
- AI candidates only suggested/read
-  individual human review not field-write
- Advanced rules only if actual template configuration supports

## Form validation and state guards

- Field inside page bounds
-  role maps exactly
-  actual template version required
-  no direct envelope field API in editor

## States

- **loading:** Load template PDF skeleton
- **empty:** No item/role add in supported draft configuration
- **error:** Conflict returns reload/diff not overwrite
- **success:** Published immutable version displayed
- **disabled:** Published read-only; no publish until valid
- **conditional:** P2 suggestions/rules unsupported until exact template contract

## Responsive behavior

Desktop authoring; tablet columns collapsible, mobile read-only

## Accessibility

Keyboard add/move fields with labeled coordinate controls; zoom preserves field coordinates

## Security surface

- No send/sign in editor
-  template and envelope versions separate
-  AI nonmutating

## Review amendments / unresolved decisions

No screen-specific review override; shared D03 review/gates apply.

## Acceptance criteria (proposed, NOT_RUN)

- UIAC-S21-01: Publish invalid role field fails — NOT_RUN

- UIAC-S21-02:  editing published creates new draft — NOT_RUN

- UIAC-S21-03:  preview never commits signing — NOT_RUN

## Source basis (static, observation, proposed)

- DOC: D01 product/research-sources.md DM-04 pinned Documenso EnvelopeEditor three-step preview
- DOC: https://www.docusign.com/products/electronic-signature/features static product inventory
- PROPOSED: screens/S21_template-editor/spec.md + D03 operation registry, no live test
- DOC: D01 DS-04 https://github.com/docusealco/docuseal/blob/9147d81883d646429e0f069a3d31e0cda8a376c5/app/javascript/template_builder/builder.vue#L95-L143 — role selected + field drawer.

## OPEN / scope notes

- Envelope-only saveDraftFields/replaceDraftFieldRules not called as template endpoints; P2 anchors/conditional rules and suggestions need verified template-specific data binding.
- OPEN UI scope/contract: F07-07 — Vị trí anchor tự động theo văn bản; backend-only, related screen or later-phase read-only until exact UI contract approved.
- OPEN UI scope/contract: F07-09 — Conditional, calculated, linked field rules; backend-only, related screen or later-phase read-only until exact UI contract approved.

No claim actual UI rendered or tested, no Stitch call. D04 design tokens [canonical JSON](../../system/design-tokens.json).
