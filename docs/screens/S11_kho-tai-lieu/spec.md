# S11 — Kho tài liệu

> D05: UI pattern retained; only active S01 operation IDs in current OpenAPI are contract candidates. Future regions/endpoints are roadmap illustrations, not frozen implementation.

**Status:** D04 PROPOSED, NOT_RENDERED, not READY_FOR_IMPLEMENTATION. **Route:** /w/:workspaceId/documents. Frontend only, not API route.

**Actor:** Member/sender, organization admin only with explicit ACL

**Purpose:** Repository tài liệu và version nguồn; upload an toàn trước khi tạo envelope.

**Phase:** - **P0:** ["F05-01", "F05-02", "F15-01"]
- **P1:** ["F05-05", "F05-06", "F05-08", "F15-02", "F17-04"]
- **P2:** ["F16-03"]
- **P3:** ["F05-07"]

**Related features:** [F05-01](../../features/F05-01_tai-len-pdf-va-tao-documentversion-dau-tien/technical-spec.md), [F05-02](../../features/F05-02_danh-sach-tim-kiem-va-to-chuc-tai-lieu/technical-spec.md), [F05-05](../../features/F05-05_chia-se-noi-bo-quyen-truy-cap-va-luu-tru/technical-spec.md), [F05-06](../../features/F05-06_import-nhieu-dinh-dang-va-chuyen-sang-pdf/technical-spec.md), [F05-07](../../features/F05-07_import-tai-lieu-tu-kho-ngoai-co-quyen/technical-spec.md), [F05-08](../../features/F05-08_thung-rac-logic-khoi-phuc-va-chinh-sach-an/technical-spec.md), [F15-01](../../features/F15-01_trich-van-ban-pdf-theo-trang/technical-spec.md), [F15-02](../../features/F15-02_ocr-du-phong/technical-spec.md), [F16-03](../../features/F16-03_tim-kiem-ngu-nghia-tren-kho-duoc-phep/technical-spec.md), [F17-04](../../features/F17-04_import-hop-dong-da-thuc-hien-tu-ben-ngoai-duplicate-ingestion/technical-spec.md)

**Related workflows:** [WF-05](../../flows/WF-05_upload-quan-tai-lieu-m05.md), [WF-06](../../flows/WF-06_tao-envelope-nhieu-tai-lieu-m06.md), [WF-19](../../flows/WF-19_ai-truoc-ky-m15-m16.md), [WF-21](../../flows/WF-21_q-a-kho-m16-m17.md), [WF-28](../../flows/WF-28_dashboard-quyen-truy-cap-va-tim-kiem-m03-m04-m05-m17.md), [WF-29](../../flows/WF-29_import-normalize.md), [WF-35](../../flows/WF-35_report-export-archive-retention.md), [WF-36](../../flows/WF-36_external-adapter.md), [WF-52](../../flows/WF-52_legacy-agreement-ingestion.md)

## Permissions and access boundary

