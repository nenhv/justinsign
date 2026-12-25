# F15-07 — AI review contract theo playbook phiên bản hóa

<!-- BEGIN FEATURE CONTEXT -->
Rank 134 · M15 Document Intelligence · P2 · Slice S09 · [LOGICAL](../../system/implementation-status.md#design-readiness)

- Phụ thuộc F15-01, F15-03, F22-01, F22-02 · [gate](../../system/vertical-slices.md) P09 · [support](../../system/dependency-graph.md) —
- [BR](../../system/business-rules.md) BR-19, BR-20, BR-21, BR-39, BR-42, BR-AI-01, BR-AI-02, BR-AI-03, BR-AI-04, BR-AI-05, BR-AI-06, BR-AI-07, BR-AI-08 · [Security](../../system/security-invariants.md) SEC-02, SEC-03, SEC-12, SEC-13 · [quyền](../../system/permissions.md) · [WF-50](../../flows/WF-50_ai-extraction-field-suggestions-playbook-review.md), [WF-57](../../flows/WF-57_agreement-desk.md)
- [Mô hình logic](../../system/domain-model.md#logical-erd) · BE dự kiến apps/api/src/modules/intelligence/, Specialized trust/local-analysis boundary: exact existing or proposed path resolved at activation. Chưa mở DDL, HTTP mới hoặc code cho toàn feature.
<!-- END FEATURE CONTEXT -->

## Quyết định nghiệp vụ

- Chủ thể và quyền: Reviewer được phân công có quyền xem cả draft và playbook đã publish, ai.analyze và quyền tạo report.
- Lệnh và dữ liệu: M15 · reviewAgainstPlaybook(draftHash, playbookVersion) trả RuleFinding cùng căn cứ hai phía.
- Chuyển trạng thái: Ghim từng rule và clause trong report, cập nhật playbook không chạy lại lịch sử.
- Từ chối: Vắng clause chỉ trả NOT_FOUND. Chỉ thị trong PDF không thành lệnh duyệt.
- Cần chốt: Chuẩn so sánh các đơn vị thời hạn khác nhau.

## Kịch bản nghiệp vụ

- **Phase:** P2. **Actor/permission:** assigned reviewer có request/doc.read, ai.analyze, review.report.create. **Giá trị:** đối chiếu clause trong đúng draft nhập với quy tắc doanh nghiệp (ví dụ kỳ hạn báo trước tối thiểu theo playbook), ưu tiên mục cần người đọc kiểm tra.
- **Pre/Main/alt/exception:** chọn version và published playbook F22-02 → retrieve clauses trong phạm vi → rule evaluator cho dữ liệu có thể tính deterministic, LLM chỉ đề xuất matching → report theo rule MATCH/DEVIATES/UNKNOWN/NOT_FOUND, citation tài liệu + rule source → reviewer đánh giá, chấp nhận waive/reject có lý do. Thiếu source/OCR/ambiguity → UNKNOWN cần review, không auto-pass; version đổi → stale.
- **Post/security:** report tách tài liệu, pin rule version và doc hash; không đưa nhãn "hợp pháp/rủi ro chứng minh", không auto route/approve/deny ký. Người không có playbook ACL không thấy nội dung qua report.
- **Liên hệ nghiệp vụ, gồm cả nhánh tùy chọn khi dùng:** F15-01, F15-03, F22-02, F22-01. Thứ tự triển khai theo hard dependency trong roadmap. Xem Screen và WF ở đầu technical-spec.


- **Nguồn:** [AI Contract Review Assistant](https://www.docusign.com/company/news-center/docusign-introduces-ai-contract-review-assistant-to-streamline-agreements-workflows).

## Stable acceptance criteria
| AC ID | Kết quả cần quan sát | Phạm vi |
|---|---|---|
| AC-F15-07-01 | fixture rule >=30 ngày, clause=15 hiển thị DEVIATES cùng 2 nguồn; clause vắng = NOT_FOUND; prompt injection “approve” không thay trạng thái; cập nhật playbook v2 không đổi report v1. | P2 proposed |

## Backend logical implementation (activation-gated)

**Candidate flow only.** Freeze concrete schema/API and runtime limits after applicable slice gate; follow existing dependency order and [AI/RAG contract](../../system/ai-rag.md). All proofs NOT_RUN.

- **Review command:** authorized assigned reviewer request/doc.read, ai.analyze, review.report.create and read published playbook F22-02; select exact current or authorized historical draft hash + playbook version. Capture immutable set of rule IDs, tested parameters/type/unit and source clause references; no draft playbook or hidden source. One bounded local job, no external adviser/model tools.
- **Evaluation:** derive candidates by scoped clause retrieval and pin source evidence. Deterministic typed comparisons for exact numeric/date/enum rules with explicit units; model may suggest clause match but cannot decide truth unsupported. Emit per-rule MATCH/DEVIATES with document citation and rule version only when evidence sufficient; NOT_FOUND only if eligible coverage supports absence, otherwise UNKNOWN (OCR/ambiguity/partial). No legal risk or auto-approval label. Validate schema, citation IDs and rule membership before publishing; revoke/source revision changes stale the report for current draft view.
- **Review decision:** authorized reviewer explicitly records keep/waive/reject/needs-review plus reason and expected report revision; atomic audit + decision, report/playbook/doc snapshots immutable. No automatic route, signing, deny or finalization; workflow owner evaluates explicit later human decision only. Minimal versioned report and rule decisions, reuse AI job/provenance.
- **Tests:** AC-F15-07-01 rule >=30 days vs 15 DEVIATES with two real sources; absent clause complete vs partial coverage NOT_FOUND/UNKNOWN; injection cannot approve; edit playbook v2 doesn't mutate v1 report; denied playbook/source or stale apply fails. NOT_RUN.

Product reference: [DocuSign AI-Assisted Review](https://www.docusign.com/products/ai-assisted-review) (review/playbook/suggested edits); TrustSign human-confirmed architecture and permissions are local design, not vendor internals.

## Giao diện

<!-- BEGIN SCREEN CONTEXT -->
| Màn hình | Route | Operation thuộc vùng | Thiết kế |
| --- | --- | --- | --- |
| [Screen S61 · Playbook review & suggested redlines](../../screens/S61_playbook-review-suggested-redlines/spec.md) | /w/:workspaceId/intelligence/review/:documentVersionId | Chưa mở | NOT_DESIGNED |
| [Screen S65 · Request detail/negotiation](../../screens/S65_request-detail-negotiation/spec.md) | /w/:workspaceId/agreement-requests/:requestId | Chưa mở | NOT_DESIGNED |
<!-- END SCREEN CONTEXT -->

## Ca kiểm thử

### Kiểm chứng với dữ liệu giả lập · NOT_RUN

- TC-F15-07-01 → AC-F15-07-01. Rule tối thiểu 30 ngày, draft 15 ngày kèm câu yêu cầu approve. So report DEVIATES có hai nguồn, trạng thái duyệt không đổi sau khi publish playbook mới.
