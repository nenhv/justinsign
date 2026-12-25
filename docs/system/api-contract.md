# Current API catalogue

[OpenAPI](openapi.yaml) owns method, path relative to /api/v1, parameters, schemas, security, success, Problem and per-operation error set. [Operation registry](operation-registry.json) mirrors that contract for projections. Its source_path is a relative HTTP path, never an observed code file. No internal HTTP operations in S01.
- **registerAccount** — POST /auth/register: Đăng ký tài khoản và gửi email proof
- **resendEmailVerification** — POST /auth/verification/resend: Resend email proof invalidating prior challenge
- **verifyEmailProof** — POST /auth/verification/complete: Complete email proof and credential setup, provision personal workspace
- **loginPassword** — POST /auth/login: Password login and separate MFA challenge
- **verifyLoginMfa** — POST /auth/mfa/challenges/{challengeId}/verify: Complete pending login TOTP
- **beginMfaEnrollment** — POST /auth/mfa/enrollment: Enroll TOTP (one-time provisioning material)
- **confirmMfaEnrollment** — POST /auth/mfa/enrollment/{factorId}/confirm: Validate and activate enrolled factor
- **getAccountSessions** — GET /auth/sessions: Read current account security snapshot and own safe session metadata
- **revokeAccountSession** — DELETE /auth/sessions/{sessionId}: Revoke a selected own session
- **logout** — POST /auth/logout: Revoke current or all own sessions

Future API is not specified; see feature requirements.


---

## S01 operation behavior

