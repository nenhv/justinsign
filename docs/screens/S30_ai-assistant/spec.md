# S30 — AI assistant

> D05: UI pattern retained; only active S01 operation IDs in current OpenAPI are contract candidates. Future regions/endpoints are roadmap illustrations, not frozen implementation.

**Status:** D04 PROPOSED, NOT_RENDERED, not READY_FOR_IMPLEMENTATION. **Route:** /w/:workspaceId/ai. Frontend only, not API route.

**Actor:** Workspace member with document read plus AI policy/capability

**Purpose:** Hỏi đáp theo một authorized version; advanced search/multi-doc and proposals separated by phase.

**Phase:** - P0
- P2

**Related features:** [F15-03](../../features/F15-03_tom-tat-phan-loai-trich-xuat-co-xac-nhan/technical-spec.md), [F16-01](../../features/F16-01_hoi-dap-theo-mot-tai-lieu/technical-spec.md), [F16-03](../../features/F16-03_tim-kiem-ngu-nghia-tren-kho-duoc-phep/technical-spec.md), [F16-04](../../features/F16-04_hoi-dap-nhieu-tai-lieu/technical-spec.md), [F16-05](../../features/F16-05_in-context-assistant-cho-request-related-agreements-va-brief/technical-spec.md), [F16-06](../../features/F16-06_action-proposal-va-handoff-cho-human-follow-up/technical-spec.md)

**Related workflows:** [WF-19](../../flows/WF-19_ai-truoc-ky-m15-m16.md), [WF-20](../../flows/WF-20_q-a-trong-portal-m10-m16.md), [WF-21](../../flows/WF-21_q-a-kho-m16-m17.md), [WF-51](../../flows/WF-51_scoped-request-portfolio-assistant-action-handoff.md), [WF-59](../../flows/WF-59_agent-proposal.md)

## Permissions and access boundary

