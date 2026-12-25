# S61 — Playbook review & suggested redlines

> D05: UI pattern retained; only active S01 operation IDs in current OpenAPI are contract candidates. Future regions/endpoints are roadmap illustrations, not frozen implementation.

**Status:** D04 PROPOSED, NOT_RENDERED, not READY_FOR_IMPLEMENTATION. **Route:** /w/:workspaceId/intelligence/review/:documentVersionId. Frontend only, not API route.

**Actor:** Member/Sender with scoped draft analysis permissions; authorized candidate reviewer

**Purpose:** Compare draft against playbook and inspect suggested redlines as cited proposals, not applied document edits.

**Phase:** - P2

**Related features:** [F15-07](../../features/F15-07_ai-review-contract-theo-playbook-phien-ban-hoa/technical-spec.md), [F15-08](../../features/F15-08_goi-y-sua-clause-redline-co-nguon-va-duyet-tung-thay-doi/technical-spec.md)

**Related workflows:** [WF-50](../../flows/WF-50_ai-extraction-field-suggestions-playbook-review.md), [WF-57](../../flows/WF-57_agreement-desk.md)

## Permissions and access boundary

- ai.analyze or ai.ask + doc.read | Active MEMBER/SENDER granted explicit operation; ORG_ADMIN not implicit content read
- ai.metadata.review and source ACL / relevant draft review | Authorized human reviewer, never AI worker or recipient by default
- proposal.read + own proposal or explicit reviewer scope | Active MEMBER/SENDER granted explicit operation; ORG_ADMIN not implicit content read
- request.read + doc.read + ai.analyze + review.report.create | Active MEMBER/SENDER granted explicit operation; ORG_ADMIN not implicit content read
- request.read + doc.read + ai.propose | Active MEMBER/SENDER granted explicit operation; ORG_ADMIN not implicit content read

## Layout regions / components

Editor-style AppShell > PDF read-only viewport, playbook selector, AI review panel, proposed change comparison.

## ASCII wireframe

```text

+ Document review / Draft version [v]       [Run review]
| Page navigator | PDF source    | Playbook / status     |
|                | citation pg4 | Finding: clause X     |
|                |              | Before / suggested    |
|                |              | [Dismiss] [Review]    |
+ Human review required; link to negotiation draft         

```

## Data inventory

- {"field/DTO": "jobId, state, scopeId, errorCode, retryable", "origin": "enqueuePlaybookReview documented output; query state derived client-side only"}
- {"field/DTO": "jobId, state, scopeId, errorCode, retryable", "origin": "enqueueClauseRedlineSuggestions documented output; query state derived client-side only"}
- {"field/DTO": "analysisId, mode, state, scopeIds, claims, fields, modelVersion, proposals", "origin": "readIntelAnalysis documented output; query state derived client-side only"}
- {"field/DTO": "reviewDecisionId, candidateId, decisionNo, decision, provenanceKind", "origin": "recordCandidateReview documented output; query state derived client-side only"}
- {"field/DTO": "proposalId, state", "origin": "dismissIntelProposal documented output; query state derived client-side only"}

## Browser API mapping — current S01 only
No mounted contract for this roadmap screen. Define minimal API at relevant slice; previous D04 candidates in historical snapshot.

## Interactions

- Select eligible playbook/document version; enqueue review or redline suggestion explicitly.
- Review result via readIntelAnalysis; cite original text/page; display suggestion disjoint from original.
- Record candidate review or dismiss proposal with permitted scope; if an actual draft change is needed, handoff to S65 supported human workflow.

## Form validation and state guards

- Exact document version / policy reference; no signed document mutation; suggestion cannot assert enforceability.
- Show unsupported/citation-missing finding as needs evidence; no invented source passage.

## States

- **loading:** Analysis requested, pending; no fabricated result.
- **empty:** No findings or no eligible playbook, display neutral context.
- **error:** Version mismatch/blocked AI or job failure; safe generic error.
- **success:** Reviewed candidate/dismissal confirmed by server.
- **disabled:** Review unavailable for disabled AI, insufficient grant, or signed immutable edit request.
- **conditional:** P2 suggestions only; review operations may reuse P0 capability.

## Responsive behavior

Desktop split PDF and finding list; mobile alternate tab PDF vs findings, not editor.

## Accessibility

Before/suggested strings labeled and readable, no color-only redlines; keyboard citation navigation.

## Security surface