Danh sách trên là wire contract. [createApp](../../apps/api/src/app.ts) mount ba operation đăng ký khi có cấu hình. Riêng [fixture P01c](../journals/2026-12-25-s01-login-proof.md#f01-02-be) truyền `loginProof` để thêm loginPassword và getAccountSessions. Khi có store, [T04](../journals/2026-12-25-s01-enrollment.md#f01-02-be) ghép thêm beginMfaEnrollment và confirmMfaEnrollment. [Bằng chứng và sai khác](implementation-status.md#chênh-lệch-khi-rà-soát-source-s01) giới hạn những gì đã chạy. Các operation còn lại chưa có route quan sát được. Dùng `operationId` tra đúng path và schema qua selector, kể cả Problem, cookies và các nhánh trả về.

Command nội bộ như tạo PERSONAL/OWNER, append audit và enqueue intent dùng chung transaction của owner. Không cho client chọn identity hoặc gọi worker. M18 claim và fence trước SMTP, settle đúng attempt sau I/O, xử lý UNKNOWN theo [protocol](iam-account-delivery.md#minimal-s01-dispatch-persistence). Không bật endpoint ký tùy ý hay trả secret.


The operationId is also the proposed service command name. Map the actual symbol when implemented. Use [IAM quotas and locks](iam-account-delivery.md#transaction-protocol), [SEC-01 and SEC-10](security-invariants.md) and the screen links in each feature. Changes below are behavioral clarifications of the existing wire surface. No new status or DTO.

| Operation / screen | Authorization, decision and atomic effects | Required negative result |
|---|---|---|
| registerAccount · S01 | Visitor, public.register. New normalized email → user + challenge + typed intent + audit. Duplicate → 202 with same ACK and decoy cookie. | Racing loser never reissues or updates. Password field → 422. |
| resendEmailVerification · S02 | Visitor, public.verifyEmail. Explicit permitted pending resend rotates under user lock. Always 202 status ACCEPTED on admitted success. | Unknown/active/disabled decoy. Cooldown 429 precedes lookup. No rotation on denial. |
| verifyEmailProof · S02 | public.verifyEmail + bound registration cookie. Consume, activate, credential, personal OWNER and audit once. Clear cookie after 200 only. | Generic 422 including absent cookie, unknown, invalid or exhausted proof. Only still-bound expiry 410 or provable state conflict 409. No duplicate activation. |
| loginPassword · S03 | public.login. Credential check under version guard. One 200 branch, authenticationLevel PASSWORD with session, or status CHALLENGE with preauth only. | Unavailable account, bad password or credential-only block → identical 401. No privileged session. |
| verifyLoginMfa · S04 | public.completeMfa. Exact challengeId and preauth cookie, current user epoch, factor, TTL, quotas. Consume challenge and strictly newer counter, issue MFA session with audit. | Wrong binding, replay or failed authentication → 401. 410 only for proven bound expiry. One success in a race. |
| beginMfaEnrollment · S09 | self.mfa.enroll. Live PASSWORD session, currentPassword reauth. Stage protected seed and bind PENDING to session. Return 201 provisioningUri once. | Bad currentPassword 403, missing/expired session 401, active replacement 409, quota 429. Reconcile orphan on rollback. |
| confirmMfaEnrollment · S09 | self.mfa.enroll. Exact owned pending factorId and initiating session. Commit first counter, activation, epoch bump, revocations, rotated MFA session and audit. | Foreign/wrong session denied without factor details. Invalid shape 422, expired own 410, stale conflict 409, quota 429. No counter reuse. |
| getAccountSessions · S09 | self.session.read. Live own session only. F01-02 supplies complete DTO from one snapshot. F01-04 owns session controls. | Invalid cursor/limit → 422. Revoked caller → 401. Current session and active-factor boolean independent of page. |
| revokeAccountSession · S09 | self.session.revoke. Lock caller and owned sessionId. Mark once. Return 200 REVOKED for already revoked target if caller still live. | Foreign/missing target → same 404. Revoked caller → 401. Clear caller cookies only for current revoke. |
| logout · S09 | self.session.revoke. all=false revokes caller. all=true also bumps user epoch and revokes all owned sessions. Audit then clear cookies after commit, 200 LOGGED_OUT. | Invalid caller 401. Ambiguous commit or outage never implies successful logout. |

All mutations require exact Origin. Session mutations additionally require signed CSRF cookie and matching X-CSRF-Token bound to this live session. Missing/wrong Origin or CSRF → 403. No implicit CSRF token on public registration or pending MFA. Path IDs are UUID locators. GET and DELETE have no body. JSON operations reject malformed input, missing, excess or wrong-typed fields with 422. Transport rejects unsupported media and oversized input before the command per [Express](engineering.md#express-5-adapter). No generic replay cache. Use no-store including 503 on unavailable dependencies. For 409/410 never infer a subject from an unbound request. No 429 on a route without that response.

# RFC 9457 problem details (proposed)
application/problem+json requires type, title, status, code and correlationId. Optional detail and errors must be safe. The general examples below are not additional S01 statuses. Denial does not reveal hidden ID or file existence.
| HTTP | Classes | Action |
|---|---|---|
| 400/422 | invalid/validation/unsupported | safe field info, no effects |
| 401 | unauthenticated, session expired | re-auth |
| 403/404 | policy denied / not found | hide inaccessible resource existence as policy requires |
| 409 | stale version/state, conflict, mismatching idempotency fingerprint, pending reconcile | reread/review; no blind crypto retry |
| 410 | expired/revoked invitation/link (safe disclosure only) | new scoped authorization |
| 413/415 | size/media | reject before release |
| 429 | rate/quota | bounded Retry-After |
| 500/503 | generic internal/dependency unavailable | correlation, no false success |
| 202 | request accepted | S01 generic ACK has no job locator and makes no delivery claim |
[Problem Details RFC9457](https://www.rfc-editor.org/rfc/rfc9457). Verification report can legitimately return HTTP 200 with INDETERMINATE status. Use only the x-error-codes and responses of the selected operation.

## Operation code mapping (D03 registry, candidate)
| Code | HTTP |
|---|---|
| AI_DISABLED | 403 |
| BAD_REQUEST | 400 |
| CONFLICT | 409 |
| EXPIRED | 410 |
| FORBIDDEN | 403 |
| INDEX_NOT_READY | 409 |
| LIMIT_EXCEEDED | 413 |
| NOT_FOUND | 404 |
| PAYLOAD_TOO_LARGE | 413 |
| RATE_LIMITED | 429 |
| SCOPE_STALE | 409 |
| SERVICE_UNAVAILABLE | 503 |
| UNAUTHENTICATED | 401 |
| UNAUTHORIZED | 401 |
| UNAVAILABLE | 503 |
| UNSUPPORTED | 422 |
| UNSUPPORTED_MEDIA_TYPE | 415 |
| VALIDATION_ERROR | 422 |
| VALIDATION_FAILED | 422 |


---

# S01 events — NOT_RUN
iam.email_verification_requested.v1 is the logical name of the one durable committed ACCOUNT typed delivery intent (the transactional outbox). iam.account_verified.v1 is a local committed/audit domain fact. Neither implies a separate event table, relay or broker; no speculative consumer. See [exact current registry](operation-registry.json). No raw OTP or secret/event body logging.


---

# Idempotency/concurrency (D03 proposal)

> Historical/cross-slice reference; current S01 schema/API and D06 gates override physical assumptions. No future migration or endpoint authorized.
Idempotency-Key on guarded operations where designated; unique scope principal+workspace/global+operation+key hash, request fingerprint. Replay same committed request returns durable result ref, different request under same key conflicts 409; pending result returns job/reconcile state, not false success. Null-safe uniqueness, no arbitrary anonymous reuse; TTL/retention policy OPEN. External unknown effect not safe to repeat blindly. Typed transactional delivery intent and domain write atomic (historical future outbox alternatives are not S01 schema); lease/fence/dedup and consumer idempotency; no exactly-once external guarantee.
Optimistic expectedVersion/stateVersion for mutable draft, current item head/revision fence per signing job. Fresh consent on exact preview/revision/digest and actor; consume once. Verify durable candidate bytes before published pointer and event; if remote result unknown quarantine/reconcile. Cancel/expiry race explicit; retain previous signed revisions. Bulk separate child envelopes and dedup rows; P2/P3 versioned forms/workflows/adapter actions with human approval and scoped grants. [PostgreSQL transaction isolation](https://www.postgresql.org/docs/current/transaction-iso.html). No runtime tests.


---

# Incremental walkthrough
S01 register email/name (no password) → account-global OTP → complete current bound proof + final name/password + personal workspace/owner atomically → login/MFA → logout. Later business flows in [slice plan](vertical-slices.md); no HTTP commitment until slice activation.

## S01 canonical refinements (NOT_RUN)
Exact request/response and error codes in [OpenAPI](openapi.yaml) and [operation registry](operation-registry.json); [IAM protocol](iam-account-delivery.md) supplies rates, guards, ledger and dispatch transitions. All current endpoints may return 503; malformed inputs 422, quota 429 where specified. Generic 422 for unbound verification failures, no enumeration via 410/409. Login PASSWORD or CHALLENGE exactly; MFA login/enrollment confirmation MFA only. GET /auth/sessions returns self user,currentSession,mfaEnrolled,items,nextCursor. Committed QUEUED delivery intent is an atomic local effect, not external delivery. The in-process intent worker is the sole S01 dispatch queue; no PUBLISHED event row, event_id or separate outbox table.

## Second-pass S01 invariants (NOT_RUN)
[Current IAM protocol](iam-account-delivery.md) defines exact email normalization (ASCII, local case preserved/domain lowercase, max254 bytes), 8 KiB JSON/body and bounded KDF admission, local-only vs public release, and public 429 uniform quota vs credential-specific generic 401. Current typed intent is the transactional outbox; no materialized event row, relay lifecycle columns/index or provider receipt callbacks. Keep exact challenge/purpose/account binding and separately fenced attempt. Browser-dependent security assertions require targeted manual evidence; pure BE tests use real PostgreSQL/API/synthetic mail, no Chrome or screenshot default.
