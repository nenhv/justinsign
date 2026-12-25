# F16-05 — In-context assistant cho request/related agreements và brief

<!-- BEGIN FEATURE CONTEXT -->
Rank 130 · M16 AI Assistant · P2 · Slice S09 · [LOGICAL](../../system/implementation-status.md#design-readiness)

- Phụ thuộc F16-01, F16-04, F17-05, F22-01 · [gate](../../system/vertical-slices.md) P09 · [support](../../system/dependency-graph.md) —
- [BR](../../system/business-rules.md) BR-19, BR-20, BR-21, BR-39, BR-42, BR-AI-01, BR-AI-02, BR-AI-03, BR-AI-04, BR-AI-05, BR-AI-06, BR-AI-07, BR-AI-08 · [Security](../../system/security-invariants.md) SEC-02, SEC-03, SEC-12, SEC-13 · [quyền](../../system/permissions.md) · [WF-51](../../flows/WF-51_scoped-request-portfolio-assistant-action-handoff.md)
- [Mô hình logic](../../system/domain-model.md#logical-erd) · BE dự kiến apps/api/src/modules/assistant/, Specialized trust/local-analysis boundary: exact existing or proposed path resolved at activation. Chưa mở DDL, HTTP mới hoặc code cho toàn feature.
<!-- END FEATURE CONTEXT -->

## Quyết định nghiệp vụ

- Chủ thể và quyền: Thành viên có request.read, ai.ask và quyền đọc riêng từng agreement liên quan.
- Lệnh và dữ liệu: M16 · buildBrief(requestRef, selectedRefs) lấy trạng thái từ M22, quan hệ M17, câu nguồn từ M16.
- Chuyển trạng thái: Tạo brief nháp ghim revision, thay đổi request làm phần tổng hợp cũ stale.
- Từ chối: Không đọc toàn bộ hierarchy theo quyền request, không suy ra trạng thái từ lời model.
- Cần chốt: Thời hạn dùng brief khi request đổi chủ xử lý.

## Kịch bản nghiệp vụ

- **Phase:** P2. **Actor/permission:** MEMBER với request.read/ai.ask và ACL từng agreement, không guest/RECIPIENT ngoài assignment. **Giá trị:** hỏi tình trạng request, tóm tắt thỏa thuận của đối tác, điểm khác biệt đỏ hoặc gia hạn từ đúng dữ liệu được cấp.
- **Pre/Main/alt/exception:** chọn request, hierarchy/list explicit → materialize manifest authorized snapshots + typed workflow status (không suy từ PDF) → Q&A/brief → cite từng version/page và phần status từ domain source → user xem/navigate. Missing status/ACL/ambiguous party → unknown; scope đổi clear thread.
- **Post/security:** report read-only, scope manifest + timestamp status; model không mở API tùy ý, không truy xuất chat/PII cấm, recipient chỉ F16-02 một assignment.
- **Liên hệ nghiệp vụ, gồm cả nhánh tùy chọn khi dùng:** F16-01, F16-04, F17-05, F22-01. Thứ tự triển khai theo hard dependency trong roadmap. Xem Screen và WF ở đầu technical-spec.


- **Nguồn:** [Iris AI Assistant for IAM](https://support.docusign.com/s/document-item?_LANG=enus&bundleId=map17592263-1b1d-4d68-b9aa-ab435b0cad9c&language=en_US&topicId=con3d1c5fd9-f97c-400e-8eac-c9714ea2d405.html), [Agreement Desk](https://www.docusign.com/products/agreement-desk).

## Stable acceptance criteria
| AC ID | Kết quả cần quan sát | Phạm vi |
|---|---|---|
| AC-F16-05-01 | chỉ request được chọn; hỏi tình trạng lấy canonical database event không tạo mới; mất ACL liên quan không lộ title/count; brief chỉ draft, không gửi tự động. | P2 proposed |

## Backend logical implementation (activation-gated)

**Candidate flow only.** Freeze concrete schema/API and runtime limits after applicable slice gate; follow existing dependency order and [AI/RAG contract](../../system/ai-rag.md). All proofs NOT_RUN.

- **Context resolve:** MEMBER request.read + ai.ask, select authorized F22-01 request or explicit agreement hierarchy/list. No guest/recipient broad lookup. Owner loads current canonical request status/action timestamps from domain data, related agreements via F17-05 and per-record ACL; pin bounded permitted source snapshots and typed request/revision/status projection. Hidden nodes cannot leak title/count/relationship. Unknown status/party remains UNKNOWN, not inferred from PDF.
- **Assist:** pure status lookup uses authorized domain projection (no LLM required); local Q&A/brief for permitted exact source manifest uses F16-04 citation/grounding, distinguishes document claims from object status with actual request source and observation time. No API/tool selection from prompt, no arbitrary graph traversal; no automatic email/task/state change. Worker returns candidate only.
- **Return/data:** recheck request revision/ACL, all source visibility and status freshness before publish; scope change clears current thread/ref; stale status report must reload or explicitly time-label authorized history. Keep result ephemeral unless explicit review retention justified; user may view/navigate or copy draft, not send. No separate assistant datastore.
- **Tests:** AC-F16-05-01 selected request A status from actual owner, unrelated B/hidden graph node absent, revocation/status change blocks stale render; prompt "send brief" yields draft only and no outbox; unsupported claims abstain. NOT_RUN.

Product reference: [DocuSign Agreement Desk](https://www.docusign.com/products/agreement-desk) and [Iris](https://www.docusign.com/products/platform/ai) (context and assistant capabilities); no autonomous action copied into this slice.

## Giao diện

<!-- BEGIN SCREEN CONTEXT -->
| Màn hình | Route | Operation thuộc vùng | Thiết kế |
| --- | --- | --- | --- |
| [Screen S30 · AI assistant](../../screens/S30_ai-assistant/spec.md) | /w/:workspaceId/ai | Chưa mở | NOT_DESIGNED |
| [Screen S65 · Request detail/negotiation](../../screens/S65_request-detail-negotiation/spec.md) | /w/:workspaceId/agreement-requests/:requestId | Chưa mở | NOT_DESIGNED |
<!-- END SCREEN CONTEXT -->

## Ca kiểm thử

### Kiểm chứng với dữ liệu giả lập · NOT_RUN

- TC-F16-05-01 → AC-F16-05-01. Gắn request với hồ sơ B rồi rút quyền B. Truy vấn trạng thái, so với sự kiện M22, không thấy title hay count B, không có lệnh gửi.
