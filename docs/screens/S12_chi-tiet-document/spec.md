# S12 — Chi tiết Document

> D05: UI pattern retained; only active S01 operation IDs in current OpenAPI are contract candidates. Future regions/endpoints are roadmap illustrations, not frozen implementation.

**Status:** D04 PROPOSED, NOT_RENDERED, not READY_FOR_IMPLEMENTATION. **Route:** /w/:workspaceId/documents/:documentId. Frontend only, not API route.

**Actor:** Authorized member/sender; explicit document ACL

**Purpose:** Đọc document version immutable, quản lý metadata/share, AI có căn cứ đúng version.

**Phase:** - **P0:** ["F03-04", "F05-03", "F05-04", "F15-01", "F15-03", "F16-01"]
- **P1:** ["F05-05", "F05-06", "F05-09", "F15-02"]
- **P2:** ["F03-07"]

**Related features:** [F03-04](../../features/F03-04_acl-tai-lieu-va-kiem-soat-quyen-chia-se/technical-spec.md), [F03-07](../../features/F03-07_chuyen-chu-so-huu-quan-ly-ho-so-sau-ky/technical-spec.md), [F05-03](../../features/F05-03_xem-truoc-va-tai-xuong-phien-ban-cu-the/technical-spec.md), [F05-04](../../features/F05-04_them-phien-ban-va-lich-su-thay-doi/technical-spec.md), [F05-05](../../features/F05-05_chia-se-noi-bo-quyen-truy-cap-va-luu-tru/technical-spec.md), [F05-06](../../features/F05-06_import-nhieu-dinh-dang-va-chuyen-sang-pdf/technical-spec.md), [F05-09](../../features/F05-09_watermark-ban-nhap-va-xem-kiem-soat/technical-spec.md), [F15-01](../../features/F15-01_trich-van-ban-pdf-theo-trang/technical-spec.md), [F15-02](../../features/F15-02_ocr-du-phong/technical-spec.md), [F15-03](../../features/F15-03_tom-tat-phan-loai-trich-xuat-co-xac-nhan/technical-spec.md), [F16-01](../../features/F16-01_hoi-dap-theo-mot-tai-lieu/technical-spec.md)

**Related workflows:** [WF-05](../../flows/WF-05_upload-quan-tai-lieu-m05.md), [WF-06](../../flows/WF-06_tao-envelope-nhieu-tai-lieu-m06.md), [WF-09](../../flows/WF-09_ky-mot-nguoi-m09m12.md), [WF-19](../../flows/WF-19_ai-truoc-ky-m15-m16.md), [WF-20](../../flows/WF-20_q-a-trong-portal-m10-m16.md), [WF-28](../../flows/WF-28_dashboard-quyen-truy-cap-va-tim-kiem-m03-m04-m05-m17.md), [WF-29](../../flows/WF-29_import-normalize.md), [WF-34](../../flows/WF-34_manage-delegate-permission.md), [WF-35](../../flows/WF-35_report-export-archive-retention.md)

## Permissions and access boundary

