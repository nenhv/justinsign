# F15-04 — So sánh nội dung giữa hai phiên bản

<!-- BEGIN FEATURE CONTEXT -->
Rank 103 · M15 Document Intelligence · P2 · Slice S09 · [LOGICAL](../../system/implementation-status.md#design-readiness)

- Phụ thuộc F15-01 · [gate](../../system/vertical-slices.md) P09 · [support](../../system/dependency-graph.md) —
- [BR](../../system/business-rules.md) BR-19, BR-20, BR-21, BR-AI-01, BR-AI-02, BR-AI-03, BR-AI-04, BR-AI-05, BR-AI-06, BR-AI-07, BR-AI-08 · [Security](../../system/security-invariants.md) SEC-02, SEC-03, SEC-12, SEC-13 · [quyền](../../system/permissions.md) · [WF-19](../../flows/WF-19_ai-truoc-ky-m15-m16.md)
- [Mô hình logic](../../system/domain-model.md#logical-erd) · BE dự kiến apps/api/src/modules/intelligence/, Specialized trust/local-analysis boundary: exact existing or proposed path resolved at activation. Chưa mở DDL, HTTP mới hoặc code cho toàn feature.
<!-- END FEATURE CONTEXT -->

## Quyết định nghiệp vụ

- Chủ thể và quyền: Người phân tích có quyền đọc cả hai phiên bản trong tenant.
- Lệnh và dữ liệu: M15 · compareVersions(left, right) trả DiffReport ghim hai hash, trang và chiều so sánh.
- Chuyển trạng thái: Sinh báo cáo dẫn xuất chỉ đọc, đánh dấu vùng không ánh xạ được.
- Từ chối: Mất một grant trước trả kết quả thì hủy cả diff và snippet.
- Cần chốt: Cách ghép đoạn khi đổi thứ tự trang hoặc native parse thiếu chữ.

## Kịch bản nghiệp vụ

- Giá trị: thấy khác biệt trước khi gửi lại, không thay thế kiểm chứng chữ ký/PDF revision. Actor/quyền MEMBER/SENDER đọc cả v1,v2 và ai.analyze. Điều kiện hai snapshots được phép, text đã sẵn.
- Luồng: chọn v1/v2 → xác thực cả hai → diff đoạn/trang, highlight thay đổi về số ngày/số tiền, AI giải thích tùy chọn có hai nguồn → người đọc xem từng bản. Thay thế: user bỏ AI, chỉ xem diff text. Ngoại lệ: OCR/page shift gây mapping không chắc chắn, đánh dấu unaligned; mất quyền một bản → từ chối toàn bộ so sánh.
- Hậu điều kiện report chỉ đọc với cặp version/hash, không sửa tài liệu; BR-AI-01,02,03,04; dependency F15-01, M05 version. UI: Version Comparison.
- AC: (1) v1 30 ngày/v2 45 ngày hiện đúng hai nguồn; (2) không trả kết quả khi quyền v1 bị thu hồi; (3) không dùng kết quả so sánh để gắn nhãn chữ ký hợp lệ.

## Stable acceptance criteria
| AC ID | Kết quả cần quan sát | Phạm vi |
|---|---|---|
| AC-F15-04-01 | v1 30 ngày/v2 45 ngày hiện đúng hai nguồn | P2 proposed |
| AC-F15-04-02 | không trả kết quả khi quyền v1 bị thu hồi | P2 proposed |
| AC-F15-04-03 | không dùng kết quả so sánh để gắn nhãn chữ ký hợp lệ. | P2 proposed |

## Backend logical implementation (activation-gated)

**Candidate flow only.** Freeze concrete schema/API and runtime limits after applicable slice gate; follow existing dependency order and [AI/RAG contract](../../system/ai-rag.md). All proofs NOT_RUN.

- **Compare:** receive explicit left/right immutable document-version references (not latest aliases), same tenant, authorized read + ai.analyze over BOTH exact resources and selected derivative revisions. Verify server hashes, page coverage and available extraction; reject either inaccessible/version mismatch before reporting title/count. Do not infer left/right order from filenames, date or hashes.
- **Logic:** deterministic normalized text/span diff first, then map each addition/deletion/replacement to separate physical page/span evidence from both sides; align page shifts conservatively, flag UNALIGNED/PARTIAL when parser/OCR/geometry cannot match. Number/date/money changes stay literal source text with unit and direction (left to right). Optional local generator may explain validated difference IDs; discard invented citation or unsupported change and retain deterministic diff. No legal/risk/signature verdict.
- **Boundary/data:** read-only operation; optional bounded worker when document pair exceeds interactive budget, no durable result DB required unless retention case approved. Pin pair+hashes+parser config/normalization algorithm; no in-place version rewrite, no overlapping current alias. Recheck pair ACL/version visibility at publish/detail/export or return generic denied/stale and drop output. Return counts/diff only from allowed pair.
- **Tests:** AC-F15-04-01 synthetic 30 vs 45 days maps old/new exact pages, swapped order reverses diff; page shift uncertain flag; AC-F15-04-02 revoke either side mid-run denies all output; AC-F15-04-03 unsigned/signed indicators independent and unchanged, never label signature valid. NOT_RUN.

## Giao diện

<!-- BEGIN SCREEN CONTEXT -->
| Màn hình | Route | Operation thuộc vùng | Thiết kế |
| --- | --- | --- | --- |
| [Screen S13 · So sánh phiên bản](../../screens/S13_so-sanh-phien-ban/spec.md) | /w/:workspaceId/documents/:documentId/compare | Chưa mở | NOT_DESIGNED |
<!-- END SCREEN CONTEXT -->

## Ca kiểm thử

### Kiểm chứng với dữ liệu giả lập · NOT_RUN

- TC-F15-04-01 → AC-F15-04-01. Đảo v1 30 ngày và v2 45 ngày khi gọi so sánh. So hai nguồn và dấu thay đổi, không sửa version.
- TC-F15-04-02 → AC-F15-04-02. Thu hồi v1 sau tính diff. Kiểm response không chứa phần so sánh, tiêu đề hay số thay đổi.
- TC-F15-04-03 → AC-F15-04-03. So PDF có chữ ký với v2. Đối chiếu report không có kết luận validate hay ghi trạng thái chữ ký.
