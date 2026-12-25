# S64 — Request inbox/queue

> D05: UI pattern retained; only active S01 operation IDs in current OpenAPI are contract candidates. Future regions/endpoints are roadmap illustrations, not frozen implementation.

**Status:** D04 PROPOSED, NOT_RENDERED, not READY_FOR_IMPLEMENTATION. **Route:** /w/:workspaceId/agreement-requests. Frontend only, not API route.

**Actor:** Requester; assigned request manager/participant; explicit approver

**Purpose:** Provide request intake and scoped queue of agreement requests and revision approval actions.

**Phase:** - P2

**Related features:** [F22-01](../../features/F22-01_agreement-desk-request-intake-task-board-va-assignment/technical-spec.md), [F22-04](../../features/F22-04_human-approvals-finalization-handoff-to-signing-lifecycle/technical-spec.md)

**Related workflows:** [WF-57](../../flows/WF-57_agreement-desk.md)

## Permissions and access boundary

- envelope.create | sender
- request.approval.assign | request owner
- request.approve | assigned human approver
- request.assign | request owner
- request.create | member requester
- request.finalize | request owner
- request.read | requester / assigned review team
- request.read | scoped participant
- request.state.manage | requester / owner / reviewer policy

## Layout regions / components

AppShell > inbox filter toolbar, DataTable, request creation drawer and status chips.

## ASCII wireframe

```text

+ Agreement requests                          [New request]
| Search [___] Status [___] Assigned to [___]              |
| Request | Status | Assignee | Revision | Updated       |
| R-01    | Open   | You      | v2       | ...           |
| R-02    | Review | Team     | v1       | ...           |
+ Selected request drawer / open negotiation detail        

```

## Data inventory

- {"field/DTO": "id, state, stateVersion", "origin": "createAgreementRequest documented output; query state derived client-side only"}
- {"field/DTO": "items, nextCursor", "origin": "listAgreementRequests documented output; query state derived client-side only"}
- {"field/DTO": "id, state, stateVersion, currentRevisionId, attachments, participants", "origin": "getAgreementRequest documented output; query state derived client-side only"}
- {"field/DTO": "id, state, stateVersion", "origin": "applyAgreementRequestCommand documented output; query state derived client-side only"}
- {"field/DTO": "participantId, role", "origin": "assignAgreementRequestParticipant documented output; query state derived client-side only"}
- {"field/DTO": "id, revokedAt", "origin": "revokeAgreementRequestParticipant documented output; query state derived client-side only"}
- {"field/DTO": "taskIds, state", "origin": "requestRevisionApproval documented output; query state derived client-side only"}
- {"field/DTO": "approvalId, taskState, requestState", "origin": "decideRevisionApproval documented output; query state derived client-side only"}
- {"field/DTO": "id, state, stateVersion", "origin": "finalizeAgreementRequest documented output; query state derived client-side only"}
- {"field/DTO": "envelopeId, state", "origin": "createEnvelopeDraftFromRequest documented output; query state derived client-side only"}

## Browser API mapping — current S01 only
No mounted contract for this roadmap screen. Define minimal API at relevant slice; previous D04 candidates in historical snapshot.

## Interactions

- Create request with scoped inputs; refresh queue after server acknowledgment.
- List/get scoped requests; filter only response fields supported by current contract, use explicit open detail.
- Apply allowed command or assign/revoke participant with permission; approval decisions only by assigned approver on exact revision.
- Finalize via explicit action; create envelope draft from finalized request only per backend guards; transition to builder, not send.

## Form validation and state guards

- No status jump client-side; required assigned participant and revision match; no unrestricted assignee search or exposure.
- Conflicting edit/approval invalidates action; request author does not automatically gain approval or signing permission.

## States

- **loading:** List skeleton; busy action disables duplicate submission.
- **empty:** No requests visible; create request if allowed, no distinction between nonexistent and denied.
- **error:** Forbidden/not found generic; stale queue refresh.
- **success:** New request receipt or transitioned status, draft link if generated.
- **disabled:** Approve only applicable assigned role and revision; finalize blocked when pending approvals.
- **conditional:** P2 queue; all commands individually permission gated.

## Responsive behavior

Desktop DataTable; mobile cards/filter drawer and explicit open detail.

## Accessibility

Sort/filter controls labeled; status visually and textually distinct; modal focus restored.

## Security surface

Request-level ACL, assignment and revision approval guards; no implicit document visibility or signing; server-driven transition.

## Review amendments / unresolved decisions

No screen-specific review override; shared D03 review/gates apply.

## Acceptance criteria (proposed, NOT_RUN)

- UIAC-S64-01: Requester sees only requests within scope. — NOT_RUN

- UIAC-S64-02: Approver action binds exact revision; stale approval rejected and latest status shown. — NOT_RUN

- UIAC-S64-03: Finalize/envelope creation never sends or signs document. — NOT_RUN

## Source basis (static, observation, proposed)

- DocuSign IAM static official product page — https://www.docusign.com/intelligent-agreement-management
- DocuSign CLM official static product description — https://www.docusign.com/products/clm
- DocuSign Workflow Builder static product description — https://www.docusign.com/products/platform/workflow-builder
- D01 prior pinned KMAEdu screen specification (static, not re-tested): https://github.com/tgiap04/kmaedu/blob/4132ccb9266582526f23dfe48679f6f101e0c497/docs/screens/SCR008_LoginPage/spec.md ; methodology for per-screen contract only.
- D01–D03 static registry and screen spec, no live vendor UI or acceptance test; all layout proposals are independent TrustSign design.
- DOC 24 Dec 2026 official Agreement Desk product excerpt: centralized intake, redline collaboration, version history and approvals (not TrustSign-equivalent semantics). https://www.docusign.com/products/agreement-desk

## OPEN / scope notes

- Queue quick action can omit complex revision workflow and link S65; same operations/guards apply.

No claim actual UI rendered or tested, no Stitch call. D04 design tokens [canonical JSON](../../system/design-tokens.json).
