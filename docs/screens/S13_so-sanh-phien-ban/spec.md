# S13 — So sánh phiên bản

> D05: UI pattern retained; only active S01 operation IDs in current OpenAPI are contract candidates. Future regions/endpoints are roadmap illustrations, not frozen implementation.

**Status:** D04 PROPOSED, NOT_RENDERED, not READY_FOR_IMPLEMENTATION. **Route:** /w/:workspaceId/documents/:documentId/compare. Frontend only, not API route.

**Actor:** Authorized viewer/sender with both version ACLs

**Purpose:** So sánh hai phiên bản và optional negotiation review, không tự sửa PDF.

**Phase:** - **P2:** ["F15-04", "F22-03"]

**Related features:** [F15-04](../../features/F15-04_so-sanh-noi-dung-giua-hai-phien-ban/technical-spec.md), [F22-03](../../features/F22-03_negotiation-workspace-comment-redline-va-revision-comparison/technical-spec.md)

**Related workflows:** [WF-19](../../flows/WF-19_ai-truoc-ky-m15-m16.md), [WF-57](../../flows/WF-57_agreement-desk.md)

## Permissions and access boundary

- listDocumentVersions: document.read; MEMBER or scoped SENDER/delegate
- getDocumentVersion: document.read; MEMBER or scoped SENDER/delegate
- issueDocumentViewHandle: document.read or document.download; MEMBER or scoped SENDER/delegate
- resolveIntelSourceScope: ai.analyze + doc.read; Active MEMBER/SENDER granted explicit operation; ORG_ADMIN not implicit content read
- enqueueVersionDiff: doc.read both + ai.analyze; Active MEMBER/SENDER granted explicit operation; ORG_ADMIN not implicit content read
- readIntelJob: ai.analyze + job.read; Active MEMBER/SENDER granted explicit operation; ORG_ADMIN not implicit content read
- readIntelAnalysis: ai.analyze or ai.ask + doc.read; Active MEMBER/SENDER granted explicit operation; ORG_ADMIN not implicit content read
- listNegotiationRevisions: request.draft.read; assigned reader
- createNegotiationComment: request.comment; assigned reviewer
- resolveNegotiationComment: request.comment.resolve; authorized reviewer/editor

## Layout regions / components

- AppShell compare toolbar source A/B selectors, versions/hashes
- Split PDFViewer with synchronized optional scrolling and page links
- AI/change list, job status; negotiation comments context only if authorized; Back S12

## ASCII wireframe

```text

[Version A ▼] [Version B ▼] [Compare]
[PDF A] || [PDF B] || [Change list]
[Page link] [Source / uncertain]

```

## Data inventory

- {"field": "items/nextCursor", "origin": "listDocumentVersions; chỉ projection DTO được phép"}
- {"field": "version/pages/canDownload", "origin": "getDocumentVersion; chỉ projection DTO được phép"}
- {"field": "url/expiresAt/sourceSha256/servedSha256/watermarked", "origin": "issueDocumentViewHandle; chỉ projection DTO được phép"}
- {"field": "scopeId/documentVersionId/artifactId/sha256/kind/physicalPages/byteLength/readiness", "origin": "resolveIntelSourceScope; chỉ projection DTO được phép"}
- {"field": "jobId/state/scopeId/errorCode/retryable", "origin": "enqueueVersionDiff; chỉ projection DTO được phép"}
- {"field": "jobId/state/scopeId/errorCode/retryable", "origin": "readIntelJob; chỉ projection DTO được phép"}
- {"field": "analysisId/mode/state/scopeIds/claims/fields/modelVersion/proposals", "origin": "readIntelAnalysis; chỉ projection DTO được phép"}
- {"field": "items/nextCursor", "origin": "listNegotiationRevisions; chỉ projection DTO được phép"}
- {"field": "commentId/state", "origin": "createNegotiationComment; chỉ projection DTO được phép"}
- {"field": "id/state/stateVersion", "origin": "resolveNegotiationComment; chỉ projection DTO được phép"}
- {"field": "screen state, focus, pending action, validation, filters; không thay domain state", "origin": "UI transient"}

## Browser API mapping — current S01 only
No mounted contract for this roadmap screen. Define minimal API at relevant slice; previous D04 candidates in historical snapshot.

## Interactions

- Select two distinct authorized immutable refs; fetch both; enqueueVersionDiff exact version source → poll → display evidence/uncertainty
- Clicking citation locates A or B page; toggle split/single
- Negotiation revision list/comments only scoped request context, separate domain; no apply diff as edit

## Form validation and state guards

- Both versions permitted and distinct; no unsupported diff claims if parse/OCR failure; comments scoped request participant
- Hash source labelled, not legal verdict

## States

- **loading:** Skeleton two panels/job queued
- **empty:** No second version, or no supported diff
- **error:** One version revoked/parse failed; remove denied pane
- **success:** Changes list binds correct refs and citation links
- **disabled:** Compare disabled until two eligible versions
- **conditional:** P2 diff and negotiation only, no P0

## Responsive behavior

Desktop split; tablet vertical toggle; phone A/B tabs preserve page location.

## Accessibility

Tab roles/keyboard, readable change list not color only; focus citation destination.

## Security surface

- Recheck source ACL each image/text/result/query; no export unauthorized version; AI read-only; comments not signed document edits.

## Review amendments / unresolved decisions

No screen-specific review override; shared D03 review/gates apply.

## Acceptance criteria (proposed, NOT_RUN)

- UIAC-S13-01: Comparing same version disabled — NOT_RUN

- UIAC-S13-02: Revocation of one removes result tied to both — NOT_RUN

- UIAC-S13-03: Every displayed diff has source and uncertainty fallback. — NOT_RUN

## Source basis (static, observation, proposed)

- Tài liệu chính thức DocuSign eSignature: https://www.docusign.com/products/electronic-signature/features (khảo sát tính năng, không xác nhận UI live).
- D03 screens/S13_so-sanh-phien-ban/spec.md và registry API/feature; wireframe đề xuất TrustSign, chưa triển khai/test.

## OPEN / scope notes

- OPEN: F22-03 negotiation domain dedicated request screen; S13 comment controls only when request context supplied; avoid implying doc-version and negotiation revision are same entity.
- F15-04 → enqueueVersionDiff, readIntelJob, readIntelAnalysis
- F22-03 → listNegotiationRevisions, createNegotiationComment, resolveNegotiationComment

No claim actual UI rendered or tested, no Stitch call. D04 design tokens [canonical JSON](../../system/design-tokens.json).
