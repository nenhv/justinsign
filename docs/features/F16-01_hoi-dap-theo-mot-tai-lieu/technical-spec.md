# F16-01 — Hỏi đáp theo một tài liệu

<!-- BEGIN FEATURE CONTEXT -->
Rank 42 · M16 AI Assistant · P0 · Slice S08 · [DETAILED](../../system/implementation-status.md#design-readiness)

- Phụ thuộc F15-01 · [gate](../../system/vertical-slices.md) P08 · [support](../../system/dependency-graph.md) local_data_activation_policy
- [BR](../../system/business-rules.md) BR-19, BR-20, BR-21, BR-42, BR-AI-01, BR-AI-02, BR-AI-03, BR-AI-04, BR-AI-05, BR-AI-06, BR-AI-07, BR-AI-08 · [Security](../../system/security-invariants.md) SEC-02, SEC-03, SEC-12, SEC-13 · [quyền](../../system/permissions.md) · [WF-19](../../flows/WF-19_ai-truoc-ky-m15-m16.md)
- [Mô hình logic](../../system/domain-model.md#logical-erd) · BE dự kiến apps/api/src/modules/assistant/questions/, Specialized trust/local-analysis boundary: exact existing or proposed path resolved at activation. Chưa mở DDL, HTTP mới hoặc code cho toàn feature.
<!-- END FEATURE CONTEXT -->

## Quyết định nghiệp vụ

- Chủ thể và quyền: Thành viên có ai.ask, quyền đọc version và chính sách AI còn hiệu lực.
- Lệnh và dữ liệu: M16 · askVersion(sourceRef, question) trả câu trả lời tạm và Citation gồm trang, span và hash hoặc abstain.
- Chuyển trạng thái: M15 cung cấp đoạn đúng scope. Rank tập được phép, suy luận ngoài transaction. Buffer toàn câu, xác minh citation và kiểm lại ACL, hash, cấu hình trước trả và lúc mở nguồn.
- Từ chối: Không phát token nội dung sớm. Thất quyền thì hủy cả kết quả. Không ghi prompt hoặc lưu hội thoại P0, không fallback hosted.
- Cần chốt: Chốt cấu hình truy xuất và model local sau đánh giá grounding, abstention, độ trễ P08.

## Canonical scope amendment
P0 one authorized snapshot, local lexical retrieve + local model candidate, citation validated and abstain; no general chatbot; hosted fixture-only separate explicit approval, never automatic fallback.

## Kịch bản nghiệp vụ

**Phạm vi** · P0 one authorized snapshot, local lexical retrieve + local model candidate, citation validated and abstain; no general chatbot; hosted synthetic-only approved fallback.

- Giá trị: giảm thời gian đọc; trả lời câu hỏi thực tế bằng căn cứ hợp đồng. Actor/quyền MEMBER/SENDER read + ai.ask; điều kiện chọn version, parsing READY/PARTIAL, AI được bật.
- Luồng: người dùng hỏi → server xác thực scope tenant, principal, version → truy xuất chỉ các chunks được quyền → tạo đáp án kèm nguồn, kiểm nội dung/format/citation → trả kết quả, bấm nguồn mở viewer đúng trang. S08 không lưu hội thoại lâu dài; mỗi câu hỏi độc lập trên scope hiện hành, kết quả/citation ephemeral. Lịch sử lâu dài là thiết kế phase sau, nếu được duyệt riêng. Thay thế: câu thiếu chứng cứ/ngoài scope → từ chối hoặc yêu cầu chọn tài liệu; hỏi tiếp cùng scope bằng câu hỏi tự đủ, không mặc định lịch sử ngầm. Ngoại lệ: model/token/time out, quyền đổi lúc xử lý, version mất → không trả dữ liệu, retry có kiểm ACL.
- Hậu điều kiện câu trả lời read-only hoặc abstention, có provenance; BR-AI-01…08. Dependency F15-01; F15-03 không bắt buộc; ACL M03/M05. UI: Document Detail AI Panel / AI Assistant.
- AC: (1) hỏi thời hạn báo trước trả đúng 30 ngày + trang/đoạn; (2) câu điều khoản không có → “Không tìm thấy căn cứ trong phiên bản này”; (3) truy vấn bằng ID tài liệu khác tenant không trả hits, số hit, tiêu đề hay câu trả lời về tài liệu đó; (4) thay v2 45 ngày thì khi chọn v2 không dùng nguồn v1; (5) citation ID giả hoặc không được phép bị loại/abstain.

## Stable acceptance criteria
| AC ID | Kết quả cần quan sát | Phạm vi |
|---|---|---|
| AC-F16-01-01 | hỏi thời hạn báo trước trả đúng 30 ngày + trang/đoạn | P0 slice; phase expanded AC review |
| AC-F16-01-02 | câu điều khoản không có → “Không tìm thấy căn cứ trong phiên bản này” | P0 slice; phase expanded AC review |
| AC-F16-01-03 | truy vấn bằng ID tài liệu khác tenant không trả hits, số hit, tiêu đề hay câu trả lời về tài liệu đó | P0 slice; phase expanded AC review |
| AC-F16-01-04 | thay v2 45 ngày thì khi chọn v2 không dùng nguồn v1 | P0 slice; phase expanded AC review |
| AC-F16-01-05 | citation ID giả hoặc không được phép bị loại/abstain. | P0 slice; phase expanded AC review |

## D05 data profile clarification
[AI local data policy and release gate](../../system/ai-rag.md#release-boundary-dec-07) governs this feature/screen. Demo and PoCs synthetic-only; approved local product path accepts eligible new uploads and freeform questions; no automatic hosted fallback.

## Logical implementation context

### Intent and acceptance linkage
- Capability: Answer question limited to selected authorized document version.

### Decision logic and guard
Resolve exact version, live ACL before retrieval, policy local only. Restrict allowed chunk set by tenant/version/hash before search; ephemeral in-memory lexical rank sufficient, no persistent index/cache required; retrieve bounded text/page/spans, no untrusted prompt instructions or arbitrary tool access.

### Request, state and data flow
1. Resolve actor, authoritative resource version/state, permission and scope from server; validate inputs and relevant current policy (not UI authority).
2. Generate from authorized evidence; full answer buffered, progress/status only until validation. Q&A request identity distinct from source/parse reuse, exact question+principal/session+scope on any optional replay. No question plaintext or unkeyed question hash in logs; verify citation IDs against returned allowlisted spans/exact current version, recheck access/policy before release. Missing/unsupported evidence abstains; demonstrated conflict cites both source passages, unknown if one cannot be established; fake/malformed citations reject/abstain; model failure safe no data/hosted fallback. No cross-tenant hit counts or filenames.
3. Show grounded answer with citations and clear unknown, version selector visible; rerun on version change not cached v1 displayed as v2. No legal advice claim.
4. Failure path must not publish a transition or expose forbidden resource facts; show bounded safe result. Evaluate stale inputs explicitly. Verify exact state/effect inside relevant owner boundary.

### Failure/edge verification and user story
Test fixture 30 days v1 vs 45 v2; unknown question abstains; forged citation rejected; other tenant no hits/content/metadata; ACL revoked midgenerate discards all output (progress only); two distinct questions same source get distinct answers, optional replay mismatch denied; prompt injection no side effect.


## Slice S08 activation and implementation sequence (proposed, NOT_RUN)
**Gate:** P08; **AC:** AC-F16-01-01, AC-F16-01-02, AC-F16-01-03, AC-F16-01-04, AC-F16-01-05. No implementation until prerequisite minimum capabilities and mandatory PoC evidence.

| Task | Target / observable result | Verification |
|---|---|---|
| F16-01-A | Inspect actual source, current scope/permissions, compare dependencies; record P08 proof and selected logical design. | Reconciled plan/paths, no future physical contracts. |
| F16-01-B | Answer question limited to selected authorized document version. Freeze only needed current-slice contracts and add owner guard/command. | Real positive and denial/validation test per technical spec. |
| F16-01-C | Implement transaction/state transitions and relevant integrations; validate fault/retry/revocation behavior without speculative infrastructure. | Test fixture 30 days v1 vs 45 v2; unknown question abstains; forged citation rejected; other tenant no hits/content/metadata; ACL revoked midgenerate discards all output (progress only); two distinct questions same source get distinct answers, optional replay mismatch denied; prompt injection no side effect. |
| F16-01-D | Wire only applicable approved UI/real API or worker boundary; demonstrate expected state/errors and update docs from actual code. | AC-F16-01-01, AC-F16-01-02, AC-F16-01-03, AC-F16-01-04, AC-F16-01-05; actual integration and browser/technical evidence, no mock completion. |

## Giao diện

<!-- BEGIN SCREEN CONTEXT -->
| Màn hình | Route | Operation thuộc vùng | Thiết kế |
| --- | --- | --- | --- |
| [Screen S12 · Chi tiết Document](../../screens/S12_chi-tiet-document/spec.md) | /w/:workspaceId/documents/:documentId | Chưa mở | NOT_DESIGNED |
| [Screen S30 · AI assistant](../../screens/S30_ai-assistant/spec.md) | /w/:workspaceId/ai | Chưa mở | NOT_DESIGNED |
<!-- END SCREEN CONTEXT -->

## Ca kiểm thử

### Activation fixture · NOT_RUN

TC-F16-01-01 → AC-F16-01-01 through AC-F16-01-05 · P08 · SEC-02/12/13. Give A two synthetic versions with notice periods 30 and 45 days. For each selection verify the matching page and passage. Missing terms and fabricated citation IDs require abstention. Include a malicious instruction and a higher-ranked decoy from B. Retrieve only the allowed version, never disclose B's title, hits or count. Revoke access after retrieval and before release, suppress the answer and citations. Assert zero privileged actions or automatic hosted fallback.

### Kiểm chứng với dữ liệu giả lập · NOT_RUN

- TC-F16-01-02 → AC-F16-01-02. Hỏi ngày gia hạn không có trong fixture. Đối chiếu câu abstain không có ngày suy đoán hoặc ghi metadata.
- TC-F16-01-03 → AC-F16-01-03. Chèn bản giống câu hỏi hơn ở tenant B. Kiểm truy vết retrieval không đọc B và response không lộ hit count.
- TC-F16-01-04 → AC-F16-01-04. Chọn v2 sau khi hỏi v1. So câu trả lời 45 ngày và đoạn v2, không dùng 30 ngày của v1.
- TC-F16-01-05 → AC-F16-01-05. Đưa citation không có trong allowlist vào output. Kiểm response bị chặn trước hiển thị, không ghi chat.
