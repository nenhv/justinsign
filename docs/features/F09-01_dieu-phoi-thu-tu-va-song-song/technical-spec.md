# F09-01 — Điều phối thứ tự và song song

<!-- BEGIN FEATURE CONTEXT -->
Rank 20 · M09 Signing Workflow · P0 · Slice S04 · [DETAILED](../../system/implementation-status.md#design-readiness)

- Phụ thuộc F06-02, F06-04 · [gate](../../system/vertical-slices.md) P04, P06 (actual signing integration) · [support](../../system/dependency-graph.md) sequential_route_guard, signing_event_delivery
- [BR](../../system/business-rules.md) BR-08, BR-13, BR-14, BR09-01 · [Security](../../system/security-invariants.md) SEC-02, SEC-04, SEC-05, SEC-08, SEC-10, SEC-11 · [quyền](../../system/permissions.md) · [WF-10](../../flows/WF-10_ky-nhieu-nguoi-tuan-tu-m09m12.md), [WF-11](../../flows/WF-11_ky-song-song-ve-nghiep-vu-m09-m12.md)
- [Mô hình logic](../../system/domain-model.md#logical-erd) · BE dự kiến apps/api/src/modules/signing/workflow/. Chưa mở DDL, HTTP mới hoặc code cho toàn feature.
<!-- END FEATURE CONTEXT -->

## Quyết định nghiệp vụ

- Chủ thể và quyền: Core tính lượt trên snapshot đã SEND. Chỉ assignment ở bước hiện tại được hành động.
- Lệnh và dữ liệu: M09 · advanceRoute(envelope, epoch, committedAction) → danh sách assignment READY và intent M18.
- Chuyển trạng thái: Khóa envelope và bước. Sau mọi action bắt buộc đã commit, chuyển nhóm kế WAITING → READY và ghi audit đúng một lần.
- Từ chối: Action còn SIGNING_PENDING hoặc UNKNOWN không mở lượt. Replay không gửi lại invite.
- Cần chốt: Khóa dedup của lần chuyển bước khi mở rộng từ tuần tự P0 sang nhóm song song.

## Kịch bản nghiệp vụ

**Phạm vi** · P0 sequential; P1/P2 parallel business groups, per-document append serialized, new auth for changed digest/revision.

M09. Giá trị: đúng policy ký nhiều người. Actor SENDER, RECIPIENT/APPROVER; pre envelope sent immutable, assignments. Main: mở quyền step nhỏ nhất chưa xong, ghi READY, notify; nhận action commit; khi mọi required action step đủ, mở step tiếp. Alt: cùng step chuẩn bị song song, append serialize F12-02. Exception: trước lượt/terminal, duplicate/stale => block hoặc idempotent. Post: status từng recipient, active step và timeline. Rules BR09-01/02/04. Perm envelope.manage/recipient.act scoped. Security backend tính step, không tin client hoặc notification status. Dep F06-02 và F06-04 với M18 hỗ trợ mời. Kiểm chuyển lượt sau ký với F12-02/03 khi đến Slice S06. Màn hình Envelope detail, Signing Portal.

## Stable acceptance criteria
| AC ID | Kết quả cần quan sát | Phạm vi |
|---|---|---|
| AC-F09-01-01 | B(step2) không được ký trước A commit; A+B cùng step phải cả hai DONE mới C READY; retry không tạo action trùng. | P0 slice; phase expanded AC review |

## Logical implementation context

### Intent and acceptance linkage
- Capability: Compute eligible recipient and advance only committed required outcomes.

### Decision logic and guard
Only frozen envelope, current nonterminal state, exact assignment; backend determines earliest unfinished required step. P0 sequential A then B. Later parallel business group waits all required actions, not concurrent append.

### Request, state and data flow
1. Resolve actor, authoritative resource version/state, permission and scope from server; validate inputs and relevant current policy (not UI authority).
2. Initial SEND enables first step and outbox once; after durable committed action re-evaluate progress under envelope lock/version, activate next exactly once. Delivery/preview/appearance are not completed actions. F12 commit support mandatory for actual signed transitions.
3. Portal shows WAITING/READY/terminal reason; next actor not given actionable authority until step active. Sender view can show real progress only.
4. Failure path must not publish a transition or expose forbidden resource facts; show bounded safe result. Evaluate stale inputs explicitly. Verify exact state/effect inside relevant owner boundary.

### Failure/edge verification and user story
A action not committed -> B denied; A commit -> B eligible once; retry duplicate event no second actionable invite; terminal state prevents new step. S04 uses explicit simulated fixture for crypto support, never reports a signature.


## Slice S04 activation and implementation sequence (proposed, NOT_RUN)
**Gate:** P04; **AC:** AC-F09-01-01. No implementation until prerequisite minimum capabilities and mandatory PoC evidence.

| Task | Target / observable result | Verification |
|---|---|---|
| F09-01-A | Inspect actual source, current scope/permissions, compare dependencies; record P04 proof and selected logical design. | Reconciled plan/paths, no future physical contracts. |
| F09-01-B | Compute eligible recipient and advance only committed required outcomes. Freeze only needed current-slice contracts and add owner guard/command. | Real positive and denial/validation test per technical spec. |
| F09-01-C | Implement transaction/state transitions and relevant integrations; validate fault/retry/revocation behavior without speculative infrastructure. | A action not committed -> B denied; A commit -> B eligible once; retry duplicate event no second actionable invite; terminal state prevents new step. S04 uses explicit simulated fixture for crypto support, never reports a signature. |
| F09-01-D | Wire only applicable approved UI/real API or worker boundary; demonstrate expected state/errors and update docs from actual code. | AC-F09-01-01; actual integration and browser/technical evidence, no mock completion. |

## Giao diện

<!-- BEGIN SCREEN CONTEXT -->
| Màn hình | Route | Operation thuộc vùng | Thiết kế |
| --- | --- | --- | --- |
| [Screen S07 · Hộp thư ký](../../screens/S07_hop-thu-ky/spec.md) | /w/:workspaceId/inbox | Chưa mở | NOT_DESIGNED |
| [Screen S16 · Draft step recipients](../../screens/S16_draft-step-recipients/spec.md) | /w/:workspaceId/envelopes/:envelopeId/edit/recipients | Chưa mở | NOT_DESIGNED |
| [Screen S19 · Envelope detail](../../screens/S19_envelope-detail/spec.md) | /w/:workspaceId/envelopes/:envelopeId | Chưa mở | NOT_DESIGNED |
| [Screen S23 · Signing/approval portal](../../screens/S23_signing-approval-portal/spec.md) | /sign/:assignmentId/review | Chưa mở | NOT_DESIGNED |
<!-- END SCREEN CONTEXT -->

## Ca kiểm thử

### Kiểm thử theo quyết định · NOT_RUN

TC-F09-01-01 → AC-F09-01-01 · fixture tổng hợp. A trước B. Trì hoãn commit R1 rồi thử mở B. Kiểm DB còn WAITING, sau commit phát lại action và đếm đúng một intent cho B.
