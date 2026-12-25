# S65 — Request detail/negotiation

> D05: UI pattern retained; only active S01 operation IDs in current OpenAPI are contract candidates. Future regions/endpoints are roadmap illustrations, not frozen implementation.

**Status:** D04 PROPOSED, NOT_RENDERED, not READY_FOR_IMPLEMENTATION. **Route:** /w/:workspaceId/agreement-requests/:requestId. Frontend only, not API route.

**Actor:** Request owner/assigned negotiator; designated reviewer/approver; scoped AI user

**Purpose:** Review exact negotiation revisions, human comments, approval decisions, AI brief/redline proposals and finalize selected draft.

**Phase:** - P2

**Related features:** [F15-07](../../features/F15-07_ai-review-contract-theo-playbook-phien-ban-hoa/technical-spec.md), [F15-08](../../features/F15-08_goi-y-sua-clause-redline-co-nguon-va-duyet-tung-thay-doi/technical-spec.md), [F16-05](../../features/F16-05_in-context-assistant-cho-request-related-agreements-va-brief/technical-spec.md), [F16-06](../../features/F16-06_action-proposal-va-handoff-cho-human-follow-up/technical-spec.md), [F22-01](../../features/F22-01_agreement-desk-request-intake-task-board-va-assignment/technical-spec.md), [F22-03](../../features/F22-03_negotiation-workspace-comment-redline-va-revision-comparison/technical-spec.md), [F22-04](../../features/F22-04_human-approvals-finalization-handoff-to-signing-lifecycle/technical-spec.md)

**Related workflows:** [WF-50](../../flows/WF-50_ai-extraction-field-suggestions-playbook-review.md), [WF-51](../../flows/WF-51_scoped-request-portfolio-assistant-action-handoff.md), [WF-57](../../flows/WF-57_agreement-desk.md), [WF-59](../../flows/WF-59_agent-proposal.md)

## Permissions and access boundary

- ai.analyze or ai.ask + doc.read | Active MEMBER/SENDER granted explicit operation; ORG_ADMIN not implicit content read
- ai.ask + read underlying source resources | Active MEMBER/SENDER granted explicit operation; ORG_ADMIN not implicit content read
- ai.metadata.review and source ACL / relevant draft review | Authorized human reviewer, never AI worker or recipient by default
- envelope.create | sender
- proposal.read + own proposal or explicit reviewer scope | Active MEMBER/SENDER granted explicit operation; ORG_ADMIN not implicit content read
- request.approval.assign | request owner
- request.approve | assigned human approver
- request.assign | request owner
- request.comment | assigned reviewer
- request.comment.resolve | authorized reviewer/editor
- request.draft.edit | assigned editor
- request.draft.read | assigned reader
- request.finalize | request owner
- request.read + ai.ask + agreement.read on each | Active MEMBER/SENDER granted explicit operation; ORG_ADMIN not implicit content read
- request.read + doc.read + ai.analyze + review.report.create | Active MEMBER/SENDER granted explicit operation; ORG_ADMIN not implicit content read
- request.read + doc.read + ai.propose | Active MEMBER/SENDER granted explicit operation; ORG_ADMIN not implicit content read
- request.read | scoped participant
- request.state.manage | requester / owner / reviewer policy

## Layout regions / components

Editor/Workspace hybrid > revision selector, PDF or authorized draft viewer, comments, AI side panel, approval timeline.

## ASCII wireframe

```text

+ Agreement request / R-id [status]      [Request review]
| Revision v3 | Document preview       | Comments/AI    |
| v2 history  | Selected clause/source | Comment anchor |
|             | unchanged source      | Suggestion     |
| Approvals   | approval version v3    | [Dismiss]      |
+ [New revision] [Finalize] [Create envelope draft]        

```

## Data inventory