Prompt injection protection; no automatic edit, approval, execution, key or signing privileges; output advisory not legal advice.

## Review amendments / unresolved decisions

No screen-specific review override; shared D03 review/gates apply.

## Acceptance criteria (proposed, NOT_RUN)

- UIAC-S61-01: Proposal is visually distinct from original text. — NOT_RUN

- UIAC-S61-02: Dismiss does not alter PDF; source remains unchanged. — NOT_RUN

- UIAC-S61-03: Signed revision never displays apply-to-document control. — NOT_RUN

## Source basis (static, observation, proposed)

- DocuSign IAM static official product page — https://www.docusign.com/intelligent-agreement-management
- DocuSign CLM official static product description — https://www.docusign.com/products/clm
- D01 prior pinned KMAEdu screen specification (static, not re-tested): https://github.com/tgiap04/kmaedu/blob/4132ccb9266582526f23dfe48679f6f101e0c497/docs/screens/SCR008_LoginPage/spec.md ; methodology for per-screen contract only.
- D01–D03 static registry and screen spec, no live vendor UI or acceptance test; all layout proposals are independent TrustSign design.
- DOC 24 Dec 2026 official Iris product excerpt: extraction, review and AI governance capabilities; not a screenshot/live test. https://www.docusign.com/products/platform/ai
- DOC 24 Dec 2026 official Agreement Desk product excerpt: centralized intake, redline collaboration, version history and approvals (not TrustSign-equivalent semantics). https://www.docusign.com/products/agreement-desk

## OPEN / scope notes

- No direct apply-redline operation, no claim that vendor playbook UI observed.

No claim actual UI rendered or tested, no Stitch call. D04 design tokens [canonical JSON](../../system/design-tokens.json).

## Region-only follow-up (paste separately, S12 or S23, choose one reference)
Use this prompt after base S12/S23 render, not a new route.
```text
Product context: TrustSign, independent Vietnamese/enterprise e-sign and document intelligence workspace; phased 148-feature target (P0-P3), not DocuSign brand/copy. Create ONE screen concept per prompt, no app implementation/API calls. Design language per user-selected DESIGN.md: background #F4F4F6, white #FFFFFF paper, #F7F7F9 subtle, #E4E5EC panel; text #1E1B2E/#5B586B; Midnight Indigo #260559 primary, Electric Violet #4A14D4 secondary/focus/AI, cobalt #0053DB informational link, hairline #D9DBE4, control outline #8C899C (on panel #5B586B), white focus on indigo; green text #065F46 on #D1FAE5, pending dark #1E1B2E on amber #FFC82C, error #BA1A1A, neutral unknown #5B586B on #ECECF1. Red Hat Text headings, Instrument Sans UI, Source Code Pro technical mono, Vietnamese font fallback; 14px body/20 line, 16px mobile inputs, 22-28px headlines; 4/8px spacing, 4/6 controls, 8/12 panels, crisp hairline and restrained shadow, Lucide icons with labels, React/Tailwind-compatible visual. Desktop reference 1440px, main sidebar 248/topbar 64; recipient 56px indigo instruction bar and public verification separate minimal shells; full editor 240-left/canvas/320-right. Responsive include 390px mobile treatment, no unsafe authoring on mobile unsupported. Vietnamese UI labels, example/test fictional content only; no actual credentials, OTP, tokens, private keys, payment or real document. No fake legal/qualified badge, no green for unknown validation or pending signature, no AI sign/send/ACL action. Phase gates explicit. Add only optional right-hand AI Side Panel to the selected existing document detail S12 (reviewer) or recipient review S23 (read only). Actor: authorized viewer. Purpose: review correct immutable PDF revision. Layout: 360px panel desktop, bottom sheet mobile, preserve viewer and action. Components: DocumentSummary, AIChatPanel, CitationCard, VersionBanner, Empty/Loading/ErrorState. Data: fictional clause notice 30 days, source page 2, v1, question about renewal where no evidence. Interaction: summarize/read question, click actual page citation and return, stale preview change disables old panel, insufficient/conflict label, no AI signer/approval/send. S23 no history of other users or metadata confirm; S12 explicit reviewer-confirm allowed only when permitted. Loading/no scope/insufficient/error/disabled stale/success cite states, close/focus restore, 390px mobile. Design only; no provider, no legal recommendation.
```

D05 AI concept: optional local-only gated product upload capability, demo synthetic, never auto hosted fallback. Prototype is not privacy evidence.
