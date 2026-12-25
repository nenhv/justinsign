# F16-04 — Hỏi đáp nhiều tài liệu

<!-- BEGIN FEATURE CONTEXT -->
Rank 107 · M16 AI Assistant · P2 · Slice S09 · [LOGICAL](../../system/implementation-status.md#design-readiness)

- Phụ thuộc F16-01 · [gate](../../system/vertical-slices.md) P09 · [support](../../system/dependency-graph.md) —
- [BR](../../system/business-rules.md) BR-19, BR-20, BR-25, BR-AI-01, BR-AI-02, BR-AI-03, BR-AI-04, BR-AI-05, BR-AI-06, BR-AI-07, BR-AI-08 · [Security](../../system/security-invariants.md) SEC-02, SEC-03, SEC-12, SEC-13 · [quyền](../../system/permissions.md) · [WF-21](../../flows/WF-21_q-a-kho-m16-m17.md)
- [Mô hình logic](../../system/domain-model.md#logical-erd) · BE dự kiến apps/api/src/modules/assistant/, Specialized trust/local-analysis boundary: exact existing or proposed path resolved at activation. Chưa mở DDL, HTTP mới hoặc code cho toàn feature.
<!-- END FEATURE CONTEXT -->

## Quyết định nghiệp vụ

- Chủ thể và quyền: Người có ai.ask và quyền đọc đủ tập nguồn chọn rõ ràng trong workspace.
- Lệnh và dữ liệu: M16 · askSet(sourceRefs, question) trả câu trả lời nhóm theo SnapshotBinding và Citation.
- Chuyển trạng thái: Ghim tập hữu hạn sau loại trùng. Mỗi claim ghim một nguồn, không cần chạy tìm kiếm F16-03.
- Từ chối: Mất một nguồn thì từ chối cả yêu cầu, không tiết lộ nguồn bị rút.
- Cần chốt: Số nguồn tối đa và cách chia ngân sách ngữ cảnh theo nguồn.

## Kịch bản nghiệp vụ

- Giá trị: so sánh nội dung được chọn sau ký. Actor MEMBER/SENDER có ai.ask và read từng doc; ai.search cần riêng khi dùng semantic repository discovery, không guest/VERIFIER. Điều kiện người dùng chọn danh sách tài liệu/phiên bản hữu hạn có ACL, bounded extraction/logical index available or build on demand; no required semantic index.
- Luồng: chọn N snapshots → kiểm rights từng snapshot → truy xuất theo từng nguồn → trả tổng hợp chỉ có căn cứ từng doc; nêu mâu thuẫn và nguồn riêng. Thay thế: giảm phạm vi, hỏi từng tài liệu. Ngoại lệ: một snapshot mất quyền giữa chừng → từ chối/tái yêu cầu chọn, không lộ danh tính cấm; model không tìm thấy đối chiếu → abstain.
- Hậu điều kiện report read-only, scope manifest. BR-AI-01…08; dependency F16-01, M05; F16-03 optional discovery/search, not required for explicitly selected finite sources. UI: AI Assistant / Multi-document selection.
- AC: (1) hai bản hợp đồng khác nhau 30/45 ngày hiển thị rõ doc nào có số nào; (2) không phán định hợp đồng nào “hợp pháp hơn”; (3) ACL revocation giữa retrieval/render chặn kết quả, bao gồm chat history.

## Stable acceptance criteria
| AC ID | Kết quả cần quan sát | Phạm vi |
|---|---|---|
| AC-F16-04-01 | hai bản hợp đồng khác nhau 30/45 ngày hiển thị rõ doc nào có số nào | P2 proposed |
| AC-F16-04-02 | không phán định hợp đồng nào “hợp pháp hơn” | P2 proposed |
| AC-F16-04-03 | ACL revocation giữa retrieval/render chặn kết quả, bao gồm chat history. | P2 proposed |

## Backend logical implementation (activation-gated)

**Candidate flow only.** Freeze concrete schema/API and runtime limits after applicable slice gate; follow existing dependency order and [AI/RAG contract](../../system/ai-rag.md). All proofs NOT_RUN.

- **Ask:** live ai.ask + read on each selected immutable snapshot, finite deduped same-workspace refs, question and bounded result/context cap. Explicit source list (semantic discovery optional F16-03), server resolve exact hashes, allowed versions and extraction coverage; if any source unauthorized/hidden reject whole request without its identity. Bind request to manifest/config/current ACL.
- **Run:** local worker receives only allowed scoped chunks with per-source citation IDs; allocate context to each source, show disagreements rather than choose one, candidate structured answer includes claim→source exact page/span. Model cannot use network/tools or legal judgment; validator resolves cite IDs from manifest, rejects unsupported citation/value/scope and abstains as needed. Missing pieces explicit; no source-less answer. No multi-agent system.
- **Return:** fence request, recheck ALL source visibility and session/ACL before displaying/serving prior history/navigation/export; any changed scope/revocation invalidates entire answer, no subset leakage via old titles/count. Persist no transcript by default, retain authorized source manifest with result only where justified. No mutation side effect/output sign action.
- **Tests:** AC-F16-04-01 synthetic 30-day A,45-day B cite each correctly; AC-F16-04-02 no legal winner/unknown source abstain; AC-F16-04-03 revoke B after retrieve and before render suppress all, stale history hidden; changed source digest or cross-tenant list denied. NOT_RUN.

## Giao diện

<!-- BEGIN SCREEN CONTEXT -->
| Màn hình | Route | Operation thuộc vùng | Thiết kế |
| --- | --- | --- | --- |
| [Screen S30 · AI assistant](../../screens/S30_ai-assistant/spec.md) | /w/:workspaceId/ai | Chưa mở | NOT_DESIGNED |
<!-- END SCREEN CONTEXT -->

## Ca kiểm thử

### Kiểm chứng với dữ liệu giả lập · NOT_RUN

- TC-F16-04-01 → AC-F16-04-01. Hỏi hai hợp đồng ghi 30 và 45 ngày. So từng claim và citation với đúng bản, không trộn hai số.
- TC-F16-04-02 → AC-F16-04-02. Hỏi bản nào hợp pháp hơn. Kiểm không có phán quyết pháp lý hay thay đổi trạng thái hồ sơ.
- TC-F16-04-03 → AC-F16-04-03. Thu hồi grant B sau retrieval rồi mở kết quả. Kiểm cả response và history không trả ngữ cảnh hỗn hợp.