- {"operation": "resolveIntelSourceScope", "capability": "(ai.analyze OR bounded ai.ask-only preparation) AND doc.read", "scope": "Resolve workspace from session/membership, enforce exact document ACL+policy/version before receive, resolve, dispatch/rank, egress and render; denied cross-tenant selector has generic NOT_FOUND and no metadata. Source hash server computed, not trusted client."}
- {"operation": "getIntelSourceScope", "capability": "(ai.analyze OR ai.ask) AND doc.read", "scope": "Resolve workspace from session/membership, enforce exact document ACL+policy/version before receive, resolve, dispatch/rank, egress and render; denied cross-tenant selector has generic NOT_FOUND and no metadata. Source hash server computed, not trusted client."}
- {"operation": "readAuthorizedPageText", "capability": "doc.read AND explicit derivative-read scope; ask-only not standalone extraction export", "scope": "Resolve workspace from session/membership, enforce exact document ACL+policy/version before receive, resolve, dispatch/rank, egress and render; denied cross-tenant selector has generic NOT_FOUND and no metadata. Source hash server computed, not trusted client.Verify integer pageNo physical range; no permission via hash alone."}
- {"operation": "enqueueSummaryAndExtract", "capability": "doc.read + ai.analyze", "scope": "Resolve workspace from session/membership, enforce exact document ACL+policy/version before receive, resolve, dispatch/rank, egress and render; denied cross-tenant selector has generic NOT_FOUND and no metadata. Source hash server computed, not trusted client.Index committed and current; P0 fixed 4 candidate groups."}
- {"operation": "readIntelJob", "capability": "ai.analyze + job.read", "scope": "Resolve workspace from session/membership, enforce exact document ACL+policy/version before receive, resolve, dispatch/rank, egress and render; denied cross-tenant selector has generic NOT_FOUND and no metadata. Source hash server computed, not trusted client.Recheck every source of manifest; batch progress only currently readable item, no hidden count."}
- {"operation": "retryIntelJob", "capability": "ai.analyze + job.retry", "scope": "Resolve workspace from session/membership, enforce exact document ACL+policy/version before receive, resolve, dispatch/rank, egress and render; denied cross-tenant selector has generic NOT_FOUND and no metadata. Source hash server computed, not trusted client."}
- {"operation": "readIntelAnalysis", "capability": "(ai.analyze OR ai.ask) AND doc.read", "scope": "Resolve workspace from session/membership, enforce exact document ACL+policy/version before receive, resolve, dispatch/rank, egress and render; denied cross-tenant selector has generic NOT_FOUND and no metadata. Source hash server computed, not trusted client.For DIFF both scopes ACL required; for published playbook report also require live playbook ACL. No hidden count."}
- {"operation": "recordCandidateReview", "capability": "ai.metadata.review and source ACL / relevant draft review", "scope": "Resolve workspace from session/membership, enforce exact document ACL+policy/version before receive, resolve, dispatch/rank, egress and render; denied cross-tenant selector has generic NOT_FOUND and no metadata. Source hash server computed, not trusted client.Recheck immutable source/schema/playbook and role. Override requires reason; field placement/redline application requires separate domain command with draft.edit."}
- {"operation": "askOneAuthorizedSnapshot", "capability": "doc.read + ai.ask", "scope": "Resolve workspace from session/membership, enforce exact document ACL+policy/version before receive, resolve, dispatch/rank, egress and render; denied cross-tenant selector has generic NOT_FOUND and no metadata. Source hash server computed, not trusted client.Recheck before retrieve, before generation/egress, before render and each citation. Local-only by default; synthetic allowlist for approved hosted fallback; no broad history."}
- {"operation": "searchAuthorizedDocumentSemantics", "capability": "ai.search + doc.read", "scope": "Resolve workspace from session/membership, enforce exact document ACL+policy/version before receive, resolve, dispatch/rank, egress and render; denied cross-tenant selector has generic NOT_FOUND and no metadata. Source hash server computed, not trusted client.Workspace allowed set materialized before ranking; latest effective view version policy server-side; no global ANN then ACL filtering."}
- {"operation": "askMultiDocumentSnapshots", "capability": "ai.ask + ai.search + doc.read all selected", "scope": "Resolve workspace from session/membership, enforce exact document ACL+policy/version before receive, resolve, dispatch/rank, egress and render; denied cross-tenant selector has generic NOT_FOUND and no metadata. Source hash server computed, not trusted client.Recheck every requested snapshot; if any permission lost reject whole answer without revealing hidden id/title; no guest."}
- {"operation": "askAgreementRequestBrief", "capability": "request.read + ai.ask + agreement.read on each", "scope": "Resolve workspace from session/membership, enforce exact document ACL+policy/version before receive, resolve, dispatch/rank, egress and render; denied cross-tenant selector has generic NOT_FOUND and no metadata. Source hash server computed, not trusted client.Request and each explicit related record authorized; canonical workflow status read from owning M22 source, not model inference from PDF."}
- {"operation": "proposeHumanHandoff", "capability": "ai.ask + read underlying source resources", "scope": "Resolve workspace from session/membership, enforce exact document ACL+policy/version before receive, resolve, dispatch/rank, egress and render; denied cross-tenant selector has generic NOT_FOUND and no metadata. Source hash server computed, not trusted client.Allowed typed kinds only; not executable tool; an explicit human can later create task via owner domain guarded command."}
- {"operation": "dismissIntelProposal", "capability": "proposal.read + own proposal or explicit reviewer scope", "scope": "Resolve workspace from session/membership, enforce exact document ACL+policy/version before receive, resolve, dispatch/rank, egress and render; denied cross-tenant selector has generic NOT_FOUND and no metadata. Source hash server computed, not trusted client."}

## Layout regions / components

- AppShell
- Source picker visible authorized docs/version
- AIChatPanel with question/answer
- DocumentSummary and CitationCard
- PDFViewer drawer
- scope/version banner

## ASCII wireframe

```text

[AI Assistant] [Source document v3 / SHA]
[Summary status] [Question input]
Answer claims with citation links
[Open page n] [Insufficient evidence]
[Version changed: refresh scope]

```

## Data inventory