- {"field/DTO": "id, state, stateVersion, currentRevisionId, attachments, participants", "origin": "getAgreementRequest documented output; query state derived client-side only"}
- {"field/DTO": "id, state, stateVersion", "origin": "applyAgreementRequestCommand documented output; query state derived client-side only"}
- {"field/DTO": "participantId, role", "origin": "assignAgreementRequestParticipant documented output; query state derived client-side only"}
- {"field/DTO": "id, revokedAt", "origin": "revokeAgreementRequestParticipant documented output; query state derived client-side only"}
- {"field/DTO": "revisionId, contentSha256, stateVersion", "origin": "createNegotiationRevision documented output; query state derived client-side only"}
- {"field/DTO": "items, nextCursor", "origin": "listNegotiationRevisions documented output; query state derived client-side only"}
- {"field/DTO": "commentId, state", "origin": "createNegotiationComment documented output; query state derived client-side only"}
- {"field/DTO": "id, state, stateVersion", "origin": "resolveNegotiationComment documented output; query state derived client-side only"}
- {"field/DTO": "taskIds, state", "origin": "requestRevisionApproval documented output; query state derived client-side only"}
- {"field/DTO": "approvalId, taskState, requestState", "origin": "decideRevisionApproval documented output; query state derived client-side only"}
- {"field/DTO": "id, state, stateVersion", "origin": "finalizeAgreementRequest documented output; query state derived client-side only"}
- {"field/DTO": "envelopeId, state", "origin": "createEnvelopeDraftFromRequest documented output; query state derived client-side only"}
- {"field/DTO": "jobId, state, scopeId, errorCode, retryable", "origin": "enqueuePlaybookReview documented output; query state derived client-side only"}
- {"field/DTO": "jobId, state, scopeId, errorCode, retryable", "origin": "enqueueClauseRedlineSuggestions documented output; query state derived client-side only"}
- {"field/DTO": "analysisId, mode, state, scopeIds, claims, fields, modelVersion, proposals", "origin": "readIntelAnalysis documented output; query state derived client-side only"}
- {"field/DTO": "reviewDecisionId, candidateId, decisionNo, decision, provenanceKind", "origin": "recordCandidateReview documented output; query state derived client-side only"}
- {"field/DTO": "status, scopes, claims, noticeCode, canonicalStatusSources", "origin": "askAgreementRequestBrief documented output; query state derived client-side only"}
- {"field/DTO": "proposalId, kind, draftText, citations, expiresAt, handoff", "origin": "proposeHumanHandoff documented output; query state derived client-side only"}
- {"field/DTO": "proposalId, state", "origin": "dismissIntelProposal documented output; query state derived client-side only"}

## Browser API mapping — current S01 only
No mounted contract for this roadmap screen. Define minimal API at relevant slice; previous D04 candidates in historical snapshot.

## Interactions

- List revisions, select pinned version; add a new negotiation revision explicitly; comments anchored to exact revision; resolving a comment does not imply approval.
- Request revision approval; assigned reviewer accepts/rejects exact revision; new version requires valid approval again per backend.
- Request AI brief/playbook review/redline or propose human handoff; show citations/proposal boundary; dismiss or candidate review; do not automatically edit/send.
- Finalize request only after valid approvals and version state; create envelope draft and handoff to envelope builder.

## Form validation and state guards

- Exact request/revision binding; no arbitrary role changes; immutable revision history.
- AI handoff proposal human-only, no sending message or assigning participant automatically.

## States

- **loading:** Revision list/PDF skeleton and AI pending state.
- **empty:** No comments/AI findings; show create or request-review only for scoped actor.
- **error:** Stale revision/approval conflict, blocked AI, generic restricted source; refresh and rereview.
- **success:** New revision or human review received; finalized status and draft link server-confirmed.
- **disabled:** Finalization disabled when required approval incomplete; AI-only action cannot finalize; signed bytes immutable.
- **conditional:** P2 only, P0 analysis read/review reused if allowed.

## Responsive behavior

Desktop split viewer and side panel, tablet modal panel, mobile read-only revisions/comments with accessible approval action only when supported.

## Accessibility

Revision selector keyboard, text alternatives to redlines, citation focus and labels; explicit reject/approve confirmation.

## Security surface

Request ACL + exact revision; AI data minimization, injection defense; no auto approval or command execution, source preview safe.

## Review amendments / unresolved decisions

No screen-specific review override; shared D03 review/gates apply.

## Acceptance criteria (proposed, NOT_RUN)

- UIAC-S65-01: Approver viewing v2 cannot approve v3 by stale control. — NOT_RUN

- UIAC-S65-02: AI redline/handoff suggestion never mutates negotiation or creates external communication. — NOT_RUN

- UIAC-S65-03: Only finalized eligible request can create draft; no auto-send. — NOT_RUN

## Source basis (static, observation, proposed)

- DocuSign IAM static official product page — https://www.docusign.com/intelligent-agreement-management
- DocuSign CLM official static product description — https://www.docusign.com/products/clm
- DocuSign Workflow Builder static product description — https://www.docusign.com/products/platform/workflow-builder
- D01 prior pinned KMAEdu screen specification (static, not re-tested): https://github.com/tgiap04/kmaedu/blob/4132ccb9266582526f23dfe48679f6f101e0c497/docs/screens/SCR008_LoginPage/spec.md ; methodology for per-screen contract only.
- D01–D03 static registry and screen spec, no live vendor UI or acceptance test; all layout proposals are independent TrustSign design.
- DOC 24 Dec 2026 official Iris product excerpt: extraction, review and AI governance capabilities; not a screenshot/live test. https://www.docusign.com/products/platform/ai
- DOC 24 Dec 2026 official Agreement Desk product excerpt: centralized intake, redline collaboration, version history and approvals (not TrustSign-equivalent semantics). https://www.docusign.com/products/agreement-desk

## OPEN / scope notes

- No apply-redline endpoint; human new revision path uses actual negotiation contract, no direct edits to signed PDF.

No claim actual UI rendered or tested, no Stitch call. D04 design tokens [canonical JSON](../../system/design-tokens.json).
