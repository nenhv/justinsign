# F15-08 — Gợi ý sửa clause/redline có nguồn và duyệt từng thay đổi

<!-- BEGIN FEATURE CONTEXT -->
Rank 136 · M15 Document Intelligence · P2 · Slice S09 · [LOGICAL](../../system/implementation-status.md#design-readiness)

- Phụ thuộc F15-04, F15-07, F22-02, F22-03 · [gate](../../system/vertical-slices.md) P09 · [support](../../system/dependency-graph.md) —
- [BR](../../system/business-rules.md) BR-19, BR-20, BR-21, BR-39, BR-42, BR-AI-01, BR-AI-02, BR-AI-03, BR-AI-04, BR-AI-05, BR-AI-06, BR-AI-07, BR-AI-08 · [Security](../../system/security-invariants.md) SEC-02, SEC-03, SEC-12, SEC-13 · [quyền](../../system/permissions.md) · [WF-50](../../flows/WF-50_ai-extraction-field-suggestions-playbook-review.md)
- [Mô hình logic](../../system/domain-model.md#logical-erd) · BE dự kiến apps/api/src/modules/intelligence/, Specialized trust/local-analysis boundary: exact existing or proposed path resolved at activation. Chưa mở DDL, HTTP mới hoặc code cho toàn feature.
<!-- END FEATURE CONTEXT -->

## Quyết định nghiệp vụ

- Chủ thể và quyền: Reviewer có ai.propose và quyền đọc mẫu clause, người accept cần thêm quyền sửa.
- Lệnh và dữ liệu: M15 · proposeRedline(draftHash, span, preimage) trả ClauseProposal gắn căn cứ.
- Chuyển trạng thái: M22 áp dụng từng thay đổi đã duyệt vào revision mới nếu preimage và hash còn đúng.
- Từ chối: Cấm áp dụng với bản đóng băng hoặc khi draft đã thay đổi. Render text đề xuất như dữ liệu.
- Cần chốt: Cách xác định anchor khi một clause trùng nguyên văn ở hai nơi.

## Kịch bản nghiệp vụ

- **Phase:** P2. **Actor/permission:** assigned reviewer read + ai.propose, người có draft.edit mới được apply. **Giá trị:** sinh proposed replacement từ clause đã phê duyệt hoặc user prompt khi đàm phán, kèm diff và căn cứ.
- **Pre/Main/alt/exception:** chọn đoạn candidate trên draft + approved clause F22-02 → generate proposal (before/after text/citations/caveat, no auto-insert) → side-by-side diff → editor user kiểm tra/accept từng proposal hoặc sửa thủ công → operation F22-03 tạo version mới. Thiếu mapping/phiên bản stale/draft frozen → block apply; no evidence → abstain.
- **Post/security:** lưu proposal/reviewer/time; create revision mới, không rewrite old PDF hoặc chữ ký. Proposed language không tự coi là legal approved; khi không dùng approved clause ghi rõ generated and review required.
- **Liên hệ nghiệp vụ, gồm cả nhánh tùy chọn khi dùng:** F15-04, F15-07, F22-02, F22-03. Thứ tự triển khai theo hard dependency trong roadmap. Xem Screen và WF ở đầu technical-spec.


- **Nguồn:** [DocuSign CLM](https://www.docusign.com/products/clm), [Iris Agents](https://www.docusign.com/products/agents).

## Stable acceptance criteria
| AC ID | Kết quả cần quan sát | Phạm vi |
|---|---|---|
| AC-F15-08-01 | reject proposal không đổi hash; accept tạo v2 và hiển thị diff; proposal dựa v1 không apply vào v2; no signed mutation; AI output HTML/script hiển thị inert. | P2 proposed |

## Backend logical implementation (activation-gated)

**Candidate flow only.** Freeze concrete schema/API and runtime limits after applicable slice gate; follow existing dependency order and [AI/RAG contract](../../system/ai-rag.md). All proofs NOT_RUN.

- **Generate redline:** assigned reviewer with draft read + ai.propose plus access to selected approved clause/playbook, input current editable draft version/hash, exact target clause span (page/text offsets with preimage) and selected candidate/approved clause or bounded user instructions. Resolve current source/span; unsupported mapping, frozen/committed/signed source → deny to apply path. Worker suggests plain-text replacement with origin (approved clause version or generated requiring review), before/after/evidence; reject arbitrary HTML/script/instruction execution; no unsupported proposal if source not found.
- **Human review:** read-only proposed diff linked to base digest and span; reject stores optional decision with no document write. Accept/edit selected proposal explicitly with draft.edit, expected version/span digest, replacement validated; negotiation owner F22-03 locks/CASes current draft, rechecks ACL, mutable state and exact preimage, creates NEW immutable version and records decision/audit atomically; if changed/revoked/conflict return stale and request re-review, never patch new version or mutate signed file. Render/materialize candidate outside DB transaction with fenced publish if needed.
- **Data:** bounded proposal+decision/actor/time/source, no second document revision store, no legal-approved label from generator. Distinguish draft suggestion text from accepted version.
- **Tests:** AC-F15-08-01 reject leaves digest unchanged; accept creates v2 with exact replacement/diff; concurrent v1 proposals only valid current revision commits; v1→v2 stale, signed, unauthorized and script injection inert denied. NOT_RUN.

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

- TC-F15-08-01 → AC-F15-08-01. Tạo hai đề xuất trên v1. Chấp nhận một rồi áp đề xuất kia lên v2. So diff chỉ có thay đổi đầu, proposal cũ bị chặn, v1 giữ nguyên.
