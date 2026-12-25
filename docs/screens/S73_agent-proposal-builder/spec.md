# S73 — Agent proposal builder

> D05: UI pattern retained; only active S01 operation IDs in current OpenAPI are contract candidates. Future regions/endpoints are roadmap illustrations, not frozen implementation.

**Status:** D04 PROPOSED, NOT_RENDERED, not READY_FOR_IMPLEMENTATION. **Route:** /w/:workspaceId/settings/agent-proposals. Frontend only, not API route.

**Actor:** Explicit agent proposal curator and authorized human reviewer

**Purpose:** Define, evaluate, publish bounded agent definitions; generate and review action proposals without autonomous mutation.

**Phase:** - P3

**Related features:** [F20-06](../../features/F20-06_agent-studio-mo-phong-cau-hinh-playbook-multi-step-proposal-hu/technical-spec.md), [F22-06](../../features/F22-06_scoped-agreement-apis-mcp-compatible-read-proposal-adapter/technical-spec.md)

**Related workflows:** [WF-59](../../flows/WF-59_agent-proposal.md), [WF-60](../../flows/WF-60_connector-api-invocation.md)

## Permissions and access boundary

- automation.author | authorized author/reviewer
- automation.author | automation author
- automation.proposal.review | authorized reviewer
- automation.propose | authorized member
- automation.publish | reviewer

## Layout regions / components

AppShell > definition editor, allowlisted proposal types, evaluation report, review queue/detail with citations and human decision.

## ASCII wireframe

```text

+ Agent proposals                           [New definition]
| Definition version | Scope / allowed proposal types       |
| Draft / published  | Evaluation issues / trace           |
| Run request        | Proposal / citation / evidence       |
|                    | [Dismiss] [Human review decision]    |
+ Advisory only; no autonomous tool execution               

```

## Data inventory

- {"field/DTO": "id, draftVersionId, promptDigest", "origin": "createAgentDefinition documented output; query state derived client-side only"}
- {"field/DTO": "id, state", "origin": "evaluateAgentDefinitionVersion documented output; query state derived client-side only"}
- {"field/DTO": "id, state, stateVersion", "origin": "publishAgentDefinitionVersion documented output; query state derived client-side only"}
- {"field/DTO": "id, state", "origin": "requestAgentProposalRun documented output; query state derived client-side only"}
- {"field/DTO": "id, state, domainReviewRef", "origin": "reviewActionProposal documented output; query state derived client-side only"}

## Browser API mapping — current S01 only
No mounted contract for this roadmap screen. Define minimal API at relevant slice; previous D04 candidates in historical snapshot.

## Interactions

- Create bounded definition version with allowed proposal capabilities; evaluate on authorized protected dataset/provided context; display actual result.
- Publish explicitly only valid result and current scope; request proposal run for an authorized target.
- Render proposal and contextual citations as advisory data; authorized human reviews via reviewActionProposal; handoff to existing target feature if a separate action is needed.

## Form validation and state guards

- Allowlisted proposal types/context only; no free tool/script, key access or auto-execution.
- Review bound to exact proposal/version/scope; stale proposal or revoked access requires new evaluation/review.

## States

- **loading:** Evaluation/run pending with no fabricated citations.
- **empty:** No known definition/proposal, explicit create/run only when granted.
- **error:** Blocked prompt injection, stale scope/evaluation or failed job; safe error, no model trace secrets.
- **success:** Published/evaluated receipt or human review recorded; separate resulting business action never inferred.
- **disabled:** P3 off by default; publish/run/review disabled outside role or stale state.
- **conditional:** P3 only; external client proposals may enter through machine service, never browser external client impersonation.

## Responsive behavior

Desktop editor/review panel; tablet drawer; mobile read-only proposal review and explicit accessible decision if supported.

## Accessibility

Proposal and source clearly labeled; keyboard-select review; warning text not just AI accent.

## Security surface

No autonomous mutation, no private keys, no approval/signing impersonation, tenant/ACL/version enforcement, prompt injection and tool allowlist.

## Review amendments / unresolved decisions

- Do not expose arbitrary tool, email, sign/send/ACL write from model. Proposal-only user reviewed through exact authorized business domain screen.

## Acceptance criteria (proposed, NOT_RUN)

- UIAC-S73-01: Agent output remains proposal until human review; no mutation during run. — NOT_RUN

- UIAC-S73-02: Human review receipt is not signing authorization or automatic execution. — NOT_RUN

- UIAC-S73-03: Revoked resource prevents proposal review and hides cached data. — NOT_RUN

## Source basis (static, observation, proposed)

- DocuSign IAM static official product page — https://www.docusign.com/intelligent-agreement-management
- DocuSign Workflow Builder static product description — https://www.docusign.com/products/platform/workflow-builder
- DocuSign developer center, static — https://developers.docusign.com/
- D01 prior pinned KMAEdu screen specification (static, not re-tested): https://github.com/tgiap04/kmaedu/blob/4132ccb9266582526f23dfe48679f6f101e0c497/docs/screens/SCR008_LoginPage/spec.md ; methodology for per-screen contract only.
- D01–D03 static registry and screen spec, no live vendor UI or acceptance test; all layout proposals are independent TrustSign design.
- DOC 24 Dec 2026 official Iris product excerpt: extraction, review and AI governance capabilities; not a screenshot/live test. https://www.docusign.com/products/platform/ai
- DOC 24 Dec 2026 verified official Workflow Builder product excerpt: no-code intake, routing, document generation, management and integration. Vendor agent autonomy is explicitly not copied. https://www.docusign.com/products/platform/workflow-builder

## OPEN / scope notes

- No full list proposal/definition contract confirmed, use known response IDs until clarified. P3 benchmark and provider feasibility untested.

No claim actual UI rendered or tested, no Stitch call. D04 design tokens [canonical JSON](../../system/design-tokens.json).
