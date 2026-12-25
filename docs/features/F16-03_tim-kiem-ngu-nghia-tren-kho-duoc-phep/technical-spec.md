# F16-03 — Tìm kiếm ngữ nghĩa trên kho được phép

<!-- BEGIN FEATURE CONTEXT -->
Rank 106 · M16 AI Assistant · P2 · Slice S09 · [LOGICAL](../../system/implementation-status.md#design-readiness)

- Phụ thuộc F15-01 · [gate](../../system/vertical-slices.md) P09 · [support](../../system/dependency-graph.md) —
- [BR](../../system/business-rules.md) BR-19, BR-20, BR-25, BR-AI-01, BR-AI-02, BR-AI-03, BR-AI-04, BR-AI-05, BR-AI-06, BR-AI-07, BR-AI-08 · [Security](../../system/security-invariants.md) SEC-02, SEC-03, SEC-12, SEC-13 · [quyền](../../system/permissions.md) · [WF-21](../../flows/WF-21_q-a-kho-m16-m17.md)
- [Mô hình logic](../../system/domain-model.md#logical-erd) · BE dự kiến apps/api/src/modules/assistant/, Specialized trust/local-analysis boundary: exact existing or proposed path resolved at activation. Chưa mở DDL, HTTP mới hoặc code cho toàn feature.
<!-- END FEATURE CONTEXT -->

## Quyết định nghiệp vụ

- Chủ thể và quyền: Thành viên có ai.search cùng quyền đọc từng phiên bản trong workspace.
- Lệnh và dữ liệu: M16 · searchSources(query, filters, cursor) trả hit và snippet từ Chunk đủ quyền.
- Chuyển trạng thái: Chốt tập phiên bản được phép trước xếp hạng, kiểm lại từng quyền khi sang trang.
- Từ chối: Không cho lọc sau truy hồi toàn kho, không phục hồi kết quả cũ khi grant mất.
- Cần chốt: Tiêu chí chọn phiên bản mặc định và hiệu chuẩn độ liên quan.

## Kịch bản nghiệp vụ

- Giá trị: tìm tài liệu bằng nội dung gần nghĩa chứ không chỉ filename. Actor/quyền MEMBER/SENDER có ai.search, chỉ tìm trong workspace đang chọn; điều kiện nguồn eligible có logical text/chunks; chỉ thêm semantic embedding/index nếu benchmark thực tế cần và giữ ACL trước rank. Keyword fallback có nhãn, không được gọi là semantic acceptance pass.
- Luồng: chọn workspace/filter → truy vấn → ACL filter trước truy xuất + xác minh ACL lại → danh sách kết quả, tên, snippet, phiên bản/trang; click mở viewer. Thay thế: tìm keyword qua M05 nếu không có index. Ngoại lệ: query phổ rộng, hết hạn phiên, index thiếu/lỗi → kết quả partial có nhãn, không lộ count của dữ liệu bị cấm.
- Hậu điều kiện không sửa dữ liệu, truy vấn read-only. BR-AI-01,02,06,07; dependency F15-01, M05; M17 không bắt buộc. UI: Repository/Search.
- AC: (1) “báo trước chấm dứt” tìm fixture có điều khoản tương đương; (2) workspace B không nhận snippet/ID from A; (3) xóa/thu hồi quyền loại ngay kết quả kể cả index chưa được dọn; (4) chỉ tìm default version theo policy hiển thị, không lẫn lịch sử.

## Stable acceptance criteria
| AC ID | Kết quả cần quan sát | Phạm vi |
|---|---|---|
| AC-F16-03-01 | “báo trước chấm dứt” tìm fixture có điều khoản tương đương | P2 proposed |
| AC-F16-03-02 | workspace B không nhận snippet/ID from A | P2 proposed |
| AC-F16-03-03 | xóa/thu hồi quyền loại ngay kết quả kể cả index chưa được dọn | P2 proposed |
| AC-F16-03-04 | chỉ tìm default version theo policy hiển thị, không lẫn lịch sử. | P2 proposed |

## Backend logical implementation (activation-gated)

**Candidate flow only.** Freeze concrete schema/API and runtime limits after applicable slice gate; follow existing dependency order and [AI/RAG contract](../../system/ai-rag.md). All proofs NOT_RUN.

- **Search command:** MEMBER/SENDER ai.search in explicit current workspace, bounded query, allowed typed filters/limit/cursor; resolve live membership/ACL and default visibility version policy first. Request historical override only if policy and explicit identity authorized. Build finite allowed source/hash set BEFORE any ranking/retrieval, derive snippets from exact validated source after authorization. Do not query global ANN and filter IDs afterwards; embeddings are sensitive derivatives. No tenant discovery from user text.
- **Rank:** initial retrieval uses existing lexical capability as labeled fallback, not semantic acceptance. Activate local semantic embedding only after benchmark proves quality/ACL under same scope, pin model/dimension/config and exact source; choose in-memory/bounded exact rank before persistent vector index. Stale/missing derivative gives labeled partial/keyword fallback or unavailable; no fake semantic hit. Deterministic tie-break on authorized scope references, no global hit counts/facets/scores.
- **Read delivery:** check ACL and source visibility immediately before constructing result/snippet and again on navigation/read/export; deny hidden/revoked hits including stale cached candidates. Signed history/default version results must not mix aliases. No durable chat/search store; safe telemetry without raw query/document content.
- **Tests:** AC-F16-03-01 synthetic synonym/exact relevance benchmark for "báo trước chấm dứt", lexical fallback label not PASS; AC-F16-03-02 workspace B cannot get A ID/snippet/count; AC-F16-03-03 revoke/archive before publish hides hit despite stale derivative; AC-F16-03-04 v1/v2 default current policy correct only. NOT_RUN.

## Giao diện

<!-- BEGIN SCREEN CONTEXT -->
| Màn hình | Route | Operation thuộc vùng | Thiết kế |
| --- | --- | --- | --- |
| [Screen S11 · Kho tài liệu](../../screens/S11_kho-tai-lieu/spec.md) | /w/:workspaceId/documents | Chưa mở | NOT_DESIGNED |
| [Screen S30 · AI assistant](../../screens/S30_ai-assistant/spec.md) | /w/:workspaceId/ai | Chưa mở | NOT_DESIGNED |
<!-- END SCREEN CONTEXT -->

## Ca kiểm thử

### Kiểm chứng với dữ liệu giả lập · NOT_RUN

- TC-F16-03-01 → AC-F16-03-01. Tạo câu tương đương về chấm dứt với từ khóa khác. Kiểm trang nguồn đúng và thứ hạng trên tập chuẩn.
- TC-F16-03-02 → AC-F16-03-02. Đặt câu khớp hơn ở tenant B. So log kiểm thử retrieval không chọn chunk B và không trả hit B.
- TC-F16-03-03 → AC-F16-03-03. Thu hồi ACL khi index còn nguyên. Tìm lại bằng cursor cũ, kiểm không trả snippet mất quyền.
- TC-F16-03-04 → AC-F16-03-04. Cho v1 và v2 cùng từ khóa. So các hit chỉ thuộc version mặc định khi chưa chọn lịch sử.
