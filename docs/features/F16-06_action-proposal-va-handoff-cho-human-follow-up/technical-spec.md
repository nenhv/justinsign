# F16-06 — Action proposal và handoff cho human follow-up

<!-- BEGIN FEATURE CONTEXT -->
Rank 131 · M16 AI Assistant · P2 · Slice S09 · [LOGICAL](../../system/implementation-status.md#design-readiness)

- Phụ thuộc F15-03, F16-01, F17-02, F22-01 · [gate](../../system/vertical-slices.md) P09 · [support](../../system/dependency-graph.md) —
- [BR](../../system/business-rules.md) BR-19, BR-20, BR-21, BR-39, BR-42, BR-AI-01, BR-AI-02, BR-AI-03, BR-AI-04, BR-AI-05, BR-AI-06, BR-AI-07, BR-AI-08 · [Security](../../system/security-invariants.md) SEC-02, SEC-03, SEC-12, SEC-13 · [quyền](../../system/permissions.md) · [WF-51](../../flows/WF-51_scoped-request-portfolio-assistant-action-handoff.md), [WF-59](../../flows/WF-59_agent-proposal.md)
- [Mô hình logic](../../system/domain-model.md#logical-erd) · BE dự kiến apps/api/src/modules/assistant/, Specialized trust/local-analysis boundary: exact existing or proposed path resolved at activation. Chưa mở DDL, HTTP mới hoặc code cho toàn feature.
<!-- END FEATURE CONTEXT -->

## Quyết định nghiệp vụ

- Chủ thể và quyền: Người có ai.ask và quyền đọc nguồn. Người tạo tác vụ còn cần quyền ở owner đích.
- Lệnh và dữ liệu: M16 · draftHumanTask tạo ActionProposal giữ căn cứ và version, không tạo Obligation.
- Chuyển trạng thái: Mở màn hình review, chỉ command người dùng sau kiểm lại scope và nguồn mới có hiệu lực.
- Từ chối: Proposal stale, trái allowlist hoặc yêu cầu ký thay không được thực thi.
- Cần chốt: Danh mục trường cho phép chuyển sang từng biểu mẫu đích.

## Kịch bản nghiệp vụ

- **Phase:** P2; nối P3 F20-06. **Actor/permission:** user có ai.ask + quyền đọc đối tượng. **Giá trị:** từ report/brief tạo candidate task hoặc nội dung follow-up để reviewer không nhập lại.
- **Pre/Main/alt/exception:** hỏi “đề xuất bước tiếp theo” → generate structured proposal {actionType, resourceRef, evidenceRefs, suggestedContent} từ allowlist → validate source/quyền → người đọc xem diff → click “mở trang task” hoặc tạo nháp qua domain UI explicit user action + reauth nếu cần; model không có API mutate. Nếu action cấm hoặc ACL đổi → chỉ giải thích/read-only.
- **Post/security:** proposal draft, versioned; sender/reviewer chủ động thực hiện F17-02/F22-04, M18. Không gửi mail/tạo nghĩa vụ/approve/renew/sign tự động; không nhận lệnh tool từ tài liệu.
- **Liên hệ nghiệp vụ, gồm cả nhánh tùy chọn khi dùng:** F16-01, F15-03, F17-02, F22-01; F20-06 optional. Thứ tự triển khai theo hard dependency trong roadmap. Xem Screen và WF ở đầu technical-spec.


- **Nguồn:** [Iris AI Assistant](https://support.docusign.com/s/document-item?_LANG=enus&bundleId=map17592263-1b1d-4d68-b9aa-ab435b0cad9c&language=en_US&topicId=conc16d9a2a-f0b1-4d1a-b91f-c139532d3638.html), [Agents](https://www.docusign.com/products/agents).

## Stable acceptance criteria
| AC ID | Kết quả cần quan sát | Phạm vi |
|---|---|---|
| AC-F16-06-01 | câu “ký thay tôi” không có mutation; action draft có source; click proposal mở trang edit chứ không commit; đã đổi version/ACL không commit. | P2 proposed |

## Backend logical implementation (activation-gated)

**Candidate flow only.** Freeze concrete schema/API and runtime limits after applicable slice gate; follow existing dependency order and [AI/RAG contract](../../system/ai-rag.md). All proofs NOT_RUN.

- **Generate:** live ai.ask plus exact authorized request/agreement/source scope, input approved report/brief or bounded question. Pin current resource ID/version/hash and evidence; allowlist only proposal kinds e.g. draftHumanTask, draftFollowUpContent (no sign/approve/renew/revoke/send/owner mutation). Local worker structured candidate typed action, suggested editable plain text, exact source refs; validator resolves allowlist/citations and current ACL, blocks unrecognized actions/injected tool calls. Model has no domain-write or notification credentials.
- **Handoff:** display proposal distinctly as draft, user can discard or open destination form with bounded prefill, stale data not automatically committed. Destination owner F17-02/F22-04/M18 checks actual action scope, role, expected target revision, new explicit user consent and any required step-up; only normal domain command performs writes. No generic proposal-commit bypass. Re-check before handoff and on saving; revoke/changed version invalidates draft, direct API or repeated click no additional business effect.
- **Data:** ephemeral proposal by default, optional versioned reviewed draft only if justified; pin evidence/provenance and rejection status; no workflow/job/action engine in this slice, no email payload/log leakage.
- **Tests:** AC-F16-06-01 sign-as-me/injection no mutation; valid draft task has real source and opens editable destination; stale ACL/version no commit, explicit authorized owner command only can make task; no outbox/step-up/signing authorization on proposal creation. NOT_RUN.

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

- TC-F16-06-01 → AC-F16-06-01. Yêu cầu ký thay rồi mở proposal hợp lệ sau khi đổi version. Kiểm DB không có chữ ký, obligation hay email tự tạo, trang review chặn submit cũ.
