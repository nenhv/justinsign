# F15-01 — Trích văn bản PDF theo trang

<!-- BEGIN FEATURE CONTEXT -->
Rank 40 · M15 Document Intelligence · P0 · Slice S08 · [DETAILED](../../system/implementation-status.md#design-readiness)

- Phụ thuộc F03-04, F05-01, F05-03 · [gate](../../system/vertical-slices.md) P08 · [support](../../system/dependency-graph.md) local_data_activation_policy
- [BR](../../system/business-rules.md) BR-19, BR-20, BR-AI-01, BR-AI-02, BR-AI-03, BR-AI-04, BR-AI-05, BR-AI-06, BR-AI-07, BR-AI-08 · [Security](../../system/security-invariants.md) SEC-02, SEC-03, SEC-12, SEC-13 · [quyền](../../system/permissions.md) · [WF-19](../../flows/WF-19_ai-truoc-ky-m15-m16.md)
- [Mô hình logic](../../system/domain-model.md#logical-erd) · BE dự kiến apps/api/src/modules/intelligence/ingestion/, Specialized trust/local-analysis boundary: exact existing or proposed path resolved at activation. Chưa mở DDL, HTTP mới hoặc code cho toàn feature.
<!-- END FEATURE CONTEXT -->

## Quyết định nghiệp vụ

- Chủ thể và quyền: Thành viên có quyền đọc đúng phiên bản và ai.analyze, chính sách local đang bật.
- Lệnh và dữ liệu: M15 · parseVersion(versionRef, hash, parserProfile) trả trạng thái, trang vật lý và span của ParseArtifact.
- Chuyển trạng thái: M05 cấp nguồn bất biến. Tách job theo tenant, bytes và cấu hình. Parse ngoài transaction, xác minh lại grant và CAS revision của job trước khi gắn READY hoặc PARTIAL.
- Từ chối: Sai hash, trang ẩn hoặc lớp chữ che khuất không dùng làm căn cứ. Timeout không đổi PDF, chỉ retry có giới hạn.
- Cần chốt: Trần CPU/RAM và thời gian giữ derivative theo profile P08.

## Kịch bản nghiệp vụ

**Phạm vi** · P0 native VN PDF 1–10 pages/10 MiB, exact SHA-256 preview bytes+source page/spans; OCR unsupported gracefully until P1 extension.

- Mô tả/giá trị: tạo text/index dẫn xuất theo trang đúng phiên bản PDF để tra cứu và AI; giữ nguyên bản gốc, tái lập vị trí trích dẫn.
- Actor/quyền: MEMBER/SENDER có document read + ai.analyze; worker được quyền đọc đúng snapshot, không có signing permission. Điều kiện: upload hợp lệ, phiên bản bất biến, workspace cho AI. 
- Luồng chính: chọn v → xác thực quyền/chính sách → QUEUED → trích text và ánh xạ page → READY hoặc PARTIAL; lưu hash/version/parser và chất lượng. Thay thế: reparse trong giới hạn; chỉ tái dùng artifact immutable nếu được giữ, exact source/config và current ACL hợp lệ. Không cần persistent index/cache hoặc vector DB. Nếu lỗi cho retry có quyền. Ngoại lệ: encrypted, hỏng, thiếu text, giới hạn dung lượng, parser timeout → FAILED/PARTIAL, thông báo rõ; không sinh đoán.
- Hậu điều kiện: bản dẫn xuất có nguồn hoặc lỗi mô tả được; không sửa file, không bắt buộc hoàn thành AI để gửi/ký.
- Quy tắc: BR-AI-01,02,04,07,08. Dependency: M05 document/version; policy workspace; job trạng thái; F15-01 trước Q&A. UI: Document Detail / AI Analysis (trạng thái, thử lại).
- AC: (1) PDF hai trang với số khác nhau trả text/trang đúng; (2) upload v2 không tái dùng chunk v1 dưới nhãn v2; (3) người ngoài ACL không tạo/đọc job; (4) lỗi parser vẫn xem/ký PDF gốc nếu hợp lệ.

## Stable acceptance criteria
| AC ID | Kết quả cần quan sát | Phạm vi |
|---|---|---|
| AC-F15-01-01 | PDF hai trang với số khác nhau trả text/trang đúng | P0 slice; phase expanded AC review |
| AC-F15-01-02 | upload v2 không tái dùng chunk v1 dưới nhãn v2 | P0 slice; phase expanded AC review |
| AC-F15-01-03 | người ngoài ACL không tạo/đọc job | P0 slice; phase expanded AC review |
| AC-F15-01-04 | lỗi parser vẫn xem/ký PDF gốc nếu hợp lệ. | P0 slice; phase expanded AC review |

## D05 data profile clarification
[AI local data policy and release gate](../../system/ai-rag.md#release-boundary-dec-07) governs this feature/screen. Demo and PoCs synthetic-only; approved local product path accepts eligible new uploads and freeform questions; no automatic hosted fallback.

## Logical implementation context

### Intent and acceptance linkage
- Capability: Parse exact bounded, authorized native PDF to page-labeled text.

### Decision logic and guard
Check live ACL and local-only workspace policy, exact authorized immutable version/hash, page/size bounds and synthetic demo/testing policy. Real sensitive upload activation separate gate; no automatic external fallback. Parser least privilege and isolation.

### Request, state and data flow
1. Resolve actor, authoritative resource version/state, permission and scope from server; validate inputs and relevant current policy (not UI authority).
2. Read exact bytes, preserve one-based pages/spans/source digest, no signed PDF mutation. Logical page/chunk manifest can be rebuilt and ranked in memory; persist minimal scoped provenance only as needed for review/citation. Store/render only results correlated to version and current authorized policy; parse failure/partial explicit. Recheck rights before output, stale/revoked discard; no need to freeze storage until active.
3. Show parse state READY/PARTIAL/failed and available pages, retry current version; AI failure never blocks valid signing. Native PDF only initial slice, OCR later.
4. Failure path must not publish a transition or expose forbidden resource facts; show bounded safe result. Evaluate stale inputs explicitly. Verify exact state/effect inside relevant owner boundary.

### Failure/edge verification and user story
Two synthetic pages distinct text and page identity; v2 cannot reuse v1 as v2; forbidden ACL no hit/job metadata; parser failure original unaffected; egress disabled.


## Slice S08 activation and implementation sequence (proposed, NOT_RUN)
**Gate:** P08; **AC:** AC-F15-01-01, AC-F15-01-02, AC-F15-01-03, AC-F15-01-04. No implementation until prerequisite minimum capabilities and mandatory PoC evidence.

| Task | Target / observable result | Verification |
|---|---|---|
| F15-01-A | Inspect actual source, current scope/permissions, compare dependencies; record P08 proof and selected logical design. | Reconciled plan/paths, no future physical contracts. |
| F15-01-B | Parse exact bounded, authorized native PDF to page-labeled text. Freeze only needed current-slice contracts and add owner guard/command. | Real positive and denial/validation test per technical spec. |
| F15-01-C | Implement transaction/state transitions and relevant integrations; validate fault/retry/revocation behavior without speculative infrastructure. | Two synthetic pages distinct text and page identity; v2 cannot reuse v1 as v2; forbidden ACL no hit/job metadata; parser failure original unaffected; egress disabled. |
| F15-01-D | Wire only applicable approved UI/real API or worker boundary; demonstrate expected state/errors and update docs from actual code. | AC-F15-01-01, AC-F15-01-02, AC-F15-01-03, AC-F15-01-04; actual integration and browser/technical evidence, no mock completion. |

## Giao diện

<!-- BEGIN SCREEN CONTEXT -->
| Màn hình | Route | Operation thuộc vùng | Thiết kế |
| --- | --- | --- | --- |
| [Screen S11 · Kho tài liệu](../../screens/S11_kho-tai-lieu/spec.md) | /w/:workspaceId/documents | Chưa mở | NOT_DESIGNED |
| [Screen S12 · Chi tiết Document](../../screens/S12_chi-tiet-document/spec.md) | /w/:workspaceId/documents/:documentId | Chưa mở | NOT_DESIGNED |
<!-- END SCREEN CONTEXT -->

## Ca kiểm thử

### Kiểm chứng với dữ liệu giả lập · NOT_RUN

- TC-F15-01-01 → AC-F15-01-01. Parse PDF có hai số 15 và 25 ở trang 1 và 2. Đối chiếu span với renderer, không đảo trang hoặc thay hash gốc.
- TC-F15-01-02 → AC-F15-01-02. Đổi v1 sang v2 khi job v1 chưa xong. So nguồn trong kho derivative, không có chunk v1 gắn v2.
- TC-F15-01-03 → AC-F15-01-03. B ngoài ACL gọi tạo và đọc job của A. Đối chiếu response và hàng đợi, không lộ trạng thái hay tạo job.
- TC-F15-01-04 → AC-F15-01-04. Ép parser timeout rồi đọc bản gốc với cùng ACL. Kiểm tra trạng thái lỗi, digest không đổi và luồng ký không phụ thuộc job.
