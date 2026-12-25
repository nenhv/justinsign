# F01-04 — Quản lý phiên đăng nhập và đăng xuất

<!-- BEGIN FEATURE CONTEXT -->
Rank 3 · M01 Authentication · P0 · Slice S01 · [DETAILED](../../system/implementation-status.md#design-readiness)

- Phụ thuộc F01-02 · [gate](../../system/vertical-slices.md) P01c · [support](../../system/dependency-graph.md) session_issuance, account_audit_append
- [BR](../../system/business-rules.md) BR-02, BR01-08, BR01-09 · [Security](../../system/security-invariants.md) SEC-01, SEC-02, SEC-10, SEC-13 · [quyền](../../system/permissions.md) · [WF-02](../../flows/WF-02_dang-nhap-mfa-m01-m02.md), [WF-23](../../flows/WF-23_tai-khoan-phien-m01-m02.md)
- [B2](../../../plans/2026-12-24-s01-registration/phase-02-registration.md) 02-03 · [giao thức và khóa](../../system/iam-account-delivery.md) · [mapping](../../system/engineering.md#f01-04)
- Slice S01 · [iam.users](../../system/database-schema.md#iamusers), [iam.sessions](../../system/database-schema.md#iamsessions), [iam.auth_challenges](../../system/database-schema.md#iamauth_challenges), [iam.mfa_credentials](../../system/database-schema.md#iammfa_credentials), [ops.audit_events](../../system/database-schema.md#opsaudit_events) · [HTTP](../../system/api-contract.md#s01-operation-behavior) loginPassword, getAccountSessions, revokeAccountSession, logout
<!-- END FEATURE CONTEXT -->

## Quyết định nghiệp vụ

- Chủ thể và quyền: Phiên self còn sống. ID phiên đích chỉ là locator. Mutation cần Origin và CSRF ràng buộc phiên.
- Lệnh và dữ liệu: M01 · getAccountSessions(cursor, limit), revokeAccountSession(sessionId), logout(scope) trên Session và epoch User. Dùng lại loginPassword làm fixture.
- Chuyển trạng thái: Khóa user trước các phiên theo thứ tự, revoke mục tiêu hoặc toàn bộ theo scope, ghi audit cùng tx. Logout all đổi epoch. Cookie chỉ clear theo kết quả commit.
- Từ chối: Phiên ngoài subject giống ID không tồn tại. Không gia hạn phiên vừa revoke hay suy ra logout thành công khi DB lỗi.
- Cần chốt: Đối chiếu live guard, cursor và các phiên đã xoay của F01-02 trước mở 02-03. Admin kill và recovery ở scope sau.

M01 · Slice S01 · P0 · ACTIVE candidate · source absent · NOT_RUN. F01-02 BE and scoped P01c → 02-03 remaining P01c. Reuse loginPassword and the live guard, never mount a second login.

## Kịch bản nghiệp vụ

M01 · Slice S01 · P0 · ACTIVE candidate · NOT_RUN

**Mục tiêu.** Khi mở S09, nhận danh sách phiên của mình. Có thể thu hồi một phiên, đăng xuất hiện tại hoặc tất cả. Không có quyền quản trị phiên của người khác.

**Actor và điều kiện.** Chủ tài khoản ACTIVE có phiên còn hiệu lực.

**Kết quả.** Phiên bị thu hồi không qua được request kế tiếp. Thu hồi một phiên giữ nguyên phiên khác. Đăng xuất tất cả thay auth_version.

**Nhánh khác.** Phiên đích đã thu hồi vẫn cho phép no-op từ phiên gọi hợp lệ. Caller đã bị thu hồi phải đăng nhập lại. Lỗi DB giữ nội dung riêng tư ẩn, không báo thành công.

**Phụ thuộc.** F01-02 và phần P01c đã chứng minh. Dùng lại session guard, hoàn tất phần P01c còn lại.

- Giá trị: chấm dứt truy cập phiên thất lạc hoặc tài khoản bị khóa. Actor là chủ phiên ACTIVE. Quản trị qua F19-01 thuộc phạm vi sau. Màn hình Sessions/device list; nút logout trên app shell.
- Main: hiển thị thiết bị/phiên gần đây, lần hoạt động cuối và hạn phiên, session hiện tại; user chọn revoke session hoặc logout; server vô hiệu; các request sau đó bị từ chối; logout xóa cookie; logout all có xác nhận.
- Alternative: session hết hạn -> login lại và phục hồi điều hướng an toàn; tự thu hồi khi password reset/disabled.
- Exception: session đã revoke -> kết quả idempotent; server không truy cập được store -> fail closed thao tác nhạy cảm.
- Post: session trạng thái valid/revoked/expired, ghi audit tương ứng. Rules BR01-08 cùng subject mới được tự xem/revoke, quản trị chỉ qua action riêng; BR01-09 kiểm tra phiên mỗi thao tác bảo mật, không chỉ cookie còn hạn. Permission self.session.read, self.session.revoke. Security: không hiển thị token/bí mật; không trả IP; CSRF và kiểm tra ownership.
- F01-02 prerequisite. F01-03/F19-01 triggers later.

## Stable acceptance criteria
| AC ID | Kết quả cần quan sát | Phạm vi |
|---|---|---|
| AC-F01-04-01 | revoke A không revoke B khi không chọn logout all; session A bị chặn ngay yêu cầu kế tiếp; không revoke session người khác bằng sửa ID. | P0 slice; phase expanded AC review |

## Command map

Mount once below /api/v1. Operation IDs name proposed owner functions. [OpenAPI](../../system/openapi.yaml) defines wire DTOs. [Behavior and errors](../../system/api-contract.md#s01-operation-behavior), [IAM protocol and audit](../../system/iam-account-delivery.md#transaction-protocol) and [schema registry](../../system/schema-registry.json) govern all rows. No DDL beyond P01a. AC and TC suffixes refer to AC-F01-04-NN and TC-F01-04-NN.

| Rule | Action → service → data | AC | TC |
|---|---|---|---|
| BR01-08/09 | S09 getAccountSessions → iam.users, iam.sessions and active iam.mfa_credentials projection | 01 | 01,02,04–07 |
| BR01-08 | S09 revokeAccountSession → owned session + ops.audit_events | 01 | 01,02,04,05,08 |
| BR01-09 | S09 logout → current or all owned sessions, user epoch invalidates older iam.auth_challenges, audit | 01 | 03–06,08 |

## Source mapping

**Target 02-03** · Đối chiếu [F01-04](../../system/engineering.md#f01-04) và [test](#ca-kiểm-thử) với source F01-02 trước khi sửa. Trong `apps/api/src/modules/iam/sessions/` mở rộng `sessions.routes.ts`, `sessions.controller.ts`, `sessions.schema.ts`, `sessions.service.ts`, `sessions.repository.ts` và `sessions.middleware.ts`. Guard gọi service xác thực live, fail closed khi DB lỗi. Service kiểm self từ session, không dùng userId do UI cấp, giữ lock và gọi audit M14 cùng tx. Chỉ repository thực thi SQL.

Giữ một getAccountSessions. Thêm revokeAccountSession và logout, không tạo loginPassword thứ hai. B4 dùng lại `apps/web/src/pages/auth/AccountSecurityPage.tsx`, `components/auth/`, `hooks/auth/useAccountSecurity.ts` và `apis/auth.api.ts` cho session list và logout. Xóa cache nhạy cảm khi xác nhận logout hoặc mất xác thực.

## Flows
1. GET /auth/sessions: guard live ACTIVE account/self only, safe cursor per canonical API; query sanitized own current/recent rows, safe optional deviceLabel, lastSeenAt, expiresAt, active/current booleans; no IP/raw cookie/hash. Derive current from looked-up live session, not request locator. Mark expired/revoked not active. Handle empty recent list/error/refetch. No workspace implied.
2. DELETE /auth/sessions/{sessionId}: exact Origin + signed CSRF and live actor. Resolve target via current user_id and locator; foreign/nonexistent generic denial. Under transaction lock relevant account and owned session, set revoked_at idempotently for already-revoked own target while caller still live; append actual audit outcome. Same-account other sessions unaffected. If target current clear auth/CSRF cookies only after commit, navigate login and clear cache. Next request with stale cookie must fail live lookup immediately; no cache/event lag. Concurrent revoke vs request: mutation of protected resource must revalidate authority at relevant commit boundary; already committed prior action not undone.
3. POST /auth/logout `{all:false}`: revoke current under same guard/transaction, clear session/CSRF/preauth cookies with separate Set-Cookie same attributes. `all:true`: explicit UI confirmation, under user lock bump auth_version and revoke sessions atomically; old password/MFA challenges bound to previous version fail closed. Login racing all-session revoke must recheck expected version under lock. Do not revoke another account. S01 access loss on next request, no invented device event/notification service.
4. Expired/revoked/disabled/invalid cookie or unknown auth_version causes generic 401 and safe reauthentication. Server unavailable: don't claim logout persisted merely by clearing client memory; show generic retry and fail closed for protected content, no silent continued access. Retrying a logout from revoked current cookie returns unauthorized, not a new session or proof.

## Transaction / safety
Session token raw never leaves cookie; sessionId is safe reference, not credential. Validate account ACTIVE, auth_version, revoked_at, idle and absolute deadlines on each protected request. Session creation and auth upgrade F01-02 own transaction; revoke own/all and audit F01-04 own transaction. Strict Origin + signed CSRF from canonical policy on mutation; session/CSRF cookies rotated/cleared after successful server commit. No destructive reset or admin session search; full device management/admin report deferred. Minimal own list/revoke/logout in S01 as already present in active OpenAPI; no new routes.

### Session list and retries

Only cursor and limit are allowed. Use the OpenAPI bounds (cursor ≤256, limit 1–100). Local candidate when omitted is 20. Use the user-scoped ordered pair created_at DESC, id ASC, preserving database timestamp precision. A cursor carries a bounded continuation position, never a user selection or authority. Reject malformed or ambiguous query input. Select only caller rows, fetch one extra to determine nextCursor, return null at end. Determine current from the live caller independently. Compute active using revocation, epoch and both deadlines. Do not expose raw IP, credential or hash.

Revoking a target twice from a different still-live owned session returns REVOKED with no second state change. Self revoke makes the next request unauthorized. All-logout serializes on user, invalidates older epochs including pending preauth and rechecks sessions in stable order. A fresh login initiated after commit is a separate request. See [transaction protocol](../../system/iam-account-delivery.md#transaction-protocol).

## Ordered session lifecycle implementation
NOT_RUN; P01c mandatory. Reuse F01-02 iam/sessions guard; minimal own functions only.

| Task | Prerequisites | Work / proposed locations | Expected result & verification |
|---|---|---|---|
| T-F01-04-01 | F01-02 guard + scoped P01c, remaining proof below | Inspect actual session store and queries; verify live authority with actual DB; agree existing migration/paths; no new device table. | Reuse implemented session code and identify remaining tests; no unsafe cache. |
| T-F01-04-02 | 01 | iam/sessions routes/service; GET safe own list, cursor, current metadata; DELETE owned target, atomic revoke/audit. | Cross-user denied, immediate next-request failure, own other session unaffected. AC-F01-04-01. |
| T-F01-04-03 | 02 | POST logout current/all; CSRF/Origin; lock and version bump for all, cookie clearing after commit. | All sessions invalid after all, challenge stale; failed backend not falsely reported. AC-F01-04-01. |
| T-F01-04-04 | 02,03 | P01c focused PostgreSQL/API tests: current/all logout, cross-user, revoke race, expiry/disabled, exact CSRF/Origin and session DTO; reuse valid owner code. | AC-F01-04-01 scoped BE proof. No auto browser/UI or screenshots; actual browser-specific evidence still required. |
| T-F01-04-05 | 04 + screen-ready group | Wire S09 session actions, run locally, then test, review and record evidence. | User observes actual two-browser journey, no stale local state. Complete S01 only after applicable scoped proofs. |

## Điều kiện mở 02-03

Đọc journal 02-02 khi có. Xác nhận getAccountSessions và guard dùng chung với login, test đúng cursor, account, expiry và rotation. Mở rộng cùng capability, không tạo session store, bảng, endpoint bootstrap hay middleware thứ hai. Dùng [schema và rollback](../../system/database-schema.md#s01-physical-review), [transaction](../../system/iam-account-delivery.md#transaction-protocol) và [audit](../../system/iam-account-delivery.md#audit-facts-by-command). Lỗi trước commit giữ nguyên phiên và cookie. Mất phản hồi sau commit phải hỏi lại server, không dựa vào state tab. SMTP, secret provisioning và worker không tham gia logout.

## Definition of Done

Backend requires all current AC subclaims mapped to passing synthetic unit, actual Express, PostgreSQL, applicable Mailpit/provider, race, rollback and regression observations with [journal evidence](../../system/implementation-status.md#completion-evidence). No completion by static review. Defer browser-only claims to real B4. Full user-facing completion requires approved Stitch region, real API integration, manual security and UI acceptance and synchronized documentation. Record any later-slice AC separately.

## Giao diện

<!-- BEGIN SCREEN CONTEXT -->
| Màn hình | Route | Operation thuộc vùng | Thiết kế |
| --- | --- | --- | --- |
| [Screen S09 · Tài khoản & bảo mật](../../screens/S09_tai-khoan-bao-mat/spec.md) | /settings/security | getAccountSessions, revokeAccountSession, logout | NOT_DESIGNED |
<!-- END SCREEN CONTEXT -->

### Ghép giao diện với API
S09 displays sanitized session metadata for current/recent own sessions from actual GET. Revoke other/current, logout current/all with confirmation for all, no admin/device search. Loading/error/retry, inactive row, current indicator, unauthorized state navigate login. In minimal shell logout action revokes server session first; clear UI only on success or clear authentication for unauthorized response; no retained sensitive data. [Auth Stitch batch](../../system/stitch-workflow.md), approved export not supplied.

## Ca kiểm thử

### F01-04 — Test plan and AC evidence
All NOT_RUN. Real migrated PostgreSQL + app and isolated browser contexts A/B same synthetic account, C different account.

| Case ID / level | Stimulus & exact assertion | Mapping | Result |
|---|---|---|---|
| TC-F01-04-01 integration/E2E | A and B are sessions of the same synthetic user. C belongs to another user. List A displays sanitized self sessions, current A only; revoke B from A → B next protected request 401/deny, A still allowed; duplicate revoke by still-live A idempotent. | AC-F01-04-01, P01c | NOT_RUN |
| TC-F01-04-02 scope/API | C attempts B revoke via guessed sessionId → generic deny, B unaffected; own list excludes C; raw cookie/token hash/PASSWORD/TOTP not returned in DTO/log. SessionId alone never authorizes. | AC-F01-04-01 | NOT_RUN |
| TC-F01-04-03 browser | Logout current A clears session/CSRF/preauth cookies only after server rejection of old session; B unaffected. Logout all B with UI confirmation bumps version, revokes all current sessions; preauth challenge stale, old cookies fail; race concurrent login checks version before commit. | AC-F01-04-01, P01c/G-IAM-05 | NOT_RUN |
| TC-F01-04-04 security | Mutations with missing/mismatched Origin/header, copied CSRF from other session or stale auth_version denied, no revoke. Expired idle/absolute, disabled and revoked states rejected on every next request irrespective browser memory. | AC-F01-04-01, P01c | NOT_RUN |
| TC-F01-04-05 fault + visual | DB unavailable/txn fail does not report success or disclose protected cache; browser shows generic retry/reauth state. S09 session list loading/error/empty/status, revoke confirmation/logout, keyboard/mobile and approved screenshot verified. | AC-F01-04-01, UIAC-S09-02, UIAC-S09-03, P01c | NOT_RUN |

Đích `apps/api/test/sessions.test.mjs` (unit) và mở rộng `apps/api/test/p01c.test.mjs` (HTTP, PostgreSQL, race). [Mapping](../../system/engineering.md#kiểm-thử). Ghi riêng B4 manual. Capture actual commands/versions, fixture and bounded observations with cookies redacted. No mock-only tests as proof. No admin UI, recovery or signing-step-up implementation in S01.

- TC-F01-04-06 (NOT_RUN): idle refresh under concurrent revoke/deadline/all-logout never revives stale token; absolute expiry stays fixed. Live current session and MFA boolean remain correct on paginated read/hard reload; DB loss 503 suppresses private content. AC-F01-04-01; P01c.

### Boundary fixtures · P01c · NOT_RUN

- TC-F01-04-07 → AC-F01-04-01. Use equally timed sessions across two users. With limit=1 paginate without duplicates on a stable set, validate currentSession when absent from page and null nextCursor on last page. Modified position cannot select another user. Reject duplicate query keys, limit=0/101 and cursor >256 with 422. Revoked rows never appear active.
- TC-F01-04-08 → AC-F01-04-01. Compare foreign and random target → same 404. Missing CSRF → 403. Revoke current then retry → 401. Roll back an audit insert during all-logout and assert no partial epoch change or cookie clear. Race a stale password verification against committed all-logout, no session issued from the earlier snapshot.