- getDocument: document.read; MEMBER or scoped SENDER/delegate
- getDocumentEffectiveAccess (logical candidate): document.access.read; workspace member with resource access; org admin not implicit private-document read
- listDocumentVersions: document.read; MEMBER or scoped SENDER/delegate
- getDocumentVersion: document.read; MEMBER or scoped SENDER/delegate
- issueDocumentViewHandle: document.read or document.download; MEMBER or scoped SENDER/delegate
- createDocumentUpload: document.create or document.edit; MEMBER or scoped SENDER/delegate
- putDocumentUploadBytes: document.create/edit + upload ownership; session uploader
- completeDocumentUpload: document.create/edit; MEMBER or scoped SENDER/delegate
- getDocumentUpload: document.create/edit; MEMBER or scoped SENDER/delegate
- cancelDocumentUpload: document.create/edit; MEMBER or scoped SENDER/delegate
- patchDocumentMetadata: document.edit; MEMBER or scoped SENDER/delegate
- setDocumentLifecycle: document.archive or document.restore; MEMBER or scoped SENDER/delegate
- listDocumentGrants: document.share; MEMBER or scoped SENDER/delegate
- grantDocumentAccess: document.share; MEMBER or scoped SENDER/delegate
- revokeDocumentAccess: document.share; MEMBER or scoped SENDER/delegate
- resolveIntelSourceScope: (ai.analyze OR bounded ai.ask-only preparation) AND doc.read; Active MEMBER/SENDER granted explicit operation; ORG_ADMIN not implicit content read
- getIntelSourceScope: (ai.analyze OR ai.ask) AND doc.read; Active MEMBER/SENDER granted explicit operation; ORG_ADMIN not implicit content read
- enqueueNativeParse: ai.analyze AND doc.read for explicit parse; ask-only may trigger internal bounded parse for own Q&A, not independent export; Active MEMBER/SENDER granted explicit operation; ORG_ADMIN not implicit content read
- enqueueLocalOcr (P1 only): ai.analyze AND doc.read; no OCR in S08; Active MEMBER/SENDER granted explicit operation; ORG_ADMIN not implicit content read
- readIntelJob: ai.analyze + job.read; Active MEMBER/SENDER granted explicit operation; ORG_ADMIN not implicit content read
- retryIntelJob: ai.analyze + job.retry; Active MEMBER/SENDER granted explicit operation; ORG_ADMIN not implicit content read
- cancelIntelJob: ai.analyze + job.cancel; Active MEMBER/SENDER granted explicit operation; ORG_ADMIN not implicit content read
- readAuthorizedPageText: doc.read AND explicit derivative-read scope; ai.ask alone does not imply standalone extraction export; Active MEMBER/SENDER granted explicit operation; ORG_ADMIN not implicit content read
- enqueueSummaryAndExtract: doc.read + ai.analyze; Active MEMBER/SENDER granted explicit operation; ORG_ADMIN not implicit content read
- readIntelAnalysis: (ai.analyze OR ai.ask) AND doc.read; Active MEMBER/SENDER granted explicit operation; ORG_ADMIN not implicit content read
- recordCandidateReview: ai.metadata.review and source ACL / relevant draft review; Authorized human reviewer, never AI worker or recipient by default
- askOneAuthorizedSnapshot: doc.read + ai.ask; Active MEMBER/SENDER granted explicit operation; ORG_ADMIN not implicit content read

## Layout regions / components

- AppShell Breadcrumb title, status, VersionSelector
- PDFViewer + PDFPageNavigator + watermark indicator
- Info sidebar hash/version size/page count + ACL tab, download/upload new version
- P0 AI panel summary/extract/chat citations and review; P1 OCR/meta/grants
- P2 custody delegated completed envelope separate

## ASCII wireframe

```text

[Back] [Tên tài liệu] [Version ▼] [Download]
[Thumbnails] | [PDF canvas] | [Info/AI/ACL tabs]
             | page, zoom     | [citations]

```

## Data inventory