- listDocuments: document.read; MEMBER or scoped SENDER/delegate
- createDocumentUpload: document.create or document.edit; MEMBER or scoped SENDER/delegate
- putDocumentUploadBytes: document.create/edit + upload ownership; session uploader
- completeDocumentUpload: document.create/edit; MEMBER or scoped SENDER/delegate
- getDocumentUpload: document.create/edit; MEMBER or scoped SENDER/delegate
- cancelDocumentUpload: document.create/edit; MEMBER or scoped SENDER/delegate
- getDocument: document.read; MEMBER or scoped SENDER/delegate
- patchDocumentMetadata: document.edit; MEMBER or scoped SENDER/delegate
- setDocumentLifecycle: document.archive or document.restore; MEMBER or scoped SENDER/delegate
- listDocumentFolders: document.read; MEMBER or scoped SENDER/delegate
- createDocumentFolder: document.create; MEMBER or scoped SENDER/delegate
- setDocumentTags: document.edit; MEMBER or scoped SENDER/delegate
- createDocumentTag: document.edit; MEMBER or scoped SENDER/delegate
- createDocumentConversion: document.create/edit; MEMBER or scoped SENDER/delegate
- getDocumentImportJob: document.read or document.import; MEMBER or scoped SENDER/delegate
- createConnectorDocumentImport: document.import + connector.use; MEMBER or scoped SENDER/delegate
- resolveIntelSourceScope: ai.analyze + doc.read; Active MEMBER/SENDER granted explicit operation; ORG_ADMIN not implicit content read
- enqueueNativeParse: ai.analyze + doc.read; Active MEMBER/SENDER granted explicit operation; ORG_ADMIN not implicit content read
- enqueueLocalOcr: ai.analyze + doc.read; Active MEMBER/SENDER granted explicit operation; ORG_ADMIN not implicit content read
- readIntelJob: ai.analyze + job.read; Active MEMBER/SENDER granted explicit operation; ORG_ADMIN not implicit content read
- retryIntelJob: ai.analyze + job.retry; Active MEMBER/SENDER granted explicit operation; ORG_ADMIN not implicit content read
- cancelIntelJob: ai.analyze + job.cancel; Active MEMBER/SENDER granted explicit operation; ORG_ADMIN not implicit content read
- searchAuthorizedDocumentSemantics: ai.search + doc.read; Active MEMBER/SENDER granted explicit operation; ORG_ADMIN not implicit content read
- createAgreementIngestion: agreement.import + doc.write and read; batch capability separate; Active MEMBER/SENDER granted explicit operation; ORG_ADMIN not implicit content read
- getAgreementIngestion: agreement.import + source ACL; Active MEMBER/SENDER granted explicit operation; ORG_ADMIN not implicit content read
- confirmExternalAgreementImport: agreement.import + source doc.write/read; Active MEMBER/SENDER granted explicit operation; ORG_ADMIN not implicit content read
- cancelAgreementIngestion: agreement.import + owner or delegated job manage; Active MEMBER/SENDER granted explicit operation; ORG_ADMIN not implicit content read

## Layout regions / components

- AppShell
- Breadcrumb folder, SearchBar, FilterPanel status/tag/folder, "+" FileUploader
- DataTable title/status/currentVersion/updatedAt; cursor
- P1 folder/tag/archive/OCR/import/conversion and agreement ingestion; P2 semantic search tab; P3 connector imports

## ASCII wireframe

```text

[Sidebar] Kho tài liệu [+ Upload]
[Search] [Status] [Folder P1] [Tag P1]
[Name | Status | Version | Updated | Actions]
[Upload progress drawer]

```

## Data inventory

