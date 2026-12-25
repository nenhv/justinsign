# F18-01 — Email sự kiện ký, hoàn tất

<!-- BEGIN FEATURE CONTEXT -->
Rank 39 · M18 Notification · P0 · Slice S07 · [DETAILED](../../system/implementation-status.md#design-readiness)

- Phụ thuộc F09-04, F10-04, F14-01, F14-02 · [gate](../../system/vertical-slices.md) P01a, P01b, P01c, P07 (full later feature) · [support](../../system/dependency-graph.md) account_email_delivery, evidence_commit_subset, signing_event_delivery
- [BR](../../system/business-rules.md) BR-18, BR-NOT-01, BR-NOT-02, BR-NOT-03 · [Security](../../system/security-invariants.md) SEC-02, SEC-10, SEC-11, SEC-13 · [quyền](../../system/permissions.md) · [WF-16](../../flows/WF-16_hoan-tat-envelope-m09-m12-m14-m18.md), [WF-26](../../flows/WF-26_notification-nhac-m18.md)
- Slice S01 chỉ hỗ trợ F01-01 · [ops.delivery_intents](../../system/database-schema.md#opsdelivery_intents), [ops.delivery_attempts](../../system/database-schema.md#opsdelivery_attempts), [iam.auth_challenges](../../system/database-schema.md#iamauth_challenges), [iam.users](../../system/database-schema.md#iamusers), [ops.audit_events](../../system/database-schema.md#opsaudit_events) · [HTTP](../../system/api-contract.md#s01-operation-behavior) —
- [Mô hình logic](../../system/domain-model.md#logical-erd) · BE dự kiến apps/api/src/modules/notifications/delivery/. Chưa mở DDL, HTTP mới hoặc code cho toàn feature.
<!-- END FEATURE CONTEXT -->

## Quyết định nghiệp vụ

- Chủ thể và quyền: Owner nghiệp vụ xác định recipient theo lượt, worker chỉ gửi theo scope đã được phép.
- Lệnh và dữ liệu: M18 · queueSigningNotice(tx, transitionRef, assignment, channel) → intent duy nhất cho chuyển trạng thái nghiệp vụ. Slice S01 dùng ACCOUNT/EMAIL_VERIFY riêng.
- Chuyển trạng thái: Claim và ghi attempt có fence trước I/O, kiểm lại đúng người và trạng thái. Chốt kết quả theo fence, ghi audit M14 cùng từng chuyển trạng thái bắt buộc.
- Từ chối: Sai lượt không gửi. UNKNOWN chờ đối soát. SMTP nhận thư không thay đổi trạng thái ký.
- Cần chốt: Khóa dedup theo lần chuyển lượt khi cấp lại assignment ở Slice S04.

## Hỗ trợ riêng trong Slice S01

- Specification: PARTIAL_S01_SUPPORT; full signing lifecycle later; full verification NOT_RUN. [S01 subset](../../journals/2026-12-25-s01-registration.md).
- Outcome: S01 actual account verification email arrives with exact code on local Mailpit; no general notification platform.
- Dependencies: F01-01 owns issue/resend transaction; P01a/P01b; full envelope mail in S04/S06/S07 later.
- Source S01 dưới `apps/api/src/modules/` · `notifications/email-verification/email-verification.service.ts` ghi ý định gửi. `notifications/email-verification/registration-mail-worker.ts` nhận adapter từ `apps/api/src/infrastructure/mail/mailpit.ts` qua `server.ts`. Xem [giới hạn audit](../../system/implementation-status.md#chênh-lệch-khi-rà-soát-source-s01). [Đích refactor](../../system/engineering.md#mapping-refactor).
- UI/design reference: OTP S02 transient status only; envelope/activity/notification screens future..
- [Test](../../system/engineering.md#kiểm-thử) trong `apps/api/test/` · `p01b.test.mjs` cho HTTP, PG, Mailpit và worker. Browser chờ B4.
- DoD: Typed ACCOUNT delivery and ambiguity/revoke tests pass; only support verified, no full AC-F18-01-01, AC-F18-01-02, AC-F18-01-03, AC-F18-01-04, AC-F18-01-05 claim.

See [execution entry point](../../../AGENTS.md); no claim of runtime readiness until gates and evidence are recorded.

## Kịch bản nghiệp vụ

- Giá trị: mời đúng người đúng lượt, báo trạng thái cho bên có quyền. Actor: sender thực hiện gửi envelope; hệ thống tạo event theo trạng thái committed; recipient nhận. Điều kiện envelope valid, recipient ready, sender có quyền, template hợp lệ, email cấu hình.
- Luồng: transition hợp lệ → event → queue delivery → kiểm lại state/recipient/terms → gửi email chứa đường dẫn đúng scope với TTL, không gửi PDF mật đính kèm mặc định → lưu delivery status. Hoàn tất/từ chối/hủy/hết hạn gửi thông báo theo loại sự kiện và policy. Thay thế: email disabled ở dev thì ghi mail test; retry khi transient; người nhận chưa vào lượt không nhận link hành động. Ngoại lệ: mail fail → giữ nguyên envelope state, hiện delivery failure/retry; không khai “đã đọc”; kết quả không rõ → UNKNOWN, kiểm tra/đối soát trước retry.
- Hậu điều kiện event theo audit, người nhận được gửi hoặc biết lỗi. BR-NOT-01/02/03. Dependency M06/M09/M10/M14; mail gateway đề xuất. UI: Envelope Detail / Activity & Delivery.
- AC: (1) cùng event retry/replay không tạo intent trùng (dedupe theo event ID + recipient + channel; provider có thể gửi trùng nếu timeout và không hỗ trợ idempotency, không cam kết exactly-once); (2) người thứ hai không nhận lời mời hành động trước lượt; (3) mail provider lỗi không đánh dấu signed/completed; (4) link bị revoke/hết hạn không cho xem tài liệu; (5) không lộ hợp đồng/chứng thư bí mật trong mail.

## Stable acceptance criteria
| AC ID | Kết quả cần quan sát | Phạm vi |
|---|---|---|
| AC-F18-01-01 | cùng event retry/replay không tạo intent trùng (dedupe theo event ID + recipient + channel; provider có thể gửi trùng nếu timeout và không hỗ trợ idempotency, không cam kết exactly-once) | P0 slice; phase expanded AC review |
| AC-F18-01-02 | người thứ hai không nhận lời mời hành động trước lượt | P0 slice; phase expanded AC review |
| AC-F18-01-03 | mail provider lỗi không đánh dấu signed/completed | P0 slice; phase expanded AC review |
| AC-F18-01-04 | link bị revoke/hết hạn không cho xem tài liệu | P0 slice; phase expanded AC review |
| AC-F18-01-05 | không lộ hợp đồng/chứng thư bí mật trong mail. | P0 slice; phase expanded AC review |

Before code: reviewer confirms exact sub-scope/AC phase, dependency closure, D02 proof and D03/D04 specs.

## F18-01 — Slice S01 account email worker support (full signature notifications later)
PARTIAL_S01_SUPPORT. See scope above. apps/api/src/modules/notifications/ owns typed delivery/attempt; reuse actual bounded worker path and SMTP adapter. No notification center, queue platform or new network API. Active candidates ops.delivery_intents (sole outbox), ops.delivery_attempts, iam.auth_challenges. Mandatory [current IAM delivery contract](../../system/iam-account-delivery.md), [schema](../../system/database-schema.md), P01a/b.

1. F01-01 calls the M18 owner to persist an ACCOUNT scoped EMAIL_VERIFY typed intent (logical email_verification_requested fact, not a separate event) for exact user/challenge, workspace NULL, in same transaction as challenge. No raw OTP in outbox/body DB; no notification event before commit.
2. Worker claim/reconcile are private responsibilities (claimNotificationDelivery/reconcileNotificationAttempt in the contract, deliverRegistrationMail/settle in current source). Persist exact SENDING attempt/fence before SMTP. Immediately re-resolve user pending, exact normalized email and current challenge+TTL/key versions; skip inactive/superseded or lost fence. Derive exact OTP using protected K_D version in worker process, not private signing key or verifier key; render minimal verification mail, no request/form logging, discard code memory best effort. Local development/test sends synthetic address to Mailpit or sandbox only.
3. Commit actual result guarded by attempt/fence. Known no-send may retry same active challenge with new attempt; provider unknown outcome quarantined/reconciled, never re-dispatch blind; process failure after send does not mean not-sent. Explicit registration resend rotates code/browser binding; old queued safe-cancel, old in-flight mail may arrive but cannot verify. No exactly-once mail guarantee.
4. No enrollment/session/key/recipient authority from email. Full template notifications/signing events/links and provider adapters remain later S04/S06/S07; no future physical specs now.

**Boundary:** The above S01 enabling subset remains current; the following full-feature behavior applies only on S07 activation.

## Later-slice logical implementation context

### Intent and acceptance linkage
- Capability: Queue and deliver committed signing/invite/completion notifications safely.

### Decision logic and guard
Only known committed domain event and recipient scope; first eligible step notification after active state, not mail ACK. Minimal mail content no confidential contract/keys; invitation scoped expiry and revoke semantics. SMTP synthetic during test; real-data mode separately approved.

### Request, state and data flow
1. Resolve actor, authoritative resource version/state, permission and scope from server; validate inputs and relevant current policy (not UI authority).
2. Domain transition and deduped event/intent in same transaction; worker claims/fences attempt, sends only exact eligible audience, rechecks state/expiry before dispatch when applicable. Known-no-send retry allowed; timeout unknown quarantine/reconcile, no guarantee exactly-once SMTP. Delivery state never changes signature/completion.
3. Display queued/delivered/failed/unknown independently; explicit authorized resend/status, outdated link denied. S01 account-global OTP path remains separate, no workspace FK shortcut.
4. Failure path must not publish a transition or expose forbidden resource facts; show bounded safe result. Evaluate stale inputs explicitly. Verify exact state/effect inside relevant owner boundary.

### Failure/edge verification and user story
Replayed event one intent per event/recipient/channel; B does not receive actionable request before step; email failure preserves committed PDF; revoked/expired link cannot view; no secrets or attachment leak.

## F18-01 — Slice S01 supporting tasks
- T-F18-01-S01-01: Create/reuse greenfield in-process typed-intent worker and SMTP/Mailpit setup; P01a account scope FK with workspace NULL, typed intent only, no raw OTP in app DB/log.
- T-F18-01-S01-02: Implement only bounded claim, attempt/fence, current proof revalidation/secret-key derivation, known no-send retry and unknown reconciliation; local synthetic delivery. Verify actual P01b/G-IAM-03/04 and integration crash/replay/rotation, no blind duplicate.
- T-F18-01-S01-03: Link real mailbox delivery to F01-01 E2E and record command, versions, fixture, redacted outcomes. No real emails/test side effects. Full F18-01 signing notifications not completed.

## Slice S07 activation and implementation sequence (proposed, NOT_RUN)
**Gate:** P07; **AC:** AC-F18-01-01, AC-F18-01-02, AC-F18-01-03, AC-F18-01-04, AC-F18-01-05. No implementation until prerequisite minimum capabilities and mandatory PoC evidence.

| Task | Target / observable result | Verification |
|---|---|---|
| F18-01-A | Inspect actual source, current scope/permissions, compare dependencies; record P07 proof and selected logical design. | Reconciled plan/paths, no future physical contracts. |
| F18-01-B | Queue and deliver committed signing/invite/completion notifications safely. Freeze only needed current-slice contracts and add owner guard/command. | Real positive and denial/validation test per technical spec. |
| F18-01-C | Implement transaction/state transitions and relevant integrations; validate fault/retry/revocation behavior without speculative infrastructure. | Replayed event one intent per event/recipient/channel; B does not receive actionable request before step; email failure preserves committed PDF; revoked/expired link cannot view; no secrets or attachment leak. |
| F18-01-D | Wire only applicable approved UI/real API or worker boundary; demonstrate expected state/errors and update docs from actual code. | AC-F18-01-01, AC-F18-01-02, AC-F18-01-03, AC-F18-01-04, AC-F18-01-05; actual integration and browser/technical evidence, no mock completion. |

## Slice S01 refinement: one dispatch authority
Register/resend atomically inserts QUEUED typed intent with challenge and audit. No materialized event row, event_id, independent scanner or broker. Intent only worker queue. Lease/attempt transitions and 3-attempt known-no-send bounded policy in [IAM protocol](../../system/iam-account-delivery.md); expired SENDING UNKNOWN, no retry without verified reconciliation. SMTP ACCEPTED does not prove DELIVERED. Runtime NOT_RUN.

### Second-pass dispatch persistence (NOT_RUN)
Exact one intent per mandatory same-account EMAIL_VERIFY challenge, canonical target_scope_key and logical_key; recheck purpose, owner, live nonce/epoch/expiry before claim/preflight. No independent aggregate event or relay index. Only one active SENDING attempt per intent; each retry new fence/attempt_no; UNKNOWN terminal for old dispatch, explicit new challenge/resend distinct. Deferred receipt events/DELIVERED/BOUNCED not physical S01. [IAM protocol](../../system/iam-account-delivery.md).

## Giao diện

<!-- BEGIN SCREEN CONTEXT -->
| Màn hình | Route | Operation thuộc vùng | Thiết kế |
| --- | --- | --- | --- |
| [Screen S18 · Review & send](../../screens/S18_review-send/spec.md) | /w/:workspaceId/envelopes/:envelopeId/review | Chưa mở | NOT_DESIGNED |
| [Screen S19 · Envelope detail](../../screens/S19_envelope-detail/spec.md) | /w/:workspaceId/envelopes/:envelopeId | Chưa mở | NOT_DESIGNED |
| [Screen S25 · Recipient result](../../screens/S25_recipient-result/spec.md) | /sign/:assignmentId/result | Chưa mở | NOT_DESIGNED |
| [Screen S32 · Notifications](../../screens/S32_notifications/spec.md) | /w/:workspaceId/notifications | Chưa mở | NOT_DESIGNED |
<!-- END SCREEN CONTEXT -->

## Ca kiểm thử

Feature đầy đủ chưa chạy. Xét riêng phần hỗ trợ Slice S01. [AC](#stable-acceptance-criteria), [kịch bản](#kịch-bản-nghiệp-vụ) and [security invariants](../../system/security-invariants.md).

### Kiểm thử theo quyết định · NOT_RUN

TC-F18-01-01 → AC-F18-01-01 · fixture tổng hợp. Replay chuyển lượt A khi B còn đợi. Kiểm PG chỉ có một intent A, không có intent B. Đọc Mailpit để xác nhận đúng người và không đính kèm tài liệu.

TC-F18-01-02 → AC-F18-01-02 · Đặt A trước B. Khi A còn SIGNING_PENDING kiểm inbox B không có invite. Commit A rồi kiểm chỉ một intent cho B.

TC-F18-01-03 → AC-F18-01-03 · Giả lập SMTP lỗi sau SEND. Kiểm DB không có SIGNED hoặc COMPLETED do lỗi mail, assignment vẫn theo lượt đã commit.

TC-F18-01-04 → AC-F18-01-04 · Thu hồi assignment rồi mở lại link đã gửi. Kiểm API không trả nội dung, không cấp grant mới.

TC-F18-01-05 → AC-F18-01-05 · Gửi notice hoàn tất qua Mailpit. So body, attachment và log với fixture, không chứa PDF, bí mật chứng thư hay raw token trong log.

### F18-01 — Slice S01 support · [phạm vi đã chạy](../../journals/2026-12-25-s01-registration.md#f01-01-be)
| Test | Expected | AC/gate |
|---|---|---|
| TC-F18-01-S01-01 | Real ACCOUNT intent + workspace NULL, exact user/challenge, duplicate claim same logical intent fenced; after commit actual synthetic Mailpit receives correct OTP. | AC-F18-01-01 subset; P01a/b/G-IAM-01..04 |
| TC-F18-01-S01-02 | Failure before/after SMTP, unknown result reconciled without blind dispatch, expired/superseded intent skipped and stale mail cannot activate. | AC-F18-01-01 subset, P01b/G-IAM-04 |
| TC-F18-01-S01-03 | Worker role only expected derivation access; no code/raw secrets in DB/logs; exact synthetic target; no mail before rolled-back commit. | AC-F18-01-01 subset, P01b/G-IAM-02/03 |
| Future | Ordered recipient invitation, signing lifecycle notification, revoked link, no sensitive PDF leak. | AC-F18-01-02, AC-F18-01-03, AC-F18-01-04, AC-F18-01-05 later NOT_RUN |
Use `apps/api/test/p01b.test.mjs` for worker integration and the F01-01 B4 journey for browser proof. OTP alone cannot close the full AC.

- P01b support regression NOT_RUN: verify simultaneous claims result in one SENDING attempt, duplicate event does not materialize another intent; known no-send bounded retry, expired/unknown lease quarantined and old queued challenge canceled. No claim worker reads outbox independently.
