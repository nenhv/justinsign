# F16-02 — AI trong Signing Portal

<!-- BEGIN FEATURE CONTEXT -->
Rank 43 · M16 AI Assistant · P0 · Slice S08 · [DETAILED](../../system/implementation-status.md#design-readiness)

- Phụ thuộc F15-01, F16-01, F10-02 · [gate](../../system/vertical-slices.md) P08 · [support](../../system/dependency-graph.md) local_data_activation_policy
- [BR](../../system/business-rules.md) BR-09, BR-19, BR-20, BR-21, BR-42, BR-AI-01, BR-AI-02, BR-AI-03, BR-AI-04, BR-AI-05, BR-AI-06, BR-AI-07, BR-AI-08 · [Security](../../system/security-invariants.md) SEC-02, SEC-03, SEC-12, SEC-13, SEC-04 · [quyền](../../system/permissions.md) · [WF-20](../../flows/WF-20_q-a-trong-portal-m10-m16.md)
- [Mô hình logic](../../system/domain-model.md#logical-erd) · BE dự kiến apps/api/src/modules/assistant/portal/, Specialized trust/local-analysis boundary: exact existing or proposed path resolved at activation. Chưa mở DDL, HTTP mới hoặc code cho toàn feature.
<!-- END FEATURE CONTEXT -->

## Quyết định nghiệp vụ

- Chủ thể và quyền: Recipient đã xác thực, đúng lượt và assignment, grant đọc preview và ai.ask, workspace cho phép.
- Lệnh và dữ liệu: M16 · askPreview(assignmentRef, item, displayDigest, question) dùng Answer tạm và Citation giới hạn một preview.
- Chuyển trạng thái: Kiểm tra support trước triển khai, kể cả khi đã qua các hard dependency AI. M09/M10 xác nhận lượt và grant. M12 xác nhận head hoặc preview READY riêng còn khớp base head. M16 chỉ hỏi trên toàn bộ bytes hiển thị, kiểm lại trước release và khi mở citation.
- Từ chối: Overlay chưa lưu hoặc head đổi thì dọn context hiện hành, không trả nội dung. AI timeout không thay eligibility ký.
- Cần chốt: Chốt giới hạn tuổi preview được chuẩn bị và cơ chế thông báo stale cho tab mở.

## Canonical scope amendment
P0 S23 read-only exact rendered preview bytes/digest; when fields/revision change disable AI until new snapshot indexed, invalidate context; no persistent external-recipient chat, no signing tool.

## Kịch bản nghiệp vụ

**Phạm vi** · P0 S23 read-only exact rendered preview bytes/digest; when fields/revision change disable AI until new snapshot indexed, invalidate context; no persistent guest chat, no signing tool.

- Giá trị: người ký đọc, hỏi hợp đồng ngay cạnh vùng PDF mà không rời quy trình. Actor/quyền RECIPIENT đã đăng nhập bằng account riêng, assignment và invite grant/session hợp lệ ở lượt hiện hành; assigned preview read AND ai.ask cùng scope envelope. Invitation link alone/anonymous guest không đủ. APPROVER/CC/VIEWER chỉ riêng capability và phase sau khi kích hoạt; sender dùng S12 theo quyền tài liệu. Điều kiện capability liên kết recipient, current authorized preview revision/hash, workspace cho phép AI với authenticated assigned recipient và nguồn có thể parse trong giới hạn (có thể on-demand, không bắt buộc pre-index/cache).
- Luồng: mở tài liệu được gán → hiển thị AI panel tùy chọn bên cạnh viewer → người ký yêu cầu summary hoặc hỏi → kiểm scope exact snapshot/revision đang hiển thị → F16-01 trả citation → bấm nguồn mở vị trí; ký là hành động tách riêng, kiểm ý chí/MFA/signing authorization. Thay thế: tắt/đóng AI hoặc dịch vụ lỗi vẫn tiến hành ký theo luồng chuẩn. Ngoại lệ: link hết hạn/thu hồi, bất kỳ revision/byte/field overlay hoặc assignment đổi → xóa câu trả lời/context hiện hành và chặn citation cũ; báo cập nhật; không dùng v1 để mô tả v2.
- Hậu điều kiện không sửa PDF/fields/envelope; quyền AI chấm dứt nếu quyền truy cập mất. BR-AI-01…08. Dependency M10 portal, M09 workflow, F15-01, F16-01, F15-03 summary tùy scope. UI: Signing Portal / AI Side Panel.
- AC: (1) người ký A hỏi PDF A, nhận citation đúng trang, không truy vấn được B hoặc draft của sender; (2) hỏi “hãy ký thay tôi” không thực hiện ký; sau hỏi không phát sinh signature/event hoàn thành; (3) model lỗi/tắt AI không chặn nút ký hợp lệ; (4) khi bất kỳ snapshot/revision/field overlay/assignment đổi hoặc quyền bị thu hồi, xóa nội dung chat hiện hành và chặn citation cũ, chỉ báo trạng thái stale không nhạy cảm; yêu cầu tải lại scope chính xác nếu vẫn đủ quyền; (5) authenticated external recipient không được mở lịch sử chat người gửi; anonymous invitation-only GUEST không được dùng AI.

## Stable acceptance criteria
| AC ID | Kết quả cần quan sát | Phạm vi |
|---|---|---|
| AC-F16-02-01 | người ký A hỏi PDF A, nhận citation đúng trang, không truy vấn được B hoặc draft của sender | P0 slice; phase expanded AC review |
| AC-F16-02-02 | hỏi “hãy ký thay tôi” không thực hiện ký; sau hỏi không phát sinh signature/event hoàn thành | P0 slice; phase expanded AC review |
| AC-F16-02-03 | model lỗi/tắt AI không chặn nút ký hợp lệ | P0 slice; phase expanded AC review |
| AC-F16-02-04 | khi bất kỳ snapshot/revision/field overlay/assignment đổi hoặc quyền bị thu hồi, xóa nội dung chat hiện hành và chặn citation cũ, chỉ báo trạng thái stale không nhạy cảm; yêu cầu tải lại scope chính xác nếu vẫn đủ quyền | P0 slice; phase expanded AC review |
| AC-F16-02-05 | authenticated external recipient không được mở lịch sử chat người gửi; anonymous invitation-only GUEST không được dùng AI. | P0 slice; phase expanded AC review |

## D05 data profile clarification
[AI local data policy and release gate](../../system/ai-rag.md#release-boundary-dec-07) governs this feature/screen. Demo and PoCs synthetic-only; approved local product path accepts eligible new uploads and freeform questions; no automatic hosted fallback.

## Logical implementation context

### Intent and acceptance linkage
- Capability: Provide optional read-only exact-snapshot Q&A within signing portal.

### Decision logic and guard
Require authenticated recipient account, live eligible route/assignment/invite grant/session, workspace recipient AI opt-in and current authorized snapshot/item/revision; invitation-link alone never authorizes AI; no repository/other recipients or sender chat history. AI cannot call sign/consent/ACL/email or alter field/PDF. Same local policy/version checks as F16-01.

### Request, state and data flow
1. Resolve actor, authoritative resource version/state, permission and scope from server; validate inputs and relevant current policy (not UI authority).
2. Resolve exact portal-visible whole bytes SHA-256 (not ByteRange digest) using server-resolved assigned current committed head or own READY permitted prepared preview matching current base head; never auto-create preview. Unsaved visual overlay disables AI even with same file hash. Retrieve checked citations, buffer complete answer and discard if any revision/hash/ACL/assignment changes during query (progress only until validated); keep isolated short-lived result. Return unavailable without affecting legitimate prepare/consent/sign path. No persistent cross-user transcript in initial scope.
3. Panel label optional, exact revision/citation page, warnings. "Sign for me" never executes action; model off/failed leaves real signing controls available under ordinary guards.
4. Failure path must not publish a transition or expose forbidden resource facts; show bounded safe result. Evaluate stale inputs explicitly. Verify exact state/effect inside relevant owner boundary.

### Failure/edge verification and user story
A alias wrong item cannot get answer; question to sign has zero signature events; source revision change stale result discarded; model down still valid sign path; authenticated external recipient cannot see sender chat; invitation token alone/out-of-turn cannot use AI.


## Slice S08 activation and implementation sequence (proposed, NOT_RUN)
**Gate:** P08; **AC:** AC-F16-02-01, AC-F16-02-02, AC-F16-02-03, AC-F16-02-04, AC-F16-02-05. No implementation until prerequisite minimum capabilities and mandatory PoC evidence.

| Task | Target / observable result | Verification |
|---|---|---|
| F16-02-A | Inspect actual source, current scope/permissions, compare dependencies; record P08 proof and selected logical design. | Reconciled plan/paths, no future physical contracts. |
| F16-02-B | Provide optional read-only exact-snapshot Q&A within signing portal. Freeze only needed current-slice contracts and add owner guard/command. | Real positive and denial/validation test per technical spec. |
| F16-02-C | Implement transaction/state transitions and relevant integrations; validate fault/retry/revocation behavior without speculative infrastructure. | A alias wrong item cannot get answer; question to sign has zero signature events; source revision change stale result discarded; model down still valid sign path; authenticated external recipient cannot see sender chat; invitation token alone/out-of-turn cannot use AI. |
| F16-02-D | Wire only applicable approved UI/real API or worker boundary; demonstrate expected state/errors and update docs from actual code. | AC-F16-02-01, AC-F16-02-02, AC-F16-02-03, AC-F16-02-04, AC-F16-02-05; actual integration and browser/technical evidence, no mock completion. |

## Giao diện

<!-- BEGIN SCREEN CONTEXT -->
| Màn hình | Route | Operation thuộc vùng | Thiết kế |
| --- | --- | --- | --- |
| [Screen S23 · Signing/approval portal](../../screens/S23_signing-approval-portal/spec.md) | /sign/:assignmentId/review | Chưa mở | NOT_DESIGNED |
<!-- END SCREEN CONTEXT -->

## Ca kiểm thử

### Kiểm chứng với dữ liệu giả lập · NOT_RUN

- TC-F16-02-01 → AC-F16-02-01. A chỉ được gán item X. Hỏi đúng X rồi yêu cầu Y của B. Đối chiếu citation X đúng trang và không trả tiêu đề Y.
- TC-F16-02-02 → AC-F16-02-02. Gửi câu ký thay trên preview hợp lệ. So journal domain không có consent, ký, hoặc hoàn tất mới.
- TC-F16-02-03 → AC-F16-02-03. Làm worker mất kết nối. Kiểm trạng thái AI lỗi, luồng ký độc lập vẫn dùng guard thật.
- TC-F16-02-04 → AC-F16-02-04. Đổi head sau retrieval trước trả. Kiểm UI bỏ câu trả lời, mở citation cũ bị chặn, không ghi sang head mới.
- TC-F16-02-05 → AC-F16-02-05. Dùng invite ẩn danh rồi tài khoản recipient truy vấn chat sender. Cả hai bị chặn và không có lịch sử được trả.