- {"field": "items/nextCursor", "origin": "listDocuments; chỉ projection DTO được phép"}
- {"field": "uploadId/state/expiresAt/maxSizeBytes/allowedMime/uploadUrl/completedVersion/failureCode", "origin": "createDocumentUpload; chỉ projection DTO được phép"}
- {"field": "uploadId/state/expiresAt/maxSizeBytes/allowedMime/uploadUrl/completedVersion/failureCode", "origin": "putDocumentUploadBytes; chỉ projection DTO được phép"}
- {"field": "uploadId/state/expiresAt/maxSizeBytes/allowedMime/uploadUrl/completedVersion/failureCode", "origin": "completeDocumentUpload; chỉ projection DTO được phép"}
- {"field": "uploadId/state/expiresAt/maxSizeBytes/allowedMime/uploadUrl/completedVersion/failureCode", "origin": "getDocumentUpload; chỉ projection DTO được phép"}
- {"field": "uploadId/state/expiresAt/maxSizeBytes/allowedMime/uploadUrl/completedVersion/failureCode", "origin": "cancelDocumentUpload; chỉ projection DTO được phép"}
- {"field": "documentId/title/status/currentVersion/rowVersion/updatedAt/folderId", "origin": "getDocument; chỉ projection DTO được phép"}
- {"field": "documentId/title/status/currentVersion/rowVersion/updatedAt/folderId", "origin": "patchDocumentMetadata; chỉ projection DTO được phép"}
- {"field": "documentId/title/status/currentVersion/rowVersion/updatedAt/folderId", "origin": "setDocumentLifecycle; chỉ projection DTO được phép"}
- {"field": "items/nextCursor", "origin": "listDocumentFolders; chỉ projection DTO được phép"}
- {"field": "folderId/parentId/name", "origin": "createDocumentFolder; chỉ projection DTO được phép"}
- {"field": "documentId/tagIds/rowVersion", "origin": "setDocumentTags; chỉ projection DTO được phép"}
- {"field": "tagId/name", "origin": "createDocumentTag; chỉ projection DTO được phép"}
- {"field": "jobId/state/documentVersion/failureCode", "origin": "createDocumentConversion; chỉ projection DTO được phép"}
- {"field": "jobId/state/documentVersion/failureCode", "origin": "getDocumentImportJob; chỉ projection DTO được phép"}
- {"field": "jobId/state/documentVersion/failureCode", "origin": "createConnectorDocumentImport; chỉ projection DTO được phép"}
- {"field": "scopeId/documentVersionId/artifactId/sha256/kind/physicalPages/byteLength/readiness", "origin": "resolveIntelSourceScope; chỉ projection DTO được phép"}
- {"field": "jobId/state/scopeId/errorCode/retryable", "origin": "enqueueNativeParse; chỉ projection DTO được phép"}
- {"field": "jobId/state/scopeId/errorCode/retryable", "origin": "enqueueLocalOcr; chỉ projection DTO được phép"}
- {"field": "jobId/state/scopeId/errorCode/retryable", "origin": "readIntelJob; chỉ projection DTO được phép"}
- {"field": "jobId/state/scopeId/errorCode/retryable", "origin": "retryIntelJob; chỉ projection DTO được phép"}
- {"field": "jobId/state/scopeId/errorCode/retryable", "origin": "cancelIntelJob; chỉ projection DTO được phép"}
- {"field": "items/nextCursor", "origin": "searchAuthorizedDocumentSemantics; chỉ projection DTO được phép"}
- {"field": "ingestionJobId/state/items", "origin": "createAgreementIngestion; chỉ projection DTO được phép"}
- {"field": "jobId/state/items", "origin": "getAgreementIngestion; chỉ projection DTO được phép"}
- {"field": "recordId/origin/recordState/documentVersionId/artifactId/envelopeId/pdfRevisionId/sha256/sourceLabel/ingestedAt", "origin": "confirmExternalAgreementImport; chỉ projection DTO được phép"}
- {"field": "jobId/state", "origin": "cancelAgreementIngestion; chỉ projection DTO được phép"}
- {"field": "screen state, focus, pending action, validation, filters; không thay domain state", "origin": "UI transient"}

## Browser API mapping — current S01 only
No mounted contract for this roadmap screen. Define minimal API at relevant slice; previous D04 candidates in historical snapshot.

## Interactions

- Select PDF, local size/type hint → create upload; upload raw bytes authorized handle; complete then poll known upload; list refresh only completed AVAILABLE
- Select row → S12, create envelope S15 with permitted version
- P1 folder and tags state, archive confirmation, ingestion confirm exact artifact; conversion with job status
- P2 semantic search only explicit allowed scope, no unscoped indexing; P3 connector imports allowed only configured

## Form validation and state guards

- PDF P0 plus server MIME/size/quarantine; complete expectedSha256 if computed and server verifies; cancel not delete committed version
- Source projection cursor, no client-side filtering hidden rows
- Archive/trash retained references protected; source ACL for AI

## States

- **loading:** Skeleton table and progress drawer
- **empty:** No documents: choose upload or clear filters
- **error:** Upload interrupted/quarantined, stale cursor, forbidden; retry with server state
- **success:** Available version appears once
- **disabled:** File invalid, upload pending, access revoked
- **conditional:** Phase tabs and import/source controls gated

## Responsive behavior

Desktop table with scroll; mobile cards; file picker and progress drawer keyboard accessible.

## Accessibility

Label file selection/drop alternate; aria-live progress percent discretely; table headers and focus row.

## Security surface

- No signed artifact mutation, no direct storage URL permanent; backend content scan; no public AI data exposure; tenant-scoped caches and scoped cursor.

## Review amendments / unresolved decisions

No screen-specific review override; shared D03 review/gates apply.

## Acceptance criteria (proposed, NOT_RUN)

- UIAC-S11-01: Uploading unsupported PDF fails without selectable doc — NOT_RUN

