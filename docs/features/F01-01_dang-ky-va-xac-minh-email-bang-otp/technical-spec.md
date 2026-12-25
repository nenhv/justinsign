# F01-01 — Đăng ký và xác minh email bằng OTP

<!-- BEGIN FEATURE CONTEXT -->
Rank 1 · M01 Authentication · P0 · Slice S01 · [READY_FOR_IMPLEMENTATION](../../system/implementation-status.md#design-readiness)

- Phụ thuộc — · [gate](../../system/vertical-slices.md) P01a, P01b · [support](../../system/dependency-graph.md) account_email_delivery, account_audit_append, personal_workspace_activation
- [BR](../../system/business-rules.md) BR-01, BR-02, BR-11, BR01-01, BR01-02, BR01-03 · [Security](../../system/security-invariants.md) SEC-01, SEC-02, SEC-10, SEC-13, SEC-11 · [quyền](../../system/permissions.md) · [WF-01](../../flows/WF-01_dang-ky-verify-email-m01.md)
- [B2](../../../plans/2026-12-24-s01-registration/phase-02-registration.md) 02-01 · [giao thức và khóa](../../system/iam-account-delivery.md) · [mapping](../../system/engineering.md#f01-01)
- Slice S01 · [iam.users](../../system/database-schema.md#iamusers), [iam.password_credentials](../../system/database-schema.md#iampassword_credentials), [iam.auth_challenges](../../system/database-schema.md#iamauth_challenges), [iam.workspaces](../../system/database-schema.md#iamworkspaces), [iam.memberships](../../system/database-schema.md#iammemberships), [ops.delivery_intents](../../system/database-schema.md#opsdelivery_intents), [ops.delivery_attempts](../../system/database-schema.md#opsdelivery_attempts), [ops.audit_events](../../system/database-schema.md#opsaudit_events) · [HTTP](../../system/api-contract.md#s01-operation-behavior) registerAccount, resendEmailVerification, verifyEmailProof
<!-- END FEATURE CONTEXT -->

## Quyết định nghiệp vụ

- Chủ thể và quyền: Khách dùng đúng browser đang giữ nonce. Tên trước xác minh chưa đáng tin.
- Lệnh và dữ liệu: M01 · registerAccount, resendEmailVerification và verifyEmailProof trên User, EMAIL_VERIFY và credential. M18 giữ intent và attempt riêng.
- Chuyển trạng thái: Pending không có credential. Resend hợp lệ thay proof. Consume đúng một lần sau KDF, đồng thời ACTIVE, credential mới, PERSONAL/OWNER qua M03 và audit M14.
- Từ chối: Sai binding không tính attempt vào proof của nạn nhân. Không cấp phiên hay cert. UNKNOWN không phát lại.
- Cần chốt: Đối chiếu audit tại fence và settle, kiểm Secure cookie trong browser B4. Không mở lại implementation đã PASS.

M01 · Slice S01 · P0 · ACTIVE candidate · [BE theo journal](../../journals/2026-12-25-s01-registration.md) · browser/UI NOT_RUN. P01a → 02-01 P01b. M03 personal owner, M18 delivery and M14 audit are support commands. No other feature prerequisite.

## Kịch bản nghiệp vụ

M01 · Slice S01 · P0 · ACTIVE candidate · [Bằng chứng theo phạm vi](../../journals/2026-12-25-s01-registration.md)

**Mục tiêu.** Khi khách gửi email và tên, tạo cơ hội chứng minh quyền kiểm soát hộp thư. Tên ban đầu chưa đáng tin. Không giữ mật khẩu của người tạo yêu cầu.

**Actor và điều kiện.** GUEST, đăng ký mở, chưa xác thực.

**Kết quả.** Chủ hộp thư nhập OTP cùng cookie hiện hành và tự chọn lại tên, mật khẩu. Chỉ một lần chuyển sang ACTIVE kèm PERSONAL/OWNER. Không session, cert hoặc quyền ký.

**Nhánh khác.** Trùng email trả phản hồi chung. Mất cookie hoặc bị người khác đăng ký trước thì chủ hộp thư chủ động gửi lại sau cooldown trong trình duyệt của mình. Không đổi địa chỉ trong bước xác minh. Lỗi gửi giữ pending.

**Phụ thuộc.** P01a trước code nghiệp vụ, P01b để xác nhận BE. M03, M14, M18 chỉ hỗ trợ trong transaction này.

- Giá trị: thiết lập tài khoản định danh nghiệp vụ và quyền kiểm soát hộp thư. Actor: GUEST. Tiền điều kiện: email hợp lệ, đăng ký mở. Screen S01 đăng ký → Screen S02 nhập mã, tên và mật khẩu, hiển thị kết quả.
- Main flow: nhập tên/email (tên pending chưa đáng tin), không nhập mật khẩu; hệ thống chuẩn hóa và tạo PENDING_EMAIL + OTP challenge gắn cookie trình duyệt, không tạo password credential/workspace; user nhận mã và nhập OTP + tên/mật khẩu do chính họ chọn trong trình duyệt đã nhận challenge; kiểm tra cookie, code, TTL, mục đích/subject và auth_version; cùng transaction tiêu thụ challenge, lưu hash mật khẩu mới, kích hoạt account, ghi email_verified_at và tạo đúng một PERSONAL workspace + OWNER F03-01. Lỗi rollback toàn bộ; thành công trạng thái xác minh hoàn tất, next LOGIN khi route có thật, không cấp phiên.
- Alternative: trong cooldown trả 429 đồng nhất, không thay challenge. Gửi lại hợp lệ sau cooldown vô hiệu challenge cũ cùng mục đích; đổi email quay lại đăng ký, không sửa email của pending account tại bước verify; mất cookie/đổi trình duyệt dùng resend có cooldown để tạo OTP và cookie mới; phản hồi chung cho email đã tồn tại. Chỉ dẫn tới đăng nhập khi route thực sự có, recovery thuộc P1.
- Exception: OTP sai/hết hạn/quá số lần; resend rate-limited; email gửi lỗi, vẫn giữ PENDING_EMAIL và cho retry; yêu cầu đồng thời không tạo hai user. Không cấp quyền ký khi tài khoản chờ.
- Post: ACTIVE + workspace cá nhân + OWNER cùng transaction, hoặc vẫn pending khi rollback; không phát sinh chứng thư tự động chỉ vì verify email.
- Rules: BR01-01 email chuẩn hóa duy nhất; BR01-02 OTP một lần, thời hạn/attempt/cooldown cấu hình có giới hạn; BR01-03 xác minh email ≠ identity proof ≠ signature authorization. Permission: public.register, public.verifyEmail.
- Security: không log OTP, password hoặc reset token; hash mật khẩu KDF phù hợp, chống enumeration, giới hạn theo IP và định danh, HTTPS, CSRF nếu cookie. Dependencies M18 gửi email, F03-01 workspace, M14 audit.

## Stable acceptance criteria

Cột Result là ma trận ban đầu. Tra [journal F01-01](../../journals/2026-12-25-s01-registration.md) để xem kết quả từng phần BE và giới hạn browser.

| AC ID | Kết quả cần quan sát | Phạm vi |
|---|---|---|
| AC-F01-01-01 | Với email mới, OTP hợp lệ chuyển PENDING_EMAIL→ACTIVE đúng một lần | P0 slice; phase expanded AC review |
| AC-F01-01-02 | OTP sai/hết hạn/đã tiêu thụ không kích hoạt, resend vô hiệu mã cũ | P0 slice; phase expanded AC review |
| AC-F01-01-03 | Sau verify, không có chứng thư nếu chưa hoàn tất luồng M11 | P0 slice; phase expanded AC review |
| AC-F01-01-04 | hai request đồng thời không tạo user trùng hoặc workspace trùng. | P0 slice; phase expanded AC review |

## Command map

Mount once below /api/v1. Operation IDs identify the owner commands. [OpenAPI](../../system/openapi.yaml) defines wire DTOs. [Behavior and errors](../../system/api-contract.md#s01-operation-behavior), [IAM protocol and audit](../../system/iam-account-delivery.md#transaction-protocol) and [schema registry](../../system/schema-registry.json) govern all rows. Migration 001 covers the tables. 002_registration_grants.sql supplies scoped app privileges. AC and TC suffixes refer to AC-F01-01-NN and TC-F01-01-NN.

| Rule | Action → service → data | AC | TC |
|---|---|---|---|
| BR01-01 | S01 registerAccount → unique iam.users, iam.auth_challenges, ops.delivery_intents, ops.audit_events | 01,04 | 01,04–08,10 |
| BR01-02 | S02 resendEmailVerification → rotate EMAIL_VERIFY + cancel queued predecessor. M18 writes ops.delivery_attempts. | 02,04 | 02,03,05,07,08,11 |
| BR01-02/03 | S02 verifyEmailProof → iam.users, iam.password_credentials, iam.workspaces, iam.memberships and audit with single consume | 01–04 | 01–06,09,12 |

## Source mapping

- **IAM** · `apps/api/src/modules/iam/registration/` có `registration.routes.ts`, `registration.controller.ts`, `registration.schema.ts`, `registration.service.ts` và `registration.repository.ts`. `createRegistrationService` sở hữu admission, KDF và transaction. `registration.types.ts` chia sẻ input. `dispatch-proof.ts` cung cấp public query cho worker qua server.
- **Owner** · `workspace/membership/membership.service.ts`, `audit/account/account.service.ts` và `notifications/email-verification/email-verification.service.ts` dùng chung transaction của IAM khi ghi. `registration-mail-worker.ts` trong cùng capability M18 chạy sau commit. [Mapping](../../system/engineering.md#mapping-refactor) · [journal sau refactor](../../journals/2026-12-25-s01-registration-refactor.md#f01-01-be).
- **B4** · `apps/web/src/pages/auth/RegistrationPage.tsx` dùng chung cho S01/S02, `components/auth/`, `hooks/auth/useRegistration.ts` và `apis/auth.api.ts`. Password chỉ nhập ở S02 sau khi có thiết kế được duyệt.

## Request / state flow
1. POST /auth/register `registerAccount`: only email/displayName; trim/normalize email per canonical policy, validate limits, rate-limit IP and keyed account identity. For new email transaction inserts PENDING_EMAIL user (pending displayName explicitly untrusted), 8-digit challenge (verifier HMAC and derivation/verifier versions; nonce_hash for browser), ACCOUNT typed QUEUED intent (transactional outbox itself) and safe audit. Unique normalized email handles simultaneous registrations; rollback means no mail. **No password credential, membership, workspace, session or cert.** Generic 202 ACCEPTED/VERIFY_EMAIL for new or duplicate; existing account never updated or reissued silently. New high-entropy `__Host-ts-register` cookie represents issued browser challenge, generic decoy same-shaped cookie for duplicate ACK; no challenge ID/OTP in body. Emit cookies only after outcome committed.
2. Worker claims after commit; typed intent contains exact account/challenge references and canonical scope/target/logical keys, never raw OTP. Re-resolve current state+TTL just before send, derive code from pinned protected key only in process memory; synthetic Mailpit or sandbox only for tests. See [F18-01 support](../F18-01_email-su-kien-ky-hoan-tat/technical-spec.md). Do not report delivered merely from 202.
3. Browser Screen S02 (slice S01) is **not verified** yet. User receives email, enters 8 digits and fresh chosen displayName/password/confirm locally; name/email may be prefilled only from transient own form; final confirm is UI-only. Browser can stage the code form then credential form without server proof state. POST /auth/verification/complete `verifyEmailProof` sends email, code, chosen password and displayName plus registration cookie. No separate proof token, no new route. If cookie lost/changed device or tab registration context replaced, return to verification resend from intended browser. Don't persist email code/password/cookie in localStorage, query, diagnostics or logs. Mask displayed email only; not authorization.
4. POST /auth/verification/resend `resendEmailVerification`: explicit generic 202; per-IP and normalized account cooldown/attempt quotas before mutation, including unknown accounts (do not disclose existence via rate outcomes). Known pending only: under user lock revoke old EMAIL_VERIFY and cancel eligible not-sent intent, mint new challenge/HMAC and registration nonce cookie hash in same tx as new scoped typed intent and audit. Unknown/ACTIVE/DISABLED get same-shaped decoy cookie and no mail or state effect. Stale in-flight mail may arrive but cannot verify. Same browser required for issued OTP; user with preseeded pending email may deliberately resend in own browser, after cooldown. No implicit resend in repeated register.
5. Verify Email transaction: strict DTO limits, rate and exact first-party Origin. Read pending account and challenge with locks in consistent order user then challenge. Require current normalized target, purpose EMAIL_VERIFY, ISSUED, unexpired, matching auth_version, attempt quota and constant-time verifier HMAC and cookie nonce/hash comparison. Reject no/wrong browser cookie without disclosure of account. Count eligible incorrect OTP attempts atomically and commit before generic denial; do not roll back by throwing HTTP exception. Password policy 15–128 as API (confirm only UI). Compute Argon2id verifier from **this** proof request, never reuse pending hash; avoid unbounded KDF work on invalid proof, recheck locks/version after any computation outside txn.
6. Same successful DB transaction consumes challenge by CAS, inserts unique `iam.password_credentials` row with fresh verifier, final chosen display_name, email_verified_at and ACTIVE, exactly one PERSONAL and OWNER via bounded bootstrap, and safe account_verified audit fact. If any insert/constraint/audit fails, roll back all (incl consume and credential). Unique user/password/workspace/membership and locks ensure only one successful activation under retries/races. No auth session, cert, signing proof or queue subscriber from verification. Fresh repo has no previous pending credential rows; never persist them. If unexpected preseeded old data appears, block and confirm target repo/DB; do not repair or delete the old project.
7. On committed success clear registration cookie with same attributes; 200 VERIFIED/LOGIN → S03 only if actual route exists. Before F01-02, keep confirmed success state on Screen S02, next Login indicated (no dead CTA/redirect and no mock auth). If HTTP lost, repeated verify never creates a second account/session; generic failure with sign-in or resend guidance, do not auto-login on ambiguous result. Mail failures keep PENDING_EMAIL; only explicit retry/resend rules apply.

## Security and transaction boundary
- `__Host-ts-register`: random high entropy, Secure, HttpOnly, SameSite=Strict, Path=/, no Domain, short TTL ≤ email challenge TTL. Only hash in existing `iam.auth_challenges.nonce_hash` and no browser-readable token. EMAIL_VERIFY and LOGIN_MFA purposes/cookies are separate; nonce alone or code alone is insufficient. Duplicate generic ACK cookie shape/timing must not reveal account state.
- Pre-hijacking regression: attacker pre-registers victim email/name; pending account no attacker credential. Victim uses own browser and explicit resend, receives rotated OTP and submits own final name/password; only that credential becomes usable. Attacker cannot activate via old nonce/code nor override ACTIVE account. Existing password before proof is an unsafe state, not legitimate evidence.
- Auth service lock order and transaction owner above; F03/F14/F18 cannot start a second transaction for activation. Cross-row invariants (ACTIVE→credential, one PERSONAL/OWNER) verified through service+constraints. Account-global event `iam.email_verification_requested.v1` ONLY; `iam.account_verified.v1` audit-local. Known account ≠ authenticated actor. Redact password/OTP/hashes/cookies, return generic errors; honor 422/403/410/409/429 mapping only per canonical API; no detailed oracle for unknown/wrong browser. No browser authority from delivery event or client ID.
- Open checks before real use: pinned DB/KDF/secret-provider version, HMAC PRF and rate limits, secure cookie and Origin exact dev HTTPS, worker ambiguity. Xem [chênh lệch audit worker](../../system/implementation-status.md#chênh-lệch-khi-rà-soát-source-s01) và giới hạn của journal. No future recovery/federation/factor management, identity proof or workspace administration.

### Input and proof checkpoints

Accept exact JSON keys only, 8 KiB cap. Trim displayName, require 1–120 characters and reject whitespace-only input at register and completion. Use [Normalization and proof bytes](../../system/iam-account-delivery.md#normalization-and-proof-bytes) for ASCII email (local exact, domain lowercase), 8-digit OTP derivation and HMAC verifier. Treat code as an ASCII string including leading zeros. Never trim the password or accept confirmPassword. Credential, final displayName and proof are one command.

The owner checks quota before existence. A permitted resend may start in a different browser without the old nonce. The new cookie must accompany completion. TTL 10 min, five eligible incorrect codes revoke. No KDF on invalid binding or code. Release preflight locks for bounded Argon2id, then acquire user and original challenge locks again and repeat the entire proof before writes. Emit the verification audit fact once. New account, resend and activation failures roll back their own transactions. Worker crash after fencing leaves a lease to reconcile, never a second unguarded send. See [transaction protocol](../../system/iam-account-delivery.md#transaction-protocol). No terms receipt, onboarding, organization, recovery or login route in this command.

## Ordered registration implementation

Các task mô tả phạm vi, không phải bảng tiến độ. Đọc [roadmap](../../development-roadmap.md) và journal trước khi chạy regression. Không lặp bootstrap hoặc làm lại phần đã có bằng chứng.

| Task ID | Dependency | Objective / files to create or modify | Expected result & evidence |
|---|---|---|---|
| T-F01-01-01 | B0/B1 | Confirm existing P01a schema proof and migration revision; no old checkout/migration or UI dependency. | Real synthetic PostgreSQL migration and constraint/privilege checks per [P01a](../../journals/2026-12-25-s01-foundation.md). |
| T-F01-01-02 | 01 | Implement registration/resend once (routes, controller, schema, service, repository, typed intent/audit in same tx). Canonical ACK/cookie, quotas, immutable binding. | P01b positive and negative API/DB, one intent per challenge, no credential/workspace before proof. |
| T-F01-01-03 | 02 | Implement worker typed intent/attempt fencing, fresh user/challenge preflight, exact OTP derived from protected runtime key, Mailpit synthetic. | P01b correct code, old proof invalid, lease UNKNOWN, known no-send retry only current intent. |
| T-F01-01-04 | 03 | Implement complete transaction with nonce + OTP, fresh password KDF and final displayName, atomic consume/password/owner/audit; no session/cert. | DB integration test release/rollback, concurrent verify/resend, attacker-preseed victim regression. AC-F01-01-01, AC-F01-01-02, AC-F01-01-03, AC-F01-01-04. |
| T-F01-01-05 | 04 | B2 registration integration/negative proof with actual PG/API/Mailpit and affected regressions; no FE or browser automation. | AC-F01-01-01..04 backend observations + P01a/b evidence, browser-only portions NOT_RUN until real targeted check. Record BE scope. |
| T-F01-01-06 | 05 + screen-ready group | Wire S01/S02 with DESIGN tokens, reusable React components and typed API. Run the flow, then test, build and give Nên the manual checklist. | UIAC-S01-01..03, UIAC-S02-01..03. Observe cookie and OTP behavior in a real browser. No auto screenshot. |
| T-F01-01-07 | 05 for backend, 06 for UI | Update current status/evidence after each stage. Proceed F01-02 BE with scoped backend prerequisites; UI approval not BE gate. | No full F03/F14/F18 claim; no full feature DONE until actual manual applicable AC. |

## Đối chiếu implementation

Trước khi sửa đọc [kiểm tra query và chênh lệch audit worker](../../system/implementation-status.md#chênh-lệch-khi-rà-soát-source-s01), [mapping thực tế](../../system/engineering.md#mapping-refactor) và [migration](../../system/database-schema.md#s01-physical-review). Journal chỉ chứng minh các case đã quan sát. Không chạy lại issuance hoặc viết lại owner đã đạt chỉ để đổi tên. Nếu thay router, quyền DB hoặc fence thì kiểm hồi quy đúng phần chịu ảnh hưởng.

## Definition of Done

Backend requires all current AC subclaims mapped to passing synthetic unit, actual Express, PostgreSQL, applicable Mailpit/provider, race, rollback and regression observations with [journal evidence](../../system/implementation-status.md#completion-evidence). No completion by static review. Defer browser-only claims to real B4. Full user-facing completion requires approved Stitch region, real API integration, manual security and UI acceptance and synchronized documentation. Record any later-slice AC separately.

## Giao diện

<!-- BEGIN SCREEN CONTEXT -->
| Màn hình | Route | Operation thuộc vùng | Thiết kế |
| --- | --- | --- | --- |
| [Screen S01 · Đăng ký](../../screens/S01_dang-ky/spec.md) | /register | registerAccount | DESIGN_DRAFT |
| [Screen S02 · Xác minh email](../../screens/S02_xac-minh-email/spec.md) | /register/verify | verifyEmailProof, resendEmailVerification | DESIGN_DRAFT |
| [Screen S03 · Đăng nhập](../../screens/S03_dang-nhap/spec.md) | /login | Chưa mở | NOT_DESIGNED |
<!-- END SCREEN CONTEXT -->

### UI handoff

Khách → CTA “Tạo tài khoản” ở S00 → S01 `/register` → S02 `/register/verify`. Một **Auth Page** với **Step Indicator** dạng 1/3, 2/3, 3/3. Màn rộng có illustration bên phải, mobile chỉ giữ form. Không dùng Modal Dialog. Chưa có nghiệp vụ cho Checkbox nhận tin, Select công ty, số điện thoại, SMS hoặc SSO.

| Bước và label | Control và data binding | Ràng buộc và hành vi |
|---|---|---|
| 1 · Tên hiển thị | Text Field → `displayName`, string, autocomplete name | Bắt buộc, trống ban đầu. Trim, 1–120 ký tự. Tên tạm không được dùng làm tên cuối. |
| 1 · Email | Email Input → `email`, string, autocomplete email | Bắt buộc, trống ban đầu. Địa chỉ ASCII tối đa 254 ký tự, local part tối đa 64, giữ hoa thường. Gửi mã xác minh → registerAccount. |
| 2 · Địa chỉ nhận | Masked Text, chỉ đọc từ bộ nhớ | Đổi email → S01 trống. Khi reload mất context, hiện Email Input và “Gửi lại mã” → resendEmailVerification. |
| 2 · Mã xác minh | OTP Input → `code`, string, numeric keyboard, one-time-code | Một ô bắt buộc, cho dán, 8 chữ số ASCII, giữ số 0 đầu. Tiếp tục chỉ chuyển UI. Gửi lại xóa mã cũ, không có countdown tự đặt. |
| 3 · Tên hiển thị | Text Field → `displayName`, string | Nhập mới, cùng quy tắc bước 1. Không prefill từ tên pending. |
| 3 · Mật khẩu mới | Password Input → `password`, string, autocomplete new-password | Bắt buộc, trống, 15–128 ký tự, không trim. Icon Button hiện/ẩn. |
| 3 · Nhập lại mật khẩu | Password Input → `confirm`, UI-only | Bắt buộc, trống, so khớp tuyệt đối. Inline error tại ô này. Không gửi confirm. |

CTA cuối → verifyEmailProof. Pending khóa thao tác. 422 khi hoàn tất hoặc 410 đưa về nhập mã, 429 tạm khóa và hướng dẫn đợi. Không tự phát lại khi mất kết quả. Chỉ hiển thị Success State khi 200 VERIFIED/LOGIN. S03 chưa mở. [Ma trận thao tác và lỗi](../../system/stitch-workflow.md#ví-dụ-f01-01-cho-người-tích-hợp).

### Ghép giao diện với API
- Screen S01 browser requests email/displayName only. Screen S02 holds code plus fresh displayName/password/confirm; submit complete in one proof-bound request, not a fake verified state. Password confirmation stays local. Cookie is HttpOnly; refresh/lost browser binding prompts rate-limited resend, no client token storage. Success indicates next S03 LOGIN, not dashboard. If login route not yet implemented, display confirmed completion on Screen S02 without a dead CTA; navigate/enable CTA when real route exists. No full onboarding/workspace UI yet.
- Xuất [brief S01 và S02](../../system/stitch-workflow.md#regional-handoff) bằng `python scripts/feature-context.py F01-01 --stitch`. Kiểm bàn phím, paste, focus lỗi, mobile và phản hồi thật sau tích hợp.

## Ca kiểm thử

Test plan. Xem [baseline](../../journals/2026-12-25-s01-registration.md) và [hồi quy theo AC](../../journals/2026-12-25-s01-registration-refactor.md#f01-01-be) riêng với nghiệm thu B4. [AC](#stable-acceptance-criteria), [kịch bản](#kịch-bản-nghiệp-vụ) and [security invariants](../../system/security-invariants.md).

### Current negative cases (see test-cases)
- Attacker creates pending user for victim email: no credential; victim explicitly resends from own browser, old nonce/code revoked, final name/password supplied by victim; attacker password cannot authenticate. Never migrate old unsafe pending hash into active account.
- Missing registration cookie, stolen OTP from other browser, copied stale cookie or different purpose: no consume/credential/workspace; user can resend after cooldown in own browser. Wrong attempt counter changes only where eligible, unknown-account outcomes indistinguishable.
- Crash while inserting password/owner/audit: full transaction rollback including challenge consume. Race verify vs resend/disable: user lock + version check, at most one valid outcome. Lost response: retry denies without extra account/session; offer safe sign-in or resend.
- Worker SMTP timeout unknown: no blind retry; clear invalid OTP on explicit resend; stale in-flight delivery cannot authorize.

### F01-01 — Test plan and AC evidence
Các nhãn NOT_RUN của ma trận gốc không đại diện cho trạng thái backend hiện tại. Không suy rộng kết quả từng assertion sang toàn TC. Use real migrated PostgreSQL, actual worker + Mailpit or sandbox SMTP, first-party browser HTTPS, synthetic fixture and approved UI reference. Record tool/package versions, actual command, fixture ID/digest, observed result, redacted logs; tests below are proposed, not test files created.

| Case ID / level | Stimulus and exact assertion | Mapping | Result |
|---|---|---|---|
| TC-F01-01-01 integration + E2E | New synthetic email on /register; 202, registration cookie HttpOnly, pending account and scoped intent, zero password/workspace/membership/session; real email arrives in local Mailpit. In same browser enter OTP+fresh password/name to complete, expect VERIFIED/LOGIN, exactly 1 password verifier, ACTIVE/email_verified_at, PERSONAL/OWNER, consumed challenge, no auth cookie. | AC-F01-01-01, AC-F01-01-03, UIAC-S01-01, UIAC-S02-01, P01b/G-IAM-02 | NOT_RUN |
| TC-F01-01-02 integration | Wrong eight digits, invalid format, expired and replay after consume; no activation/credential/owner; correct eligible mismatch increases durable attempt count; threshold enforced; errors generic and bounded rate result. | AC-F01-01-02, P01b/G-IAM-03 | NOT_RUN |
| TC-F01-01-03 integration | Explicit resend rotates challenge/browser cookie; old code+cookie and code from wrong purpose denied even if mail arrives late; lost or replaced cookie requires resend. Tabs sharing a cookie jar are not isolated identities. OTP is only in the intended mail and proof request, nonce only in cookie transport. Neither appears in response DTOs, app logs or DB raw. | AC-F01-01-02, P01b/G-IAM-02/03 | NOT_RUN |
| TC-F01-01-04 security/DB | Browser A attacker pre-registers victim synthetic email/name, cannot provide pre-proof password (422 if extra field), no password row. Browser V explicitly resends after rate window, receives current OTP; submits V-chosen password/name, account ACTIVE with V's verifier only; old A nonce/code, attacker chosen password, duplicate register/resend on ACTIVE cannot modify account. Stolen code in A without V cookie fails. | AC-F01-01-01, AC-F01-01-02, AC-F01-01-04, P01b pre-hijack regression | NOT_RUN |
| TC-F01-01-05 integration/race | Two concurrent register normalized same email; exactly one pending user/active challenge; concurrent valid verify, or verify vs resend/disable, serialized by account/challenge lock, at most one activation; exactly one credential, PERSONAL OWNER, verified audit. | AC-F01-01-04, P01a/b | NOT_RUN |
| TC-F01-01-06 fault injection | Fail transaction after challenge consume and before workspace/member/audit commit; all including credential rollback, still pending and challenge usable if eligible; issue transaction failure produces no ghost email. | AC-F01-01-01, AC-F01-01-04, P01b/G-IAM-02 | NOT_RUN |
| TC-F01-01-07 worker integration | Wrong scoped FK reject; ACCOUNT typed intent with workspace NULL actual DB; worker claims after commit. Known no-send retry same challenge; unknown timeout quarantines, no blind duplicate. Resend cancels safe queued intent; late old mail cannot activate. | AC-F01-01-02, AC-F01-01-04, G-IAM-01/04, P01a/b | NOT_RUN |
| TC-F01-01-08 security/API | Cross-origin/absent Origin/non-JSON rejected; unknown vs existing duplicate/register/resend generic same DTO and cookie shape, no identity oracle; rate limit per target/IP and bounded work; raw password/OTP/nonce/hash not logged. No cert/identity proof/authorization after verify. | AC-F01-01-02, AC-F01-01-03, P01b | NOT_RUN |
| TC-F01-01-09 E2E + visual | Invalid email/displayName (register), invalid code/weak final password/confirm mismatch (verify) local accessible errors; valid submit real API; paste 8-digit OTP; loading prevents duplicate submit; responsive/keyboard/focus; masked email and explicit resend lost-context path; show confirmed verification success with next LOGIN; navigate only when actual login route exists, without session. | UIAC-S01-01, UIAC-S01-02, UIAC-S01-03, UIAC-S02-01, UIAC-S02-02, UIAC-S02-03; AC-F01-01-01, AC-F01-01-02 | NOT_RUN |

Trong `apps/api/test/`, `registration-issue.test.mjs` kiểm issuance/rollback và `p01b.test.mjs` kiểm unit, HTTP, PostgreSQL, Mailpit và worker. [Mapping](../../system/engineering.md#kiểm-thử). Kiểm riêng [audit claim và reconcile](../../system/implementation-status.md#chênh-lệch-khi-rà-soát-source-s01) khi xét TC-F01-01-07. P01a precedes P01b. P01c follows for login/session. Require all three to close S01. Split HTTP and actual B4 observations for mixed cases, record each separately.

- P01b/IAM-R03: same generic 422 for missing/wrong registration cookie, unknown/active/disabled; 429 uniform known/unknown profile. Attempt exhaustion immediately REVOKED, terminal rows retained through rate window; 503 rollback does not claim verification.
- P01b/IAM-R04: exactly one QUEUED typed intent as transactional outbox, same-account challenge and audit; kill worker before/after SMTP, expired lease UNKNOWN; no independent relay and no blind resend. NOT_RUN.

### Boundary fixtures · P01b · đối chiếu từng assertion với journal

- TC-F01-01-10 → AC-F01-01-01, AC-F01-01-02, AC-F01-01-04. Use two synthetic jars and fresh rate keys. Alice+1@EXAMPLE.test and Alice+1@example.test collide. alice+1@example.test remains distinct. Reject CRLF, 65-byte local part, 255-byte address, blank name, extra fields, numeric OTP and a 14-character password. Test 15 and 128 characters and leading-zero proof. Compare issuer/worker vectors with isolated synthetic keys. Confirm no KDF or writes for unbound input. Include invalid JSON, body >8 KiB and KDF queue saturation.
- TC-F01-01-11 → AC-F01-01-02, AC-F01-01-04. Use distinct cases at 59 s and 60 s. Assert no rotation/429 then permitted rotation/202 for matched quota histories including decoys. Inject wrong-purpose same-user binding, expire a lease while waiting, and race two claimers. Only one live fence, no send for bad binding. A proven no-send backs off 30 then 60 s, maximum three attempts. Ambiguity remains UNKNOWN without requeue.
- TC-F01-01-12 → AC-F01-01-01, AC-F01-01-02, AC-F01-01-04. Hold account lock across expiry or rotate challenge during KDF. Deny stale completion, no partial proof, workspace or verifier. Five counted errors commit REVOKED, invalid nonce charges only edge quota. Inject audit failure and lost HTTP success separately. Rollback permits a still-live retry. Lost success must leave one activation, one owner and one verification fact.

### Hồi quy sau review

[registration.test.mjs](../../../apps/web/test/registration.test.mjs) kiểm validation, giới hạn dữ liệu gửi và phản hồi bằng fetch giả. Cookie, focus và duyệt hình ảnh vẫn cần browser.

TC13 đã kiểm trên HTTP và PostgreSQL. TC14 còn NOT_RUN. `registration-boundaries.test.mjs` chạy cùng P01b, tách test config, KDF và lifecycle khỏi bằng chứng SMTP thật.

- TC-F01-01-13 → AC-F01-01-01, AC-F01-01-02, AC-F01-01-04. Gửi mỗi POST hợp lệ kèm query thừa đơn hoặc lặp. Kiểm Problem validation và no-store tại HTTP. Đối chiếu PostgreSQL trước/sau, không tạo hoặc consume challenge, đổi intent, tạo credential hay gửi mail.
- TC-F01-01-14 → AC-F01-01-02, SEC-10. Từ intent QUEUED hợp lệ, chạy worker với Mailpit và nhánh lỗi có kiểm soát. Kiểm fact SERVICE tương ứng claim và settle theo [bảng audit](../../system/iam-account-delivery.md#audit-facts-by-command), không có OTP. Lỗi append trước fence phải rollback và không gửi. Lỗi sau I/O không tự gửi lại. Stale attempt không thay người thắng.
