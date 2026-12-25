# S42 — Field rules

> D05: UI pattern retained; only active S01 operation IDs in current OpenAPI are contract candidates. Future regions/endpoints are roadmap illustrations, not frozen implementation.

**Status:** D04 PROPOSED, NOT_RENDERED, not READY_FOR_IMPLEMENTATION. **Route:** /w/:workspaceId/envelopes/:envelopeId/field-rules. Frontend only, not API route.

**Actor:** Scoped Sender with draft editing permission

**Purpose:** Configure presets, anchor candidates and deterministic field rules on a DRAFT, never signed revisions.

**Phase:** - P1
- P2

**Related features:** [F07-06](../../features/F07-06_truong-prefill-read-only-custom-field-library/technical-spec.md), [F07-07](../../features/F07-07_vi-tri-anchor-tu-dong-theo-van-ban/technical-spec.md), [F07-08](../../features/F07-08_phat-hien-truong-acroform-va-de-xuat-chuyen-doi/technical-spec.md), [F07-09](../../features/F07-09_conditional-calculated-linked-field-rules/technical-spec.md)

**Related workflows:** [WF-07](../../flows/WF-07_recipient-field-m06-m07.md), [WF-09](../../flows/WF-09_ky-mot-nguoi-m09m12.md), [WF-24](../../flows/WF-24_template-m08-m07.md), [WF-29](../../flows/WF-29_import-normalize.md), [WF-33](../../flows/WF-33_advanced-route.md)

## Permissions and access boundary

- envelope.edit | MEMBER or scoped SENDER/delegate
- fieldPreset.manage | MEMBER or scoped SENDER/delegate
- fieldPreset.read | MEMBER or scoped SENDER/delegate

## Layout regions / components

Editor shell > FieldPalette + PDFViewer + FieldPropertiesPanel; rule drawer and candidate list.

## ASCII wireframe

```text

+ Envelope / Rules | Draft                 [Validate] [Save]
| Palette    | PDF preview / anchors   | Field properties |
| Text       | [candidate A] pg1       | recipient + key  |
| Presets    | [signature box]         | visibility rule |
| Linked     | page nav / zoom         | calc/link input |
+ Rule list / issues / accepted suggestions                     

```

## Data inventory

- {"field/DTO": "draftRevision, fields, validated", "origin": "saveDraftFields documented output; query state derived client-side only"}
- {"field/DTO": "presetId, versionNo, state", "origin": "createFieldPreset documented output; query state derived client-side only"}
- {"field/DTO": "items, nextCursor", "origin": "listFieldPresets documented output; query state derived client-side only"}
- {"field/DTO": "suggestionJobId, state, basedOnArtifactSha256, suggestions", "origin": "suggestAnchorFields documented output; query state derived client-side only"}
- {"field/DTO": "draftRevision, fields", "origin": "acceptFieldSuggestions documented output; query state derived client-side only"}
- {"field/DTO": "draftRevision, ruleIds, issues", "origin": "replaceDraftFieldRules documented output; query state derived client-side only"}

## Browser API mapping — current S01 only
No mounted contract for this roadmap screen. Define minimal API at relevant slice; previous D04 candidates in historical snapshot.

## Interactions

- Select existing draft field, update property values or preset; preserve draft version binding.
- Ask suggestAnchorFields; inspect candidates with exact page context; accept selected suggestions explicitly, reject by leaving unselected.
- Inspect typed conditional/calculated/linked rule model, replace rules only on current editable draft.
- Save through appropriate draft operation and reread draft after conflict; no local override.

## Form validation and state guards

- Geometry/field and document version valid; rule dependencies and cycles server checked; no arbitrary expressions.
- Accepted suggestions remain explicit draft changes; reject stale candidate/document binding.

## States

- **loading:** PDF and rules skeleton; busy candidate scan.
- **empty:** No fields or no candidates; empty guidance for existing editor.
- **error:** Rule errors attach to relevant field; stale changes require refresh.
- **success:** Draft saved; accepted candidate displayed at actual returned field position where available.
- **disabled:** Signed/non-editable version or feature disabled; no write controls.
- **conditional:** P1 preset region; P2 anchors/forms/rules only.

## Responsive behavior

Desktop full-screen editor; tablet properties drawer; mobile read-only PDF with field list.

## Accessibility

Provide non-drag field selection, numeric positioning alternative if supported by draft model, keyboard focus and error association.

## Security surface

No AI acceptance without human; draft owner ACL, PDF sanitized preview, no remote tool or executable rule, signed bytes untouched.

## Review amendments / unresolved decisions

No screen-specific review override; shared D03 review/gates apply.

## Acceptance criteria (proposed, NOT_RUN)

- UIAC-S42-01: On suggestion response show candidate state, no field mutation before accept. — NOT_RUN

- UIAC-S42-02: Rule cycle or stale binding error prevents save. — NOT_RUN

- UIAC-S42-03: Signed envelope never enables save even if local UI manipulated. — NOT_RUN

## Source basis (static, observation, proposed)

- DocuSign official eSignature feature overview — https://www.docusign.com/products/electronic-signature/features (static product capability, not exact UI)
- DocuSign developer center, static — https://developers.docusign.com/
- D01 prior pinned KMAEdu screen specification (static, not re-tested): https://github.com/tgiap04/kmaedu/blob/4132ccb9266582526f23dfe48679f6f101e0c497/docs/screens/SCR008_LoginPage/spec.md ; methodology for per-screen contract only.
- D01–D03 static registry and screen spec, no live vendor UI or acceptance test; all layout proposals are independent TrustSign design.
- D01 UXS05/06 static DocuSeal builder and field properties; pattern only: https://github.com/docusealco/docuseal/blob/9147d81883d646429e0f069a3d31e0cda8a376c5/app/javascript/template_builder/builder.vue#L30-L145 ; https://github.com/docusealco/docuseal/blob/9147d81883d646429e0f069a3d31e0cda8a376c5/app/javascript/template_builder/field_settings.vue#L1-L200

## OPEN / scope notes

- F07-08 dedicated AcroForm detection operation absent; show no invented import/detection control; verify parser and UX at D03 gate.

No claim actual UI rendered or tested, no Stitch call. D04 design tokens [canonical JSON](../../system/design-tokens.json).
