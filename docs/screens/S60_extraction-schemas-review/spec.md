# S60 — Extraction schemas & review

> D05: UI pattern retained; only active S01 operation IDs in current OpenAPI are contract candidates. Future regions/endpoints are roadmap illustrations, not frozen implementation.

**Status:** D04 PROPOSED, NOT_RENDERED, not READY_FOR_IMPLEMENTATION. **Route:** /w/:workspaceId/intelligence/extraction-schemas. Frontend only, not API route.

**Actor:** Member/Sender with schema and document-specific AI grants; authorized candidate reviewer

**Purpose:** Define typed extraction schema versions and review results before publishing data to consumers.

**Phase:** - P2

**Related features:** [F15-05](../../features/F15-05_schema-trich-xuat-truong-tuy-chinh-va-batch-reprocess/technical-spec.md)

**Related workflows:** [WF-50](../../flows/WF-50_ai-extraction-field-suggestions-playbook-review.md)

## Permissions and access boundary

- ai.analyze + job.cancel | Active MEMBER/SENDER granted explicit operation; ORG_ADMIN not implicit content read
- ai.analyze + job.read | Active MEMBER/SENDER granted explicit operation; ORG_ADMIN not implicit content read
- ai.analyze + job.retry | Active MEMBER/SENDER granted explicit operation; ORG_ADMIN not implicit content read
- ai.analyze or ai.ask + doc.read | Active MEMBER/SENDER granted explicit operation; ORG_ADMIN not implicit content read
- ai.metadata.review and source ACL / relevant draft review | Authorized human reviewer, never AI worker or recipient by default
- ai.schema.manage and ai.analyze + doc.read every input | Active MEMBER/SENDER granted explicit operation; ORG_ADMIN not implicit content read
- ai.schema.manage or ai.analyze | Active MEMBER/SENDER granted explicit operation; ORG_ADMIN not implicit content read
- ai.schema.manage | Active MEMBER/SENDER granted explicit operation; ORG_ADMIN not implicit content read

## Layout regions / components

AppShell > schema version list and editor; queue/job status; PDFViewer + ExtractionTable + CitationCard review pane.

## ASCII wireframe

```text

+ Intelligence / Extraction schemas         [New draft]
| Schema versions | Fields: key, type, label, description |
| Draft v2        | [TEXT] [NUMBER] [DATE] [SELECT]        |
| Published v1    | [Publish] [Run batch]                 |
| Job status      | PDF pg.3 | Candidate / citation        |
|                 |         | [Accept] [Reject] [Correct]|

```

## Data inventory

- {"field/DTO": "schemaVersionId, schemaKey, revision, status, schemaDigest", "origin": "createExtractionSchemaRevision documented output; query state derived client-side only"}
- {"field/DTO": "items, nextCursor", "origin": "listExtractionSchemaRevisions documented output; query state derived client-side only"}
- {"field/DTO": "schemaVersionId, status, schemaDigest", "origin": "publishExtractionSchema documented output; query state derived client-side only"}
- {"field/DTO": "jobId, state, scopeId, errorCode, retryable", "origin": "enqueueCustomExtractionBatch documented output; query state derived client-side only"}
- {"field/DTO": "jobId, state, scopeId, errorCode, retryable", "origin": "readIntelJob documented output; query state derived client-side only"}
- {"field/DTO": "jobId, state, scopeId, errorCode, retryable", "origin": "retryIntelJob documented output; query state derived client-side only"}
- {"field/DTO": "jobId, state, scopeId, errorCode, retryable", "origin": "cancelIntelJob documented output; query state derived client-side only"}
- {"field/DTO": "analysisId, mode, state, scopeIds, claims, fields, modelVersion, proposals", "origin": "readIntelAnalysis documented output; query state derived client-side only"}
- {"field/DTO": "reviewDecisionId, candidateId, decisionNo, decision, provenanceKind", "origin": "recordCandidateReview documented output; query state derived client-side only"}

## Browser API mapping — current S01 only
No mounted contract for this roadmap screen. Define minimal API at relevant slice; previous D04 candidates in historical snapshot.

## Interactions

- Create schema revision from field editor; list revision state; publishing freezes version.
- Choose only authorized version(s) of documents and published schema for batch; enqueue and poll job status.
- Render source candidate and citation next to document version; explicit review, never silently accept model output.
- Errors or stale versions invalidate prior display; retry/cancel according to documented job state.

## Form validation and state guards

- Typed fields only; unique key, 1–40 fields, SELECT choices within bounds per DTO; no arbitrary function.
- Review keyed to analysis/candidate and document version; denied documents skipped only as response permits, no disclosure.

## States

- **loading:** Schema/job skeleton; progress with server status.
- **empty:** No schemas or candidate results; create draft or submit eligible document.
- **error:** Validation per row; failed/denied job safe error, no hidden source citation.
- **success:** Schema published or candidate review recorded; job completion separately verified.
- **disabled:** No batch for unpublished schema or no accessible version; no review if stale.
- **conditional:** P2 custom schemas; P0 generic job/review APIs reused with exact ACL.

## Responsive behavior

Desktop schema table and split review; mobile cards and read-only PDF citations, schema authoring tablet/desktop.

## Accessibility

Labeled field rows, keyboard add/remove; citation link text includes page/version; review choices accessible.

## Security surface

Schema management grants no doc.read; version-bound AI input, prompt injection treated as data; no key access, no model auto-accept.

## Review amendments / unresolved decisions

No screen-specific review override; shared D03 review/gates apply.

## Acceptance criteria (proposed, NOT_RUN)

- UIAC-S60-01: Candidate cannot become accepted merely after AI completion. — NOT_RUN

- UIAC-S60-02: Changing source version requires current context; stale review rejected. — NOT_RUN

- UIAC-S60-03: Unauthorized batch or candidate read exposes no document/citation content. — NOT_RUN

## Source basis (static, observation, proposed)

- DocuSign IAM static official product page — https://www.docusign.com/intelligent-agreement-management
- DocuSign Agreement Manager static product description — https://www.docusign.com/products/platform/agreement-manager
- D01 prior pinned KMAEdu screen specification (static, not re-tested): https://github.com/tgiap04/kmaedu/blob/4132ccb9266582526f23dfe48679f6f101e0c497/docs/screens/SCR008_LoginPage/spec.md ; methodology for per-screen contract only.
- D01–D03 static registry and screen spec, no live vendor UI or acceptance test; all layout proposals are independent TrustSign design.
- DOC 24 Dec 2026 official Iris product excerpt: extraction, review and AI governance capabilities; not a screenshot/live test. https://www.docusign.com/products/platform/ai

## OPEN / scope notes

- No automatic extraction accuracy guarantee; data review status only.

No claim actual UI rendered or tested, no Stitch call. D04 design tokens [canonical JSON](../../system/design-tokens.json).
