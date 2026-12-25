# S68 — Form instance

> D05: UI pattern retained; only active S01 operation IDs in current OpenAPI are contract candidates. Future regions/endpoints are roadmap illustrations, not frozen implementation.

**Status:** D04 PROPOSED, NOT_RENDERED, not READY_FOR_IMPLEMENTATION. **Route:** /forms/:instanceId. Frontend only, not API route.

**Actor:** Invited filler / explicitly public intake with instance-scoped grant; workspace manager via separate app mode

**Purpose:** Complete an instance-bound form; allow separate authorized workspace manager to inspect submission and map to a draft envelope.

**Phase:** - P2

**Related features:** [F21-03](../../features/F21-03_form-instances-link-email-prefill-va-standalone-submissions/technical-spec.md), [F21-04](../../features/F21-04_map-du-lieu-form-sang-envelope-template-draft-va-handoff-signi/technical-spec.md)

**Related workflows:** [WF-55](../../flows/WF-55_form-design-instance.md), [WF-56](../../flows/WF-56_docgen-envelope-draft.md)

## Permissions and access boundary

- envelope.create | sender
- form.fill.scoped | instance filler
- form.fill.scoped | invited filler / explicit public intake
- form.mapping.manage | form/sender operator
- form.submission.read | authorized form reviewer / sender

## Layout regions / components

Public form shell: stepper, field groups, privacy note, sticky submit; manager-only linked workspace view no shared privileged controls.

## ASCII wireframe

```text

+ TrustSign / Form                        Step 1 of N
| Form title / scoped access expiry                 |
| Field label * [________________]                   |
| Choice [v]       Error/help                       |
| [Save progress]            [Submit]               |
+ Submission receipt (no account/signing privileges) |

```

## Data inventory

- {"field/DTO": "instanceId, expiresAt", "origin": "exchangeFormInvite documented output; query state derived client-side only"}
- {"field/DTO": "id, schema, draftRevision, values, state", "origin": "readFormInstance documented output; query state derived client-side only"}
- {"field/DTO": "revision, state", "origin": "saveFormProgress documented output; query state derived client-side only"}
- {"field/DTO": "submissionId, state", "origin": "submitFormInstance documented output; query state derived client-side only"}
- {"field/DTO": "id, schemaVersionId, submissionDigest, values, submittedAt", "origin": "getFormSubmission documented output; query state derived client-side only"}
- {"field/DTO": "id, revision, state", "origin": "createFormEnvelopeMapping documented output; query state derived client-side only"}
- {"field/DTO": "envelopeId, state", "origin": "createEnvelopeDraftFromForm documented output; query state derived client-side only"}

## Browser API mapping — current S01 only
No mounted contract for this roadmap screen. Define minimal API at relevant slice; previous D04 candidates in historical snapshot.

## Interactions

- Redeem opaque invite via exchangeFormInvite with scoped secure cookie, then replace token-bearing entry with clean instance route.
- Read published pinned schema and authorized instance state; save progress where allowed; submit explicitly with validation.
- Submission confirmation indicates receipt only, not signing or identity proof; prevent repeat with server state.
- Manager-only workspace mode reads granted submission; explicitly creates mapping and creates draft via separate permissions, then opens envelope.

## Form validation and state guards

- Required fields, types and lengths per pinned schema; expired/revoked access rejected.
- Never place grant token in durable URL/log/browser storage; no trust of client instance id/fields alone.

## States

- **loading:** Scoped grant exchange/loading; no private form view before success.
- **empty:** No saved progress / form unavailable generic.
- **error:** Expired/revoked token or invalid field errors; no tenant enumeration.
- **success:** Receipt with actual submitted status; manager draft link only in manager mode.
- **disabled:** Submit disabled on invalid/expired/submitted state; manager actions never available to filler.
- **conditional:** P2; separate proposed entry /forms/invite and workspace management route—not role escalation.

## Responsive behavior

Mobile-first single-column controls and sticky submit preserving keyboard visibility; desktop centered width and clear steps.

## Accessibility

Native inputs, required labels, grouped errors and focus first invalid field; touch target ≥44px goal.

## Security surface

Opaque one-use exchange, secure scoped cookie, rate limit, sanitization, private response no signing authority; manager separate ACL.

## Review amendments / unresolved decisions

- API-06 APPLIED: distinct formScopeCookie realm, CSRF bound instance; account cookie does not substitute or grant tenant/signing privileges.

## Acceptance criteria (proposed, NOT_RUN)

- UIAC-S68-01: Invite exchange removes token from persistent route. — NOT_RUN

- UIAC-S68-02: Filler cannot call mapping/draft feature via UI; backend denies if attempted. — NOT_RUN

- UIAC-S68-03: Submitting does not create signed artifact or account; status receipt truthful. — NOT_RUN

## Source basis (static, observation, proposed)

- DocuSign official eSignature feature overview — https://www.docusign.com/products/electronic-signature/features (static product capability, not exact UI)
- DocuSign IAM static official product page — https://www.docusign.com/intelligent-agreement-management
- DocuSign developer center, static — https://developers.docusign.com/
- D01 prior pinned KMAEdu screen specification (static, not re-tested): https://github.com/tgiap04/kmaedu/blob/4132ccb9266582526f23dfe48679f6f101e0c497/docs/screens/SCR008_LoginPage/spec.md ; methodology for per-screen contract only.
- D01–D03 static registry and screen spec, no live vendor UI or acceptance test; all layout proposals are independent TrustSign design.
- D01 UXS07 static DocuSeal required-field step navigation pattern: https://github.com/docusealco/docuseal/blob/9147d81883d646429e0f069a3d31e0cda8a376c5/app/javascript/submission_form/form.vue#L1-L130
- DOC 24 Dec 2026 official Web Forms product excerpt: guided mobile forms, conditional logic and publication of versions. https://www.docusign.com/products/web-forms

## OPEN / scope notes

- Manager mode navigation in existing workspace screens; route /forms/:instanceId always scoped filler only.

No claim actual UI rendered or tested, no Stitch call. D04 design tokens [canonical JSON](../../system/design-tokens.json).
