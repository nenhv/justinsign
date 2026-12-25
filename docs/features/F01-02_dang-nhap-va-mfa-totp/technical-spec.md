# F01-02 — Đăng nhập và MFA/TOTP

<!-- BEGIN FEATURE CONTEXT -->
Rank 2 · M01 Authentication · P0 · Slice S01 · [READY_FOR_POC](../../system/implementation-status.md#design-readiness)

- Phụ thuộc F01-01 · [gate](../../system/vertical-slices.md) P01c · [support](../../system/dependency-graph.md) session_issuance, account_audit_append
- [BR](../../system/business-rules.md) BR-02, BR-10, BR01-04, BR01-05 · [Security](../../system/security-invariants.md) SEC-01, SEC-02, SEC-10, SEC-13 · [quyền](../../system/permissions.md) · [WF-02](../../flows/WF-02_dang-nhap-mfa-m01-m02.md)
- [B2](../../../plans/2026-12-24-s01-registration/phase-02-registration.md) 02-02 · [giao thức và khóa](../../system/iam-account-delivery.md) · [mapping](../../system/engineering.md#f01-02)
- Slice S01 · [iam.users](../../system/database-schema.md#iamusers), [iam.password_credentials](../../system/database-schema.md#iampassword_credentials), [iam.sessions](../../system/database-schema.md#iamsessions), [iam.auth_challenges](../../system/database-schema.md#iamauth_challenges), [iam.mfa_credentials](../../system/database-schema.md#iammfa_credentials), [ops.audit_events](../../system/database-schema.md#opsaudit_events) · [HTTP](../../system/api-contract.md#s01-operation-behavior) loginPassword, verifyLoginMfa, beginMfaEnrollment, confirmMfaEnrollment, getAccountSessions
<!-- END FEATURE CONTEXT -->

## Quyết định nghiệp vụ

- Chủ thể và quyền: Tài khoản ACTIVE đã xác minh. Enrollment cần phiên PASSWORD của chính chủ và reauth. Không có workspace đích trong lệnh account-global.
- Lệnh và dữ liệu: M01 · loginPassword, verifyLoginMfa, beginMfaEnrollment, confirmMfaEnrollment và getAccountSessions. PasswordCredential, LOGIN_MFA, MfaCredential, Session và fact M14.
- Chuyển trạng thái: Không có TOTP ACTIVE thì cấp PASSWORD theo policy. Nếu có, chỉ cấp preauth. TOTP mới tiêu thụ counter và challenge trong cùng commit cấp MFA. Enrollment xoay epoch và phiên.
- Từ chối: Thiếu nonce, sai session, replay hoặc snapshot cũ không cấp session. Provider lỗi thì dừng, không hạ về PASSWORD.
- Cần chốt: Proof verifyLoginMfa trên fixture, quota liên challenge và replay counter đã tiêu thụ khi enrollment. AC04 dùng recovery P1.

M01 · Slice S01 · P0 · [journal T01–03](../../journals/2026-12-25-s01-login-proof.md#f01-02-be). P01c còn mở. Fixture synthetic ghép loginPassword, getAccountSessions và hai thao tác enrollment khi có store. Xem [proof T04](../../journals/2026-12-25-s01-enrollment.md#f01-02-be). Recovery AC04 thuộc P1.

## Kịch bản nghiệp vụ

M01 · Slice S01 · P0 · [journal T01–03](../../journals/2026-12-25-s01-login-proof.md#f01-02-be). Đã có [proof T04](../../journals/2026-12-25-s01-enrollment.md#f01-02-be) cho enrollment. Đăng nhập qua MFA chờ T05.

**Mục tiêu.** Sau khi nhập mật khẩu, chỉ cấp phiên phù hợp với trạng thái TOTP hiện hành. Việc xác thực không cấp membership, quyền admin hoặc phép ký.

**Actor và điều kiện.** Chủ tài khoản đã ACTIVE và xác minh email. Đăng nhập công khai, enrollment chỉ cho chính chủ có phiên PASSWORD còn sống.

**Kết quả.** Chưa có factor ACTIVE thì cấp PASSWORD vào S09. Có factor thì chỉ cấp preauth, hoàn tất bằng TOTP mới để có phiên MFA. Enroll thành công thay phiên và vô hiệu phiên cũ.

**Nhánh khác.** Thông tin sai, pending hoặc disabled không cấp phiên. Mất factor không cho bỏ qua MFA. Recovery AC04 thuộc P1.

**Phụ thuộc.** F01-01 BE và P01a/b. Trong P01c dùng chung read/guard với F01-04, không chờ toàn F01-04.

- Giá trị: xác thực user và chuẩn bị cơ chế step-up riêng cho phép ký. Actor: MEMBER/SENDER, ORG_ADMIN, SYSTEM_ADMIN, RECIPIENT có account. Pre: ACTIVE, credential hợp lệ. Màn hình: Login, MFA challenge, Security/MFA setup.
- Main: nhập email/password; server xác thực, thực thi giới hạn thử; nếu đã enroll MFA thì vào bước TOTP; TOTP hợp lệ -> session; Slice S01 vào account shell Screen S09 bằng live session guard, workspace được cấp quyền chỉ sau S02. Enroll từ security settings: fresh authentication, tạo secret, hiển thị QR một lần, xác nhận mã đầu tiên; bật MFA (recovery code một lần/lưu hash thuộc P1; không phát sinh trong S01). Với admin, bắt buộc MFA; với signer chưa enroll, giữ quyền đọc, yêu cầu enroll trước signature authorization M12.
- Alternative (future P1): recovery code một lần; đăng nhập liên kết lời mời trở lại đúng envelope sau xác thực; user chưa MFA thực hiện enrollment trước tác vụ có rủi ro.
- Exception: password hoặc TOTP sai, replay, tài khoản PENDING_EMAIL/DISABLED, session tạo lỗi: không cấp session fully authenticated; thông báo an toàn, retry theo cooldown. Mất factor: luồng support/recovery thuộc P1, không tự bỏ MFA trong S01.
- Post: session xác thực mức thích hợp; audit login; không tạo phiếu ký.
- Rules: BR01-04 login MFA không thay SignatureAuthorization ràng buộc hash/revision/session/nonce; BR01-05 role admin phải MFA; disable/change MFA cần fresh reauthentication, ghi sự kiện, thu hồi phiên nhạy cảm. Permission public.login, public.completeMfa, self.mfa.enroll, self.session.read.
- Security: password hashing, rate limit, TOTP secret bảo vệ, recovery code hash, không log mã, cookie Secure/HttpOnly/SameSite, rotate session; thời gian server đồng bộ. F01-01 prerequisite, F01-04 session and M14 audit support. M12 future only.

## Stable acceptance criteria
| AC ID | Kết quả cần quan sát | Phạm vi |
|---|---|---|
| AC-F01-02-01 | sai password/MFA không truy cập workspace | P0 slice; phase expanded AC review |
| AC-F01-02-02 | OTP MFA đúng cấp phiên đúng subject, nhưng không cấp phép ký | P0 slice; phase expanded AC review |
| AC-F01-02-03 | user/admin chưa MFA không vào thao tác bắt buộc MFA | P0 slice; phase expanded AC review |
| AC-F01-02-04 | code dự phòng đã dùng bị từ chối. | Deferred recovery P1; not S01 |

## Command map

Mount once below /api/v1. Operation IDs name proposed owner functions. [OpenAPI](../../system/openapi.yaml) defines wire DTOs. [Behavior and errors](../../system/api-contract.md#s01-operation-behavior), [IAM protocol and audit](../../system/iam-account-delivery.md#transaction-protocol) and [schema registry](../../system/schema-registry.json) govern all rows. No DDL beyond P01a. AC and TC suffixes refer to AC-F01-02-NN and TC-F01-02-NN.

| Rule | Action → service → data | AC | TC |
|---|---|---|---|
| BR01-04/05 | S03 loginPassword → iam.users + iam.password_credentials, either iam.sessions or iam.auth_challenges | 01,03 | 01–03,07,11 |
| BR01-04 | S04 verifyLoginMfa → consume challenge + iam.mfa_credentials counter + session | 01–03 | 03,04,07,13 |
| BR01-05 | S09 beginMfaEnrollment / confirmMfaEnrollment → reauth, factor, user epoch, sessions and ops.audit_events | 01–03 | 05–07,10,11,14 |
| BR01-04 | S09 getAccountSessions → self user/session and ACTIVE TOTP snapshot | 01–03 | 01,08,12 |
| P1 only | No recovery endpoint in S01 | 04 | 09 deferred |

## Source mapping

**Target 02-02** · [Danh sách file và luồng F01-02](../../system/engineering.md#f01-02) · [Express](../../system/engineering.md#express-5-adapter) · [test](#ca-kiểm-thử). Đã có hai capability cho T01–04. T04 dùng [provider synthetic](#provider-p01c). Đường dẫn từ `apps/api/src/modules/iam/`.

| Capability | File bắt buộc | Phạm vi |
|---|---|---|
| `authentication/` | `authentication.routes.ts`, `authentication.controller.ts`, `authentication.schema.ts`, `authentication.service.ts`, `authentication.repository.ts` | loginPassword, verifyLoginMfa, beginMfaEnrollment, confirmMfaEnrollment. Dùng Argon2id đã có. Kiểm package TOTP duy trì và adapter secret synthetic trước khi tích hợp, không tự cài hoặc tự viết thuật toán |
| `sessions/` | `sessions.routes.ts`, `sessions.controller.ts`, `sessions.schema.ts`, `sessions.service.ts`, `sessions.repository.ts`, `sessions.middleware.ts` | getAccountSessions đầy đủ, live guard và command cấp/rotate session cần cho MFA. F01-04 mở rộng chính bộ này |

Service gọi public command của sessions và audit M14 cùng tx, SQL chỉ trong repository. Xem file M14 và adapter secret trong [mapping hỗ trợ](../../system/engineering.md#f01-02). Secret provider ở ngoài transaction, reconcile nếu lỗi. `app.ts` ghép route một lần. `server.ts` nối dependency. Không tạo bootstrap API, chưa làm revoke/logout HTTP hoặc recovery.

B4 khi có route thật dùng `apps/web/src/pages/auth/SignInPage.tsx` cho S03/S04 và `apps/web/src/pages/auth/AccountSecurityPage.tsx` cho S09, `components/auth/`, `hooks/auth/` và `apis/auth.api.ts`. Guard UX chỉ cho next path nội bộ an toàn, reload qua live read, không lưu credential/token toàn cục.

## Login flow
1. POST /auth/login `loginPassword` receives normalized email and password; validate length, trusted Origin and first-party application/json. Rate-limit identity and IP; unknown/no credential/unverified/disabled path uses equivalent generic denial with dummy Argon2id work and no enumeration. Real failed credential increments bounded durable failure counters before denial; never clear limits on process restart. Use measured KDF parameters (P01). Successful password clears failure window only under current locked verifier/version. Concurrent disabled/version changes invalidate login.
2. If ACTIVE and no ACTIVE TOTP, create opaque high-entropy session token; store only hash, user_id and current auth_version, PASSWORD level, idle/absolute deadline, safe metadata. Auth transaction inserts session + audit; Set-Cookie only committed success. MFA-less PASSWORD is acceptable for limited non-sensitive own account settings, not admin/signing authority. For enrolled factor, create LOGIN_MFA ISSUED challenge with nonce_hash of fresh high-entropy preauth binding, user and auth_version; no session. On same observed old preauth cookie invalidate its old challenge only, not other browser flows. Set short `__Host-ts-preauth` HttpOnly cookie and clear auth/CSRF cookies for browser; response contains only challengeId/expiresAt/status. Client routes /login/challenge; challengeId is locator, never proof.
3. POST /auth/mfa/challenges/{challengeId}/verify `verifyLoginMfa` with six-digit code and matching preauth cookie. Resolve correct user/version and active factor; lock account/challenge/factor and check TTL, attempts, current state and constant-time/code library verification. Accept only bounded clock window and a counter strictly newer than last_accepted_counter. Atomically consume counter and challenge and create one MFA session + audit. Bad/replayed/wrong browser increments eligible attempts and commits denial state; no app auth cookie and no workspace access. Atomic factor counter prevents reuse across simultaneous challenges/devices. On success clear preauth and set auth/CSRF cookies; response user summary/sessionId (locator only)/authenticationLevel/expiresAt. Redirect to minimal authenticated account shell/S09; no invented S02 workspace access, open redirect or admin controls. Login MFA never a signature authorization.

## Enrollment flow
1. From authenticated own S09 with PASSWORD session and currentPassword, POST /auth/mfa/enrollment `beginMfaEnrollment`. Guard exact Origin and signed CSRF, live account, current version/session and fresh reauthentication. Deny existing ACTIVE factor replacement; no disabling factor or recovery yet. Protected secret provider stages TOTP seed (actual provider/library and encryption/ACL proof required); store only vault_secret_ref. Pending factor belongs exact self session+expiry. One pending per user; revoke superseded pending/staged secret safely. On DB failure/expiry reconcile orphan/retire staged seed. Return factorId, one-time provisioning URI, expiresAt no-store, no GET recovery of secret; render QR locally, never send to external QR service. Browser holds URI only in memory until complete/abort; no logs or telemetry.
2. POST /auth/mfa/enrollment/{factorId}/confirm `confirmMfaEnrollment`, six-digit code, same live initiating session plus Origin/CSRF. Under account/factor/session lock ensure pending, unexpired and belongs subject; consume first TOTP counter, activate factor, rotate session/auth_version and revoke stale access per schema; new MFA cookie/CSRF only after commit. Failed duplicate or stale token cannot activate or mint second session. Existing PASSWORD sessions must not retain protected operation access after MFA elevation; changed auth_version invalidates them. Do not claim that MFA session authorizes signing.
3. For lost URI/expired pending restart enrollment after fresh reauth if no ACTIVE factor. If factor already ACTIVE and user loses it, support recovery policy is deferred (P1); do not silently bypass MFA.

## Auth cookies, data flow and errors
- `__Host-ts-session` Secure HttpOnly Strict + separate readable signed `__Host-ts-csrf` Secure Strict, Path=/, no Domain. HMAC bound to session token hash and auth_version; compare cookie/header constant-time plus signature/Origin. Use canonical API JSON + credentials; no raw token/secret in response, browser storage or diagnostics. P01 verifies actual deployment with secure cookies/TLS.
- Live scope guard on every protected request (session lookup token hash, ACTIVE user, current auth_version, idle+absolute expiry and not revoked). SessionId not bearer; no implicit membership. Fail closed on dependency unavailability. F01-04 details revoke/list. P01c tests actual browser cookie separation and parallel replay.
- Return canonical Problem details for UNAUTHENTICATED, EXPIRED, VALIDATION_ERROR, RATE_LIMITED, FORBIDDEN, CONFLICT as listed for each op. Do not leak user/factor existence. No hard-coded real test seed, no reuse of email OTP as TOTP.
- Recovery codes AC-F01-02-04 and SIGN_REVIEW proof are deferred; do not generate fake recovery code UI or mark full F01-02 verified.

### Shared session read and lock-time decisions

Only accept login results after comparing the credential hash/version, account epoch and ACTIVE factor presence again under lock. A fresh preauth cookie replaces only the observed previous binding, clearing prior browser session and CSRF cookies on the CHALLENGE branch. TOTP success must beat last_accepted_counter including the enrollment counter. Recheck time after locks. Under [IAM quotas](../../system/iam-account-delivery.md#transaction-protocol) sum attempts across all eligible LOGIN_MFA rows, including retained terminal rows. Denials commit counted failures. Failed staging cleanup must not remove a referenced factor.

Implement getAccountSessions in the same sessions owner reused by F01-04. The shell consumes currentSession, user and mfaEnrolled. Implement and validate the full OpenAPI response including real items/nextCursor from the first mount. Empty stub rows and a second bootstrap operation are forbidden.

## Giới hạn proof 02-02

Bắt đầu T01–03 trong môi trường synthetic. Tái dùng [createApp](../../../apps/api/src/app.ts) làm điểm ghép, pg client, Argon2 và fixture đã verify của [P01b](../../../apps/api/test/p01b.test.mjs). Không tái dùng nonce đăng ký làm preauth. Chỉ dùng cấu hình test tách biệt và [schema hiện hữu](../../system/database-schema.md#s01-physical-review), không thêm migration mặc định. Kiểm role, expiry thực và auth_version sau lock theo [thứ tự chuẩn](../../system/iam-account-delivery.md#transaction-protocol). Giữ audit M14 đồng transaction.

T02 chỉ cấp preauth khi factor ACTIVE. Login công khai chờ verify. `test:p01c` hiện kiểm T01–04. T04 dùng provider thật trên dữ liệu synthetic. Chỉ xét BE sau T06. Browser chờ B4.

### Provider P01c

Chọn [otplib 13.6.0](https://github.com/yeojz/otplib/releases/tag/v13.6.0) cho Node 24, pin tại [manifest API](../../../apps/api/package.json) và [lockfile](../../../package-lock.json). [Journal chuẩn bị](../../journals/2026-12-25-s01-totp-design.md#chuẩn-bị-t04) ghi lệnh cài đặt do Nên chạy. Đã kiểm bản cài, ESM, type và lockfile trong [proof T04](../../journals/2026-12-25-s01-enrollment.md#f01-02-be).

1. Trong `apps/api/src/infrastructure/secrets/totp.ts`, dùng provider để tạo seed CSPRNG 20 byte, URI và kiểm mã. Profile local TOTP SHA-1, 6 chữ số, chu kỳ 30 giây, issuer TrustSign, label synthetic. Dùng Unix epoch giây từ PostgreSQL sau khóa và [epochTolerance 30 giây](https://otplib.yeojz.dev/api/otplib/type-aliases/OTPVerifyFunctionalOptions.html). Dùng counter khớp thực tế của provider, kiểm lại lớn hơn last_accepted_counter khi ghi. Xác nhận lần đầu tiêu thụ luôn counter. Tách việc đọc tệp khỏi phép kiểm cục bộ. Lỗi adapter trả 503 và giữ nguyên quyền.
2. Chỉ fixture loopback. Harness tạo thư mục tạm riêng ngoài repo, giới hạn truy cập cho tài khoản chạy test. Harness cấp khóa ngẫu nhiên 32 byte riêng, giữ cùng khóa và thư mục khi thử khởi động lại adapter. Không cấp khóa qua URL, argv, log hay DB. Dùng [Node crypto](https://nodejs.org/docs/latest-v24.x/api/crypto.html) AES-256-GCM, IV ngẫu nhiên 12 byte mỗi lần và tag 16 byte. AAD gồm phiên bản, UUID account và UUID factor. DB chỉ lưu `vault_secret_ref` theo namespace fixture và cặp UUID. Tạo đường dẫn từ ID đã kiểm, từ chối symlink và ref lệch, ghi độc quyền, không ghi đè. Test đổi key, tráo tệp, sai tag, quyền truy cập và mất tệp. Custody production vẫn ngoài scope.
3. Sau preflight và reauth, stage bên ngoài transaction bằng factor UUID mới. Trong transaction cuối khóa lại theo [IAM](../../system/iam-account-delivery.md#transaction-protocol), kiểm lại session, epoch, credential, hạn, quota và ghi PENDING cùng audit. Chỉ trả URI một lần sau commit. Khi confirm, đọc seed ngoài transaction rồi so lại ref, factor, phiên và trạng thái dưới khóa. Bật MFA, xoay epoch, phiên, CSRF và ghi audit trong cùng commit.
4. Mỗi ref chỉ thuộc một lần stage. Harness một writer giữ danh sách stage đang chạy, không quét chúng. Sau rollback, thay pending, hết hạn hoặc kết quả commit bất định, đọc lại bằng client mới dưới khóa user rồi factor. Giữ ref nếu PENDING hoặc ACTIVE, nếu chưa xác định trạng thái hay DB lỗi. Với PENDING hết hạn phải commit REVOKED trước khi dọn. Chỉ xóa tệp đúng ref đã xác nhận mất liên kết hoặc terminal sau khi thả khóa. Khi khởi động lại fixture, kiểm tối đa 32 ref của chính namespace mỗi lượt, chờ ít nhất 15 phút từ lúc stage cho orphan sau crash. Không tái sử dụng ref, không xóa cả thư mục chứa seed.
5. Trước T05, chạy [vector RFC 6238 Appendix B](https://www.rfc-editor.org/rfc/rfc6238.html#appendix-B) theo profile vector 8 chữ số riêng và test runtime 6 chữ số, biên thời gian, replay, restart, rollback, commit bất định và các case enrollment TC05/06/10/14. T05 mới kiểm verifyLoginMfa. Gate P01c cần T06 và các chứng cứ tương ứng.

## Ordered login and MFA implementation
T01–03 đã có [journal T01–03](../../journals/2026-12-25-s01-login-proof.md#f01-02-be). Đã kiểm [proof T04](../../journals/2026-12-25-s01-enrollment.md#f01-02-be). T05–07 còn mở.

| Task | Dependency | Work & proposed files | Expected result / verification |
|---|---|---|---|
| T-F01-02-01 | F01-01 scoped BE + P01a/b evidence | Confirm actual new schema/test paths, prepare synthetic credential/session/factor fixtures and focused P01c tests. | No imported PASS or design gate. Reuse owner code, fail actual proof if incorrect. |
| T-F01-02-02 | 01 | IAM authentication password routes/controller/schema/service/repository, comparable dummy hash, current account/session version, quota, exact DTO/cookie/Origin. | PASSWORD session only for live eligible account without ACTIVE factor; generic errors, no signing privilege. AC-F01-02-01/03. |
| T-F01-02-03 | 02 | Implement/reuse minimal own session guard and live getAccountSessions projection in sessions owner, current session/user/mfaEnrolled server-authoritative; DB/HTTP positive/negative. | Stale/version/expiry fail, no partial DTO. Scoped support for F01-04, not full session feature. AC-F01-02-01/03. |
| T-F01-02-04 | 02,03 | Begin/confirm MFA enrollment owner; currentPassword+CSRF, protected synthetic secret cleanup, session binding, counter consumption, atomic auth_version rotation/revocation/audit. | TOTP enrollment actual; expiry/replacement/replay/wrong session denied, only new session valid. AC-F01-02-02/03. |
| T-F01-02-05 | 04 | Complete verification of the preauth branch from T02, preauth nonce/cookie binding, account/factor/challenge locks, durable quotas and single-use counter. | Correct password with ACTIVE factor yields preauth only, correct fresh TOTP issues MFA session, wrong browser/time/replay denied. AC-F01-02-01/02/03. |
| T-F01-02-06 | 03–05 | Scoped P01c BE tests actual PostgreSQL/API, synthetic TOTP, negative/race/rollback; real browser-only evidence targeted later. No FE/Chrome/screenshots in B2. | AC-F01-02-01/02/03 backend assertions supported; AC-F01-02-04 deferred. Record exact evidence. |
| T-F01-02-07 | 06 for BE | Wire active S03/S04/S09 regions to mounted API, run, then test and review. Record evidence. | Manual UI acceptance remains separate from F01-04 BE. |

## Definition of Done

Backend requires all current AC subclaims mapped to passing synthetic unit, actual Express, PostgreSQL, applicable Mailpit/provider, race, rollback and regression observations with [journal evidence](../../system/implementation-status.md#completion-evidence). No completion by static review. Defer browser-only claims to real B4. Full user-facing completion requires approved Stitch region, real API integration, manual security and UI acceptance and synchronized documentation. Record any later-slice AC separately.

## Giao diện

<!-- BEGIN SCREEN CONTEXT -->
| Màn hình | Route | Operation thuộc vùng | Thiết kế |
| --- | --- | --- | --- |
| [Screen S03 · Đăng nhập](../../screens/S03_dang-nhap/spec.md) | /login | loginPassword | NOT_DESIGNED |
| [Screen S04 · MFA challenge](../../screens/S04_mfa-challenge/spec.md) | /login/challenge | verifyLoginMfa | NOT_DESIGNED |
| [Screen S09 · Tài khoản & bảo mật](../../screens/S09_tai-khoan-bao-mat/spec.md) | /settings/security | beginMfaEnrollment, confirmMfaEnrollment, getAccountSessions | NOT_DESIGNED |
| [Screen S24 · Confirm intent & authorization](../../screens/S24_confirm-intent-authorization/spec.md) | /sign/:assignmentId/confirm | Chưa mở | NOT_DESIGNED |
<!-- END SCREEN CONTEXT -->

### Ghép giao diện với API
S03 submits email/password and routes by actual DTO; MFA pending → S04 (challengeId locator, cookie stays HttpOnly), success → minimal authenticated S09 shell; clear secret inputs, no mock authentication. S04 receives six digits with correct browser cookie, lost/expired context returns login; no recovery links that imply working recovery. S09 enrollment reauth/current password, locally rendered one-time QR/URI and code, states pending/expired/error/success; never external QR service or secret storage. Signing-specific S24 disabled until S06. [Auth Stitch batch](../../system/stitch-workflow.md), design artifacts not supplied.

## Ca kiểm thử

Status: P01c fixture, [T01–03](../../journals/2026-12-25-s01-login-proof.md#f01-02-be) và [proof T04](../../journals/2026-12-25-s01-enrollment.md#f01-02-be).

### F01-02 — Test plan and AC evidence
T01–04 dùng PostgreSQL và HTTP thật. Enrollment dùng otplib 13.6.0 và seed synthetic. Chỉ ghi nhận các assertion đã chạy trong journal.

| Case ID / level | Stimulus and expected result | Mapping | Result |
|---|---|---|---|
| TC-F01-02-01 integration/E2E | Verified ACTIVE no TOTP login correct password; 200 PASSWORD and auth/CSRF cookies, live own shell/S09 and own sessions read allowed, no signing/admin authority; password/secret never returned. | AC-F01-02-01, AC-F01-02-03; P01c | PASS HTTP/PG PASSWORD, browser NOT_RUN |
| TC-F01-02-02 integration | Wrong password, unknown email, PENDING without password, DISABLED, too many attempts, invalid format; generic denial, durable attempt limits before errors, dummy hash, no session. | AC-F01-02-01; P01c | PASS fixture T02 |
| TC-F01-02-03 browser/API | Enrolled account correct password → challenge DTO only + __Host-ts-preauth; no auth/CSRF, copied challengeId in wrong browser denied; missing/invalid Origin or content type fails; correct code/nonce yields MFA, clears preauth and sets rotated signed CSRF/session. | AC-F01-02-01, AC-F01-02-02; G-IAM-05 | PASS issue và rotation preauth, verify và browser NOT_RUN |
| TC-F01-02-04 concurrency | Concurrent verify same challenge/TOTP counter across devices: one success; stale/replayed code, expired TTL and old auth_version deny; DB rollback can't consume counter and mint invalid session independently. | AC-F01-02-01, AC-F01-02-02; P01c/G-IAM-05 | NOT_RUN |
| TC-F01-02-05 integration/E2E | S09 enrollment with current password and live session+CSRF; seed stored only protected ref, URI returned once no-store; locally read QR, correct code confirms, activates factor & consumes first counter, rotates version/session. | AC-F01-02-02, AC-F01-02-03; G-IAM-06 | PASS enrollment HTTP/PG, QR/browser NOT_RUN |
| TC-F01-02-06 negative/fault | Wrong password/CSRF, foreign factorId, different initiating session, expiry, repeat confirm, active replacement, provider staging failure/DB failure → deny, clean unusable staged seed and no extra factor/session. | AC-F01-02-01, AC-F01-02-03; G-IAM-06 | PASS fixture T04 |
| TC-F01-02-07 authorization | PASSWORD only may own non-sensitive account shell and enrollment; attempts at admin/signing routes fail closed (routes unmounted if future); MFA is login assurance only, not exact signing proof. Old password-only sessions after factor activation/version change denied. | AC-F01-02-02, AC-F01-02-03; G-IAM-08 | PASS guard PASSWORD và rotation khi enrollment, kiểm quyền đầy đủ NOT_RUN |
| TC-F01-02-08 visual/E2E | Login form with actual API statuses; MFA challenge path missing context returns safe login; accessible paste/keyboard/focus/error/loading; S09 shell hard reload uses live own sessions read, not JS state; approved reference responsive checks. | UIAC-S03-01, UIAC-S03-02, UIAC-S03-03, UIAC-S04-01, UIAC-S04-02, UIAC-S04-03, UIAC-S09-01, UIAC-S09-03 scoped, AC-F01-02-01, AC-F01-02-02 | NOT_RUN |
| TC-F01-02-09 deferred | Used recovery code rejected (only once P1 recovery implemented); S01 does not expose recovery mechanism. | AC-F01-02-04 P1 | DEFERRED_NOT_RUN |

Đã chạy `apps/api/test/authentication.test.mjs` (unit), `apps/api/test/totp.test.mjs` (provider) và `apps/api/test/p01c.test.mjs` (HTTP, PostgreSQL, enrollment). [Mapping](../../system/engineering.md#kiểm-thử). Split HTTP assertions from B4 manual observations. No external QR service or real seed in screenshots; redact cookie values. Record actual command/version, fixture ID and result; static/mock-only does not pass P01c.

- TC-F01-02-10 (PASS fixture T04): five parallel eligible bad enrollment codes exhaust pending factor, subsequent correct code rejected; restart and other browser cannot bypass per-account 3 starts/15 min, mismatched session/factor cannot mutate counter; no seed in logs. AC-F01-02-01/02/03; P01c.
- TC-F01-02-11 (PASS race đổi factor/epoch/version và quota issue, stale reauth sau stage PASS, verify NOT_RUN): simultaneous valid password KDF and MFA enrollment/disable/all-revoke; stale snapshot cannot issue PASSWORD session or challenge, multi-challenge account budget cannot bypass per-challenge cap. AC-F01-02-01/02; P01c.
- TC-F01-02-12 → AC-F01-02-03 · PASS snapshot, cursor, 401 và 503 giả lập. Browser và MFA verify NOT_RUN. hard reload after enrollment/current session pagination gets live self/currentSession/mfaEnrolled=true; user 401 clears cache, dependency 503 denies protected content without false signout; malformed MFA 422 and quota 429 use no-store Problem. UIAC-S09-01; P01c.

### Boundary fixtures · P01c · T01–04

- TC-F01-02-13 → AC-F01-02-01, AC-F01-02-02. PASS quota issue với terminal rows synthetic. Verify NOT_RUN. Issue a challenge at minute 0, count a failure at 4.9, restart, check cumulative quota at 15.1. The failure still counts. Queue a valid request behind an account lock beyond TTL. Bound expiry 410, wrong jar 401, malformed input 422. Race two different challenges for the same factor counter. Only one session and one audit success.
- TC-F01-02-14 → AC-F01-02-01, AC-F01-02-03. PASS login block 401 và admission 429. PASS reauth, CSRF, staging, rollback và mất phản hồi COMMIT trong T04. Login failures and incorrect currentPassword share one durable budget. Incorrect reauth is 403, wrong public password 401. Never expose a credential-specific 429 on login. Reject CSRF from another session. Fail staging and simulate ambiguous DB commit. Cleanup must retain a referenced live factor. No provisioning URI from subsequent reads.
