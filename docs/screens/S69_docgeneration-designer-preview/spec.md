# S69 — DocGeneration designer/preview

> D05: UI pattern retained; only active S01 operation IDs in current OpenAPI are contract candidates. Future regions/endpoints are roadmap illustrations, not frozen implementation.

**Status:** D04 PROPOSED, NOT_RENDERED, not READY_FOR_IMPLEMENTATION. **Route:** /w/:workspaceId/document-generation. Frontend only, not API route.

**Actor:** Scoped template curator / authorized generation requester

**Purpose:** Configure a versioned document-generation template and review generated draft version before any envelope action.

**Phase:** - P2

**Related features:** [F21-05](../../features/F21-05_dynamic-document-generation-template-typed-placeholders-va-tab/technical-spec.md), [F21-06](../../features/F21-06_docgen-render-jobs-preview-to-immutable-version/technical-spec.md)

**Related workflows:** [WF-56](../../flows/WF-56_docgen-envelope-draft.md)

## Permissions and access boundary

- generation.read | generation operator
- generation.run | sender/generation operator
- generation.template.author | generation author
- generation.template.publish | generation publisher

## Layout regions / components

AppShell > template editor data mapping, field preview, generated document/job panel.

## ASCII wireframe

```text

+ Document generation                       [New template]
| Template version | Variable mapping | Preview          |
| Draft v2         | name  -> field    | Sample document  |
| Published v1     | date  -> field    | Read-only        |
| Job status       | generated draft version / errors    |
+ [Publish] [Generate draft] [Open draft if available]     

```

## Data inventory

- {"field/DTO": "id, draftVersionId, state", "origin": "createDocgenTemplate documented output; query state derived client-side only"}
- {"field/DTO": "id, state, stateVersion", "origin": "createDocgenTemplateVersion documented output; query state derived client-side only"}
- {"field/DTO": "id, state, stateVersion", "origin": "publishDocgenTemplateVersion documented output; query state derived client-side only"}
- {"field/DTO": "generationJobId, state", "origin": "startGenerationJob documented output; query state derived client-side only"}
- {"field/DTO": "id, state, documentVersionId, outputSha256, errorCode", "origin": "getGenerationJob documented output; query state derived client-side only"}

## Browser API mapping — current S01 only
No mounted contract for this roadmap screen. Define minimal API at relevant slice; previous D04 candidates in historical snapshot.

## Interactions

- Create explicit template and version, choose only supported mapping variables, preview draft configuration.
- Publish pinned version. Start generation with authorized input; poll getGenerationJob.
- Open generated draft version only via existing document-authorized viewer/navigation if returned ID and scope permit; no automatic send/sign.

## Form validation and state guards

- Version bound; validate mapped data required/typed; safe rendering no arbitrary script or remote URL.
- Job result status and version id authoritative; failed job not downloadable as successful artifact.

## States

- **loading:** Version creation/job progress shown.
- **empty:** No generated draft; start from published permitted template.
- **error:** Mapping invalid or failed generation; show relevant safe error; do not render unsafe raw template contents.
- **success:** Completed status and generated draft ID/link where permitted.
- **disabled:** Generate on unpublished/forbidden version disabled; no signed output claim.
- **conditional:** P2 only.

## Responsive behavior

Desktop designer with preview pane, tablet split toggle, mobile read-only generated content.

## Accessibility

Keyboard mapped-field controls, semantic headings, readable generated preview and progress status.

## Security surface

Input and template ACL, sanitized render, no signing keys, no auto-generation-to-send, output only draft.

## Review amendments / unresolved decisions

No screen-specific review override; shared D03 review/gates apply.

## Acceptance criteria (proposed, NOT_RUN)

- UIAC-S69-01: Generation with wrong/denied template rejected. — NOT_RUN

- UIAC-S69-02: Completed job exposes draft artifact only if actual returned ID and viewer permission. — NOT_RUN

- UIAC-S69-03: No sign or send controls in generation action. — NOT_RUN

## Source basis (static, observation, proposed)

- DocuSign official eSignature feature overview — https://www.docusign.com/products/electronic-signature/features (static product capability, not exact UI)
- DocuSign IAM static official product page — https://www.docusign.com/intelligent-agreement-management
- DocuSign developer center, static — https://developers.docusign.com/
- D01 prior pinned KMAEdu screen specification (static, not re-tested): https://github.com/tgiap04/kmaedu/blob/4132ccb9266582526f23dfe48679f6f101e0c497/docs/screens/SCR008_LoginPage/spec.md ; methodology for per-screen contract only.
- D01–D03 static registry and screen spec, no live vendor UI or acceptance test; all layout proposals are independent TrustSign design.
- D01 UXS05/06 static DocuSeal builder and field properties; pattern only: https://github.com/docusealco/docuseal/blob/9147d81883d646429e0f069a3d31e0cda8a376c5/app/javascript/template_builder/builder.vue#L30-L145 ; https://github.com/docusealco/docuseal/blob/9147d81883d646429e0f069a3d31e0cda8a376c5/app/javascript/template_builder/field_settings.vue#L1-L200
- DOC 24 Dec 2026 official Web Forms product excerpt: guided mobile forms, conditional logic and publication of versions. https://www.docusign.com/products/web-forms

## OPEN / scope notes

- No separate list/read template preview or arbitrary file renderer endpoint implied; gate full library until API specified.

No claim actual UI rendered or tested, no Stitch call. D04 design tokens [canonical JSON](../../system/design-tokens.json).