- {"field": "documentId/title/status/currentVersion/rowVersion/updatedAt/folderId", "origin": "getDocument; chỉ projection DTO được phép"}
- {"field": "documentId/capabilities/source", "origin": "getDocumentEffectiveAccess; chỉ projection DTO được phép"}
- {"field": "items/nextCursor", "origin": "listDocumentVersions; chỉ projection DTO được phép"}
- {"field": "version/pages/canDownload", "origin": "getDocumentVersion; chỉ projection DTO được phép"}
- {"field": "url/expiresAt/sourceSha256/servedSha256/watermarked", "origin": "issueDocumentViewHandle; chỉ projection DTO được phép"}
- {"field": "uploadId/state/expiresAt/maxSizeBytes/allowedMime/uploadUrl/completedVersion/failureCode", "origin": "createDocumentUpload; chỉ projection DTO được phép"}
- {"field": "uploadId/state/expiresAt/maxSizeBytes/allowedMime/uploadUrl/completedVersion/failureCode", "origin": "putDocumentUploadBytes; chỉ projection DTO được phép"}
- {"field": "uploadId/state/expiresAt/maxSizeBytes/allowedMime/uploadUrl/completedVersion/failureCode", "origin": "completeDocumentUpload; chỉ projection DTO được phép"}
- {"field": "uploadId/state/expiresAt/maxSizeBytes/allowedMime/uploadUrl/completedVersion/failureCode", "origin": "getDocumentUpload; chỉ projection DTO được phép"}
- {"field": "uploadId/state/expiresAt/maxSizeBytes/allowedMime/uploadUrl/completedVersion/failureCode", "origin": "cancelDocumentUpload; chỉ projection DTO được phép"}
- {"field": "documentId/title/status/currentVersion/rowVersion/updatedAt/folderId", "origin": "patchDocumentMetadata; chỉ projection DTO được phép"}
- {"field": "documentId/title/status/currentVersion/rowVersion/updatedAt/folderId", "origin": "setDocumentLifecycle; chỉ projection DTO được phép"}
- {"field": "items/nextCursor", "origin": "listDocumentGrants; chỉ projection DTO được phép"}
- {"field": "grantId/granteeUserId/revokedAt", "origin": "grantDocumentAccess; chỉ projection DTO được phép"}
- {"field": "grantId/revokedAt", "origin": "revokeDocumentAccess; chỉ projection DTO được phép"}
- {"field": "scopeId/documentVersionId/artifactId/sha256/kind/physicalPages/byteLength/readiness", "origin": "resolveIntelSourceScope; chỉ projection DTO được phép"}
- {"field": "scopeId/documentVersionId/artifactId/sha256/kind/physicalPages/byteLength/readiness", "origin": "getIntelSourceScope; chỉ projection DTO được phép"}
- {"field": "jobId/state/scopeId/errorCode/retryable", "origin": "enqueueNativeParse; chỉ projection DTO được phép"}
- {"field": "jobId/state/scopeId/errorCode/retryable", "origin": "enqueueLocalOcr; chỉ projection DTO được phép"}
- {"field": "jobId/state/scopeId/errorCode/retryable", "origin": "readIntelJob; chỉ projection DTO được phép"}
- {"field": "jobId/state/scopeId/errorCode/retryable", "origin": "retryIntelJob; chỉ projection DTO được phép"}
- {"field": "jobId/state/scopeId/errorCode/retryable", "origin": "cancelIntelJob; chỉ projection DTO được phép"}
- {"field": "scopeId/sha256/physicalPage/status/text/extractionId", "origin": "readAuthorizedPageText; chỉ projection DTO được phép"}
- {"field": "jobId/state/scopeId/errorCode/retryable", "origin": "enqueueSummaryAndExtract; chỉ projection DTO được phép"}
- {"field": "analysisId/mode/state/scopeIds/claims/fields/modelVersion/proposals", "origin": "readIntelAnalysis; chỉ projection DTO được phép"}
- {"field": "reviewDecisionId/candidateId/decisionNo/decision/provenanceKind", "origin": "recordCandidateReview; chỉ projection DTO được phép"}
- {"field": "status/scopes/claims/noticeCode/canonicalStatusSources", "origin": "askOneAuthorizedSnapshot; chỉ projection DTO được phép"}
- {"field": "screen state, focus, pending action, validation, filters; không thay domain state", "origin": "UI transient"}

## Browser API mapping — current S01 only
No mounted contract for this roadmap screen. Define minimal API at relevant slice; previous D04 candidates in historical snapshot.

## Interactions

- Load doc + effective access → allowed versions; select exact version then getDocumentVersion and issueDocumentViewHandle purpose; refetch expired handle, watermark notice and distinct source/served hash
- Upload replacement as new version with expectedCurrentVersionId; never patch old bytes
- P0 AI resolveIntelSourceScope exact doc/version, parse → summary/extract or authorized single-snapshot Q&A; click citation opens matching page; accept/reject extracted candidate review does not rewrite original
- S03 minimal grant/revoke/access matrix under F03-04, server capability + effective ACL; revoke hides unauthorized content. P1 F05-05 richer management and archive/restore reuse same policy/command; archive is not revocation.
- Compare S13 P2; create envelope using selected allowed version S15