- UIAC-S11-02: Cancel upload stops pending not committed source; poll then reload state — NOT_RUN

- UIAC-S11-03: Semantic search P2 never enabled in P0; denied workspace shows no counts. — NOT_RUN

## Source basis (static, observation, proposed)

- Tài liệu chính thức DocuSign eSignature: https://www.docusign.com/products/electronic-signature/features (khảo sát tính năng, không xác nhận UI live). D01 static pins (không test): Documenso UXS01 https://github.com/documenso/documenso/blob/1af80278910157ec04783552cfeafd2ce017fbad/apps/remix/app/components/general/app-nav-desktop.tsx#L30-L108 (nav/team), UXS04 https://github.com/documenso/documenso/blob/1af80278910157ec04783552cfeafd2ce017fbad/apps/remix/app/components/general/document/document-page-view-recipients.tsx#L48-L231 (recipient status); multi-PDF official docs https://github.com/documenso/documenso/blob/main/apps/docs/content/docs/developers/api/documents.mdx.
- D03 screens/S11_kho-tai-lieu/spec.md và registry API/feature; wireframe đề xuất TrustSign, chưa triển khai/test.

## OPEN / scope notes

- OPEN: F17-04 agreement ingestion via dedicated feature screen may use S11 launch only. Tag/folder phase only; ACL grants on S12. Native parse job state may be known from job request; no invented document AI status column if DTO absent.
- F05-01 → createDocumentUpload, putDocumentUploadBytes, completeDocumentUpload, getDocumentUpload, cancelDocumentUpload
- F05-02 → listDocuments, getDocument, patchDocumentMetadata, listDocumentFolders, createDocumentFolder, setDocumentTags, createDocumentTag
- F05-05 → listDocuments, patchDocumentMetadata, setDocumentLifecycle
- F05-06 → completeDocumentUpload, getDocumentUpload, createDocumentConversion, getDocumentImportJob
- F05-07 → getDocumentImportJob, createConnectorDocumentImport
- F05-08 → listDocuments, setDocumentLifecycle
- F15-01 → resolveIntelSourceScope, enqueueNativeParse, readIntelJob, retryIntelJob, cancelIntelJob
- F15-02 → enqueueLocalOcr, readIntelJob, retryIntelJob
- F16-03 → searchAuthorizedDocumentSemantics
- F17-04 → createAgreementIngestion, getAgreementIngestion, confirmExternalAgreementImport, cancelAgreementIngestion

No claim actual UI rendered or tested, no Stitch call. D04 design tokens [canonical JSON](../../system/design-tokens.json).

AI is future S08 optional; TrustSign hỗ trợ AI xử lý nội bộ PDF do người dùng tải lên, một snapshot có quyền truy cập, theo đúng hash và phiên bản, native PDF tiếng Việt 1–10 trang ≤10 MiB ở P0. Phạm vi demo/benchmark/kiểm thử chính thức vẫn dùng fixture và danh tính synthetic, không dùng tài liệu/PII thật trong benchmark, ảnh chụp, docs hoặc log. Khả năng xử lý upload thực tế được đặc tả và kiểm thử bằng PDF synthetic mới đi qua luồng upload thông thường. Chỉ kích hoạt Local AI cho dữ liệu thật phù hợp sau khi duyệt phạm vi dữ liệu, policy vận hành và kiểm thử bảo mật/quyền riêng tư; dữ liệu thật nhạy cảm chưa được mặc định chấp thuận. Khi LOCAL_UPLOADS_APPROVED đã kích hoạt, PDF hợp lệ do người dùng tải lên và câu hỏi tự do trong giới hạn không cần trùng fixture/hash/câu hỏi benchmark. Quyền truy cập, exact version, opt-in và quota vẫn bắt buộc. Hosted API chỉ dành cho fixture đúng hash và câu hỏi/context synthetic được phê duyệt riêng về provider/data/budget; tuyệt đối không gửi tài liệu, prompt, embedding, excerpt, PII thật hoặc dữ liệu nhạy cảm ra provider, không tự fallback. AI chỉ đọc/phân tích/đề xuất, không ký, gửi mail, sửa PDF/ACL/workflow hoặc đưa kết luận pháp lý; lỗi AI không chặn ký.