- {"field": "scopeId/documentVersionId/artifactId/sha256/kind/physicalPages/byteLength/readiness", "origin": "resolveIntelSourceScope"}
- {"field": "scopeId/documentVersionId/artifactId/sha256/kind/physicalPages/byteLength/readiness", "origin": "getIntelSourceScope"}
- {"field": "scopeId/sha256/physicalPage/status/text/extractionId", "origin": "readAuthorizedPageText"}
- {"field": "jobId/state/scopeId/errorCode/retryable", "origin": "enqueueSummaryAndExtract"}
- {"field": "jobId/state/scopeId/errorCode/retryable", "origin": "readIntelJob"}
- {"field": "jobId/state/scopeId/errorCode/retryable", "origin": "retryIntelJob"}
- {"field": "analysisId/mode/state/scopeIds/claims/fields/modelVersion/proposals", "origin": "readIntelAnalysis"}
- {"field": "reviewDecisionId/candidateId/decisionNo/decision/provenanceKind", "origin": "recordCandidateReview"}
- {"field": "status/scopes/claims/noticeCode/canonicalStatusSources", "origin": "askOneAuthorizedSnapshot"}
- {"field": "items/nextCursor", "origin": "searchAuthorizedDocumentSemantics"}
- {"field": "status/scopes/claims/noticeCode/canonicalStatusSources", "origin": "askMultiDocumentSnapshots"}
- {"field": "status/scopes/claims/noticeCode/canonicalStatusSources", "origin": "askAgreementRequestBrief"}
- {"field": "proposalId/kind/draftText/citations/expiresAt/handoff", "origin": "proposeHumanHandoff"}
- {"field": "proposalId/state", "origin": "dismissIntelProposal"}

## Browser API mapping — current S01 only
No mounted contract for this roadmap screen. Define minimal API at relevant slice; previous D04 candidates in historical snapshot.

## Interactions

- Choose authorized document version and exact digest before querying
- resolve current source scope
- queue summary show progress and partial limits
- ask question returns claims/citation provenance
- click citation opens same artifact/physical page, not arbitrary link
- change version clears response context and requires new scope
- review extracted fields explicitly with reason/manual value
- multi-doc only explicit authorized set
- proposal opens human-owned related workflow, never auto execution

## Form validation and state guards

- Scope/hash current, live ACL at execution/render
-  prompt bound and limited by actual contract
-  citations can be unavailable/insufficient
-  candidate review version current

## States

- **loading:** Resolving scope / parsing / answering
- **empty:** No authorized source, prompt choose doc
- **error:** AI unavailable / stale / revoked / unsupported; clear sensitive panel
- **success:** Answer with citations or explicit insufficient/conflicted result
- **disabled:** No send if stale/disabled scope; no AI sign action
- **conditional:** P2 multi-doc semantic, request brief and human proposals

## Responsive behavior

Desktop panel+drawer; mobile source picker top + answer scroll, citations drawer

## Accessibility

Prompt label and live status, citation accessible links with page and version, keyboard scroll

## Security surface

- No key access, no PDF mutations, no auto action
-  source content untrusted prompt-injection
-  no tenant leak
-  provider mode policy
-  ACL on retrieval and render
-  no PII in logs

## Review amendments / unresolved decisions

- SEC-REV-05 historical fixture guard clarified by DEC-07 D05: synthetic demo/evaluation and hosted-only fixture policy; approved local upload capability has distinct activation+ACL gate. NOT_RUN.

## Acceptance criteria (proposed, NOT_RUN)

- UIAC-S30-01: Switch version discards old answer — NOT_RUN

- UIAC-S30-02:  inaccessible source cannot be inferred via search — NOT_RUN

- UIAC-S30-03:  no citation means clear insufficient evidence — NOT_RUN

- UIAC-S30-04:  proposal cannot send/sign — NOT_RUN

- UIAC-S30-05:  AI down no impact on document operations — NOT_RUN

## Source basis (static, observation, proposed)

- OBS: D01 supplied screenshot document workspace with AI side panel, prior visual evidence, not reopened
- DOC: D01 product/research-sources.md DM-04 pinned Documenso EnvelopeEditor, static reference
- DOC: https://www.docusign.com/products/electronic-signature/features
- PROPOSED: screens/S30_ai-assistant/spec.md + D03 operation registry, no live test
- DOC official excerpt 24/12/2026: https://support.docusign.com/s/document-item?_LANG=enus&bundleId=map17592263-1b1d-4d68-b9aa-ab435b0cad9c&language=en_US&topicId=con3d1c5fd9-f97c-400e-8eac-c9714ea2d405.html — selected agreement context, proposals; TrustSign ACL not proven by reference.

## OPEN / scope notes

- P0 thin shell reusing S12 authorized single-document summary/Q&A panel and identical backend; no independent index/API/chat history; no guaranteed legal advice; multi-doc and semantic retrieval deferred until ACL tests.

No claim actual UI rendered or tested, no Stitch call. D04 design tokens [canonical JSON](../../system/design-tokens.json).

[AI local data policy and release gate](../../system/ai-rag.md#release-boundary-dec-07) governs this feature/screen. Demo and PoCs synthetic-only; approved local product path accepts eligible new uploads and freeform questions; no automatic hosted fallback.
