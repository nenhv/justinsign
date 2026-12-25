# S67 — Web Form builder/library

> D05: UI pattern retained; only active S01 operation IDs in current OpenAPI are contract candidates. Future regions/endpoints are roadmap illustrations, not frozen implementation.

**Status:** D04 PROPOSED, NOT_RENDERED, not READY_FOR_IMPLEMENTATION. **Route:** /w/:workspaceId/forms/builder. Frontend only, not API route.

**Actor:** Member/Sender with form definition and instance administration grants

**Purpose:** Create typed, versioned web forms, preview human-approved schema and publish before granting instance access.

**Phase:** - P2

**Related features:** [F21-01](../../features/F21-01_web-forms-builder-schema-nhieu-trang-va-dieu-kien-hien-thi/technical-spec.md), [F21-02](../../features/F21-02_tao-form-tu-template-native-pdf-va-ai-schema-proposal/technical-spec.md), [F21-03](../../features/F21-03_form-instances-link-email-prefill-va-standalone-submissions/technical-spec.md)

**Related workflows:** [WF-55](../../flows/WF-55_form-design-instance.md)

## Permissions and access boundary

- form.author | form author
- form.instance.create | form operator
- form.instance.manage | authorized owner
- form.publish | form publisher
- form.submission.read | authorized form reviewer / sender

## Layout regions / components

AppShell > form builder with stepper, fields palette, preview, version/publish and access management tab.

## ASCII wireframe

```text

+ Web Forms / Builder                      [New draft]
| Version | Field list           | Preview form       |
| Draft   | Label / Type / Req   | Name [_______]     |
|         | [Add field]          | Choice [ v ]       |
|         | Schema proposal      | Errors preview     |
+ [Review schema] [Publish] [Create scoped instance]     

```

## Data inventory

- {"field/DTO": "id, draftVersionId, state", "origin": "createFormDefinition documented output; query state derived client-side only"}
- {"field/DTO": "proposalId, state", "origin": "proposeFormSchema documented output; query state derived client-side only"}
- {"field/DTO": "id, revision, state", "origin": "createFormDefinitionVersion documented output; query state derived client-side only"}
- {"field/DTO": "id, state", "origin": "publishFormDefinitionVersion documented output; query state derived client-side only"}
- {"field/DTO": "instanceId, state, expiresAt, accessUrl", "origin": "createFormInstance documented output; query state derived client-side only"}
- {"field/DTO": "id, schemaVersionId, submissionDigest, values, submittedAt", "origin": "getFormSubmission documented output; query state derived client-side only"}
- {"field/DTO": "id, state, stateVersion", "origin": "revokeFormInstance documented output; query state derived client-side only"}

## Browser API mapping — current S01 only
No mounted contract for this roadmap screen. Define minimal API at relevant slice; previous D04 candidates in historical snapshot.

## Interactions

- Create definition; optional AI schema proposal reviewed by user before constructing explicit typed version.
- Preview required fields and safe supported controls; publish version; create scoped instance only with authorized published version.
- Manage own granted instance/submission scope; revoke scoped access explicitly.

## Form validation and state guards

- Only schema-defined supported types; unique keys/required markers, no raw HTML/scripts or hidden executable fields.
- AI proposal not automatically published; version pinning; token shown only if actual contract supplies it and handled as sensitive.

## States

- **loading:** Builder skeleton or proposal pending.
- **empty:** No draft yet; create definition; no invented library results.
- **error:** Invalid schema or stale version; show field errors; proposal failure does not block manual creation.
- **success:** Published version receipt and instance creation status.
- **disabled:** Instance creation blocked for unpublished schema or no grant; P2 off disabled.
- **conditional:** P2 only; external filling in S68.

## Responsive behavior

Desktop field editor and preview; tablet drawer; phone preview only.

## Accessibility

Labels and validation associated; keyboard add/reorder if supported, no drag-only action.

## Security surface

Schema publication and access scope explicit; avoid token exposure, no autonomous AI publish; no external client callback in browser.

## Review amendments / unresolved decisions

No screen-specific review override; shared D03 review/gates apply.

## Acceptance criteria (proposed, NOT_RUN)

- UIAC-S67-01: AI proposal remains preview until explicit version/publish. — NOT_RUN

- UIAC-S67-02: Invalid or unpublished schema cannot generate instance. — NOT_RUN

- UIAC-S67-03: Creator cannot see submissions without proper grant. — NOT_RUN

## Source basis (static, observation, proposed)

- DocuSign IAM static official product page — https://www.docusign.com/intelligent-agreement-management
- DocuSign official eSignature feature overview — https://www.docusign.com/products/electronic-signature/features (static product capability, not exact UI)
- DocuSign developer center, static — https://developers.docusign.com/
- D01 prior pinned KMAEdu screen specification (static, not re-tested): https://github.com/tgiap04/kmaedu/blob/4132ccb9266582526f23dfe48679f6f101e0c497/docs/screens/SCR008_LoginPage/spec.md ; methodology for per-screen contract only.
- D01–D03 static registry and screen spec, no live vendor UI or acceptance test; all layout proposals are independent TrustSign design.
- D01 UXS05/06 static DocuSeal builder and field properties; pattern only: https://github.com/docusealco/docuseal/blob/9147d81883d646429e0f069a3d31e0cda8a376c5/app/javascript/template_builder/builder.vue#L30-L145 ; https://github.com/docusealco/docuseal/blob/9147d81883d646429e0f069a3d31e0cda8a376c5/app/javascript/template_builder/field_settings.vue#L1-L200
- DOC 24 Dec 2026 official Web Forms product excerpt: guided mobile forms, conditional logic and publication of versions. https://www.docusign.com/products/web-forms

## OPEN / scope notes

- Dedicated list form library/version read not confirmed; show local/known definition only and mark library inventory OPEN.

No claim actual UI rendered or tested, no Stitch call. D04 design tokens [canonical JSON](../../system/design-tokens.json).