## Form validation and state guards

- Version AVAILABLE, page count/dimensions; download canDownload + purpose; doc rowVersion for writes
- Hash not equivalent signature proof; AI uncertain display citation + unsupported/failed states
- No version switch without resetting AI context and in-flight response

## States

- **loading:** Skeleton viewer/info, separate AI job loading
- **empty:** No text/extraction; OCR P1 or manual reading
- **error:** PDF rendering failure, quarantined/version revoked, parse denied; clear pane
- **success:** Exact version loaded and successful metadata/AI review
- **disabled:** No download/AI/ACL action unless explicitly allowed
- **conditional:** P0 native parse/Q&A exact source; P1 OCR/ACL/metadata; P2 compare

## Responsive behavior

PDF viewport with pinch zoom; side tabs become bottom sheet on tablet/mobile; keyboard document paging; no simultaneous narrow panes.

## Accessibility

Accessible PDF navigation and fallback extracted text when authorized; keyboard citation link; no color-only pass status.

## Security surface

- Recheck ACL per version/page/handle; transient URLs not log/cache; AI ACL, tenant and snapshot binding, no secrets and no AI write; signed revisions immutable.

## Review amendments / unresolved decisions

No screen-specific review override; shared D03 review/gates apply.

## Acceptance criteria (proposed, NOT_RUN)

- UIAC-S12-01: Switched version cancels old AI result; citations open correct page/source — NOT_RUN

- UIAC-S12-02: canDownload false hides/disallows download — NOT_RUN

- UIAC-S12-03: Revoked access clears viewer, page text and AI content — NOT_RUN

- UIAC-S12-04: Upload immutable new version and preserves older version. — NOT_RUN

## Source basis (static, observation, proposed)

- Tài liệu chính thức DocuSign eSignature: https://www.docusign.com/products/electronic-signature/features (khảo sát tính năng, không xác nhận UI live). D01 ghi nhận screenshot editor/PDF và AI side panel; không trực tiếp thấy screenshot trong lượt D04.
- D03 screens/S12_chi-tiet-document/spec.md và registry API/feature; wireframe đề xuất TrustSign, chưa triển khai/test.

## OPEN / scope notes

- OPEN: F03-07 custody is completed envelope transfer (S37/S19), not document transfer; F05-09 exact watermark policy depends purpose DTO. No direct signed PDF mutation.
- F03-04 → getDocumentEffectiveAccess
- F03-07 OPEN: chưa có browser operation phù hợp vai trò màn hình; read/navigate hoặc chờ đặc tả.
- F05-03 → getDocument, listDocumentVersions, getDocumentVersion, issueDocumentViewHandle
- F05-04 → listDocumentVersions, getDocumentVersion, createDocumentUpload, putDocumentUploadBytes, completeDocumentUpload, getDocumentUpload, cancelDocumentUpload
- F05-05 → patchDocumentMetadata, setDocumentLifecycle, listDocumentGrants, grantDocumentAccess, revokeDocumentAccess
- F05-06 → completeDocumentUpload, getDocumentUpload
- F05-09 → issueDocumentViewHandle
- F15-01 → resolveIntelSourceScope, getIntelSourceScope, enqueueNativeParse, readIntelJob, retryIntelJob, cancelIntelJob, readAuthorizedPageText
- F15-02 → enqueueLocalOcr, readIntelJob, retryIntelJob, readAuthorizedPageText
- F15-03 → readIntelJob, retryIntelJob, enqueueSummaryAndExtract, readIntelAnalysis, recordCandidateReview
- F16-01 → resolveIntelSourceScope, getIntelSourceScope, readAuthorizedPageText, askOneAuthorizedSnapshot

No claim actual UI rendered or tested, no Stitch call. D04 design tokens [canonical JSON](../../system/design-tokens.json).

[AI local data policy and release gate](../../system/ai-rag.md#release-boundary-dec-07) governs this feature/screen. Demo and PoCs synthetic-only; approved local product path accepts eligible new uploads and freeform questions; no automatic hosted fallback.
