# F15-02 — OCR dự phòng

<!-- BEGIN FEATURE CONTEXT -->
Rank 73 · M15 Document Intelligence · P1 · Slice S09 · [LOGICAL](../../system/implementation-status.md#design-readiness)

- Phụ thuộc F15-01 · [gate](../../system/vertical-slices.md) P09 · [support](../../system/dependency-graph.md) —
- [BR](../../system/business-rules.md) BR-05, BR-19, BR-20, BR-AI-01, BR-AI-02, BR-AI-03, BR-AI-04, BR-AI-05, BR-AI-06, BR-AI-07, BR-AI-08 · [Security](../../system/security-invariants.md) SEC-02, SEC-03, SEC-12, SEC-13 · [quyền](../../system/permissions.md) · [WF-19](../../flows/WF-19_ai-truoc-ky-m15-m16.md)
- [Mô hình logic](../../system/domain-model.md#logical-erd) · BE dự kiến apps/api/src/modules/intelligence/, Specialized trust/local-analysis boundary: exact existing or proposed path resolved at activation. Chưa mở DDL, HTTP mới hoặc code cho toàn feature.
<!-- END FEATURE CONTEXT -->

## Quyết định nghiệp vụ

- Chủ thể và quyền: Người có ai.analyze và quyền đọc các trang thiếu text sau native parse.
- Lệnh và dữ liệu: M15 · StartOcr trên danh sách trang của bản dẫn xuất, giữ phương pháp và độ tin cậy trong OCRArtifact.
- Chuyển trạng thái: Gắn kết quả vào đúng trang, lưu riêng nguồn native và OCR, chuyển PARTIAL nếu có trang không đọc được.
- Từ chối: Trang ngoài PDF, lặp hoặc vượt giới hạn bị chặn trước OCR.
- Cần chốt: Ngưỡng chất lượng tiếng Việt dưới đó chỉ cho đọc thủ công.

## Kịch bản nghiệp vụ

- Giá trị: hỗ trợ PDF scan tiếng Việt; không đưa OCR vào đường ký bắt buộc. Actor/quyền: MEMBER/SENDER có ai.analyze và worker bị giới hạn đúng snapshot. Điều kiện: F15-01 báo trang thiếu text hoặc scan, tài liệu không bị khóa AI.
- Luồng: người dùng chọn OCR khi cần / hệ thống gợi ý → OCR trên trang cần thiết → lưu text, page mapping, phương pháp OCR, cờ cần review → tạo artifact. Thay thế: giữ cả native text lẫn OCR khi cần so sánh, không gộp nội dung lặp. Ngoại lệ: ảnh nhòe, OCR lỗi, trang thiếu → PARTIAL/FAILED và đánh dấu trang không đọc được.
- Hậu điều kiện: OCR chỉ dẫn xuất; chính sách hạn chế ký không đổi. Quy tắc/quyền: BR-AI-01,02,03,04,07; giới hạn trang/dung lượng, không ghi text nhạy cảm vào log. Dependency F15-01. UI: Document Detail, AI Analysis.
- AC: (1) trang scan có dữ liệu tiếng Việt tạo đoạn trích đúng trang trên fixture; (2) trang nhòe phải có cảnh báo/abstain, không tự cam kết giá trị; (3) hash PDF trước/sau OCR không đổi; (4) từ chối file vượt cấu hình.

## Stable acceptance criteria
| AC ID | Kết quả cần quan sát | Phạm vi |
|---|---|---|
| AC-F15-02-01 | trang scan có dữ liệu tiếng Việt tạo đoạn trích đúng trang trên fixture | P1 proposed |
| AC-F15-02-02 | trang nhòe phải có cảnh báo/abstain, không tự cam kết giá trị | P1 proposed |
| AC-F15-02-03 | hash PDF trước/sau OCR không đổi | P1 proposed |
| AC-F15-02-04 | từ chối file vượt cấu hình. | P1 proposed |

## Backend logical implementation (activation-gated)

**Candidate flow only.** Freeze concrete schema/API and runtime limits after applicable slice gate; follow existing dependency order and [AI/RAG contract](../../system/ai-rag.md). All proofs NOT_RUN.

- **Command/guards:** StartOcr(sourceRef, selectedPhysicalPages, expectedDerivativeRef) accepts only authorized immutable source/hash (M05 or assigned source policy), ai.analyze and workspace AI release; check live membership + document/assignment ACL. Page selection unique positive indices ≤ actual page count, only pages flagged missing/insufficient native text; explicit selection, configured page/pixel/decoded size/time/language limits. Reject stale source, corrupt/encrypted/unsupported input and oversized resource before dispatch.
- **Execution:** Core claims bounded local job with exact source, config and attempt fence; duplicate same source/config/request returns owned existing job only after ACL. Parser sandbox rasterizes each selected page and OCRs with no network/secrets; normalized physical page offsets, confidence/coverage and immutable input SHA preserved. Keep separate native/OCR provenance; choose one usable text representation per span, never count overlapping text twice. Low-confidence/unreadable pages → PARTIAL with uncertain span unavailable for claims, or FAILED if no usable page. Retry only failed pages under fresh authorization; new config/re-run creates new derivative, no mutation of PDF.
- **Publish/data:** Core checks job fence and live scope/hash before publishing derivative provenance and coverage; cancel/revoke discards unpublished text. Store only needed derivative/job references; no extra persistent image cache or OCR-specific queue. AI idle/unavailable doesn't gate signing. DTO projection page status/readable text only after ACL, never raw temp path.
- **Tests:** AC-F15-02-01 Vietnamese synthetic one-page scan expected text/page; AC-F15-02-02 blurred page abstain/mark PARTIAL, AC-F15-02-03 SHA256 before/after identical; AC-F15-02-04 corrupt/pixel-overflow/oversized rejected before worker. Concurrent duplicate claims and revoke during OCR cannot publish second/stale artifact. NOT_RUN.

## Giao diện

<!-- BEGIN SCREEN CONTEXT -->
| Màn hình | Route | Operation thuộc vùng | Thiết kế |
| --- | --- | --- | --- |
| [Screen S11 · Kho tài liệu](../../screens/S11_kho-tai-lieu/spec.md) | /w/:workspaceId/documents | Chưa mở | NOT_DESIGNED |
| [Screen S12 · Chi tiết Document](../../screens/S12_chi-tiet-document/spec.md) | /w/:workspaceId/documents/:documentId | Chưa mở | NOT_DESIGNED |
<!-- END SCREEN CONTEXT -->

## Ca kiểm thử

### Kiểm chứng với dữ liệu giả lập · NOT_RUN

- TC-F15-02-01 → AC-F15-02-01. OCR trang scan tiếng Việt ở trang 3. So câu mẫu và số trang với ảnh gốc.
- TC-F15-02-02 → AC-F15-02-02. Làm nhòe số tiền ở trang 3. Kiểm phần trả lời, phải cảnh báo và không khẳng định số tiền.
- TC-F15-02-03 → AC-F15-02-03. Chạy lại OCR, so SHA-256 của PDF trước và sau, chỉ derivative thay đổi.
- TC-F15-02-04 → AC-F15-02-04. Nộp nhiều hơn giới hạn một trang. Kiểm không tạo job OCR.
