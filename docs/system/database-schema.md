# Current S01 physical schema and proof boundary
10 table candidates, 138 columns, 12 simple FK anchors + 3 mandatory scoped composite FKs; **S01 only**. Clean repository starts with one typed delivery-intent transactional outbox, no separate materialized event. Old 11-table proposal is historical; this is a new-schema design, not an instruction to drop tables in any other checkout. Personal workspace bootstrap tables are supporting FK/transaction dependencies; organization routes remain inactive. See [IAM protocol](iam-account-delivery.md), [exact registry](schema-registry.json), mandatory P01a/b before any runtime claim.

## S01 physical review

[Mô hình logic](domain-model.md#logical-erd) → đề xuất vật lý trong registry → [001](../../apps/api/migrations/001_s01.sql) → [002](../../apps/api/migrations/002_registration_grants.sql) bổ sung UPDATE có giới hạn cho intent. [Runner](../../apps/api/scripts/migrate.mjs) là owner duy nhất. [P01a](../journals/2026-12-25-s01-foundation.md) chỉ chứng minh fixture và revision lúc chạy. [P01b](../journals/2026-12-25-s01-registration.md) có bằng chứng trên luồng đăng ký sau bổ sung grant. Không suy ra rollback/reapply của toàn cặp từ lần chạy trước 002.

F01-02 và F01-04 dùng lại schema này. Không dự kiến DDL mới. Kiểm lại grant, index, CAS và rollback trên fixture hiện hành. Theo [Transaction protocol](iam-account-delivery.md#transaction-protocol), dùng READ COMMITTED và kiểm lại trạng thái sau khóa. Khi dừng thử nghiệm, rollback transaction và thu hồi secret staging không còn tham chiếu. Lệnh down chỉ cho fixture cô lập trống theo guard của runner, không dùng để undo riêng 002 hay sửa DB có dữ liệu. Thay đổi sau này cần migration tiến có thử nghiệm riêng.


[Schema registry](schema-registry.json) owns types, nullable flags, defaults, keys, checks and candidate indexes. A missing default requires an explicit value for a required column. Owner supplies UUIDs. All 15 references use immediate NO ACTION for delete/update. Keep referenced rows. SQL nullability alone does not describe the allowed states. For every mandatory branch require explicit non-null operands before equality. No cross-row CHECK, dynamic time predicate in an index or nullable tenant identity as the only FK. See [PostgreSQL constraints](https://www.postgresql.org/docs/18/ddl-constraints.html).

| Owner / table | Authoritative access and retention |
|---|---|
| M01 users | Exact normalized email under deterministic byte equality for the ASCII policy. No case folding of local part in collation. Retain stable id on disable. No account purge in S01. |
| M01 password_credentials | Unique user lookup. Only salted Argon2id verifier and current security counters. No pending verifier or historical password copy. |
| M01 auth_challenges | User/purpose and nonce lookup. Lock user before rotating the single EMAIL_VERIFY slot. Clear terminal proof material, preserve IDs and quota windows including LOGIN_MFA through expiry + 15 min and any dependent intent. Use created_at from fresh issuance time after locking for rolling caps. |
| M01 sessions | Unique token hash and user-scoped list. No bearer values. Retain revoked rows needed for history and factor bindings. Measure cursor and expiry queries before adding optional index. |
| M01 mfa_credentials | Per-user state and unique active/pending slots. Drop unusable staged secrets after safe reconciliation, preserve terminal rows through staging quota. No seed in PG. |
| M03 workspaces | Unique PERSONAL owner lookup, no mutable owner/slug assignment API. Create ACTIVE with final display name as initial label and null slug in synthetic bootstrap. Preserve suspended/archived IDs. |
| M03 memberships | Unique pair, user live membership reads, workspace role checks when activated. No revocation of personal OWNER. Keep membership history separate from current state. |
| M14 audit_events | Append-only correlated facts. No OTP, tokens, email, payload or seed. No ordinary UPDATE/DELETE. No tenant index for NULL workspace audit rows. |
| M18 delivery_intents | One row per issued email challenge. Poll due QUEUED by state/time, never by untrusted target. Immutable binding, no OTP. Keep terminal records while referenced. |
| M18 delivery_attempts | Parent scope/attempt number, SENDING slot and lease scan. Retain UNKNOWN with fence and safe provider refs until resolved. No payload, retry or purge based only on age. |

**Index review.** PK and UNIQUE already supply lookup indexes. Composite parent keys on sessions, challenges and intents are required FK targets even with a globally unique id. Do not duplicate UNIQUE as a separate index. Tenant-only references with workspace_id forced NULL have no live S01 lookup. The proposed workspace/state, membership role, challenge target, audit workspace and future child-key indexes need an activated query or referencing FK. At P01a capture catalog definitions and explain representative bounded reads, including account MFA rolling sums and lease recovery. Review redundant future-only keys before materializing them. No performance claim or change to an approved key. No hard delete/automated purge policy for production until retention and legal hold decisions. Test cleanup is limited to the isolated synthetic fixture.

**Transactions.** Use [IAM command rules](iam-account-delivery.md#transaction-protocol) and [operation mapping](api-contract.md#s01-operation-behavior). In P01a, assert FK order, type, target uniqueness, NO ACTION, role grants and actual rejected inputs. Prove rollback/reapply on an empty dedicated test database. Stop writes on failed migration. Roll back the failed transaction and inspect the ledger before retry. Never use down/reset against populated data.

## iam.users
Tài khoản toàn hệ thống; email ownership không chứng minh danh tính pháp lý.
| Column | Type | Nullable | PK | FK |
|---|---|---|---|---|
| id | uuid | False | True |  |
| email_display | text | False | False |  |
| email_normalized | text | False | False |  |
| display_name | text | False | False |  |
| status | text | False | False |  |
| email_verified_at | timestamptz | True | False |  |
| auth_version | bigint | False | False |  |
| disabled_at | timestamptz | True | False |  |
| disabled_reason_code | text | True | False |  |
| created_at | timestamptz | False | False |  |
| updated_at | timestamptz | False | False |  |
### Constraints
- UNIQUE(email_normalized); S01 normalized email preserves ASCII local-part exactly, lowercases ASCII domain (A-label), no alias folding; syntax/byte limits in IAM protocol (clean start; prior-data migration out of scope).
- check status IN (PENDING_EMAIL, ACTIVE, DISABLED); ACTIVE requires email_verified_at
- disable increments auth_version; account deletion anonymizes under retention, never deletes historical signer references
- CHECK (auth_version>=1)
- P0 users.display_name authoritative display field only; cert subject is immutable independent enrollment/certificate snapshot. No profile relation or P1 profile columns before P1 activation.
- Email proof consume, fresh password credential insertion, final display name, ACTIVE/email_verified_at, personal workspace and OWNER membership commit atomically in verifyEmailProof; cross-row obligation enforced by service transaction, not a CHECK. Register inserts only PENDING_EMAIL user (untrusted provisional display name), typed EMAIL_VERIFY challenge, one delivery intent (durable transactional outbox) and audit in the same transaction; no credential, membership or session.
- CHECK ((status<>'PENDING_EMAIL') OR email_verified_at IS NULL); CHECK ((status='DISABLED') = (disabled_at IS NOT NULL)); ACTIVE requires verified timestamp.
### Indexes
- UNIQUE normalized email constraint supplies lookup index (do not add duplicate)
### Security
- Account self or explicit system-admin capability only; no list of all users from ORG_ADMIN.

## iam.workspaces
Tenant/root scope for personal or organizational operation.
| Column | Type | Nullable | PK | FK |
|---|---|---|---|---|
| id | uuid | False | True |  |
| kind | text | False | False |  |
| personal_owner_user_id | uuid | True | False | iam.users.id |
| display_name | text | False | False |  |
| slug | text | True | False |  |
| state | text | False | False |  |
| policy_revision | bigint | False | False |  |
| created_at | timestamptz | False | False |  |
| updated_at | timestamptz | False | False |  |
### Constraints
- check kind IN (PERSONAL,ORGANIZATION); personal owner present iff PERSONAL
- partial unique(personal_owner_user_id) where kind=PERSONAL; optional workspace slug unique among active scopes; owner membership atomically created
- check state IN (ACTIVE,SUSPENDED,ARCHIVED); no cascade to signed artifacts/evidence
- CHECK policy_revision>=1; personal root immutable owner, no unauthenticated creation; only IAM verification can bootstrap PERSONAL in S01. S02 organization create requires ACTIVE account+session and atomic OWNER membership.
- Unique(personal_owner_user_id) WHERE kind=PERSONAL; optional active slug partial unique only if slug nonnull.
### Indexes
- Partial unique personal_owner_user_id supplies lookup; (state,created_at,id)
### Security
- Tenant context resolved only from live membership or explicit recipient assignment; ORG_ADMIN not automatic doc access.

## iam.memberships
Explicit membership with tenant role baseline.
| Column | Type | Nullable | PK | FK |
|---|---|---|---|---|
| id | uuid | False | True |  |
| workspace_id | uuid | False | False | iam.workspaces.id |
| user_id | uuid | False | False | iam.users.id |
| role | text | False | False |  |
| state | text | False | False |  |
| revision | bigint | False | False |  |
| activated_at | timestamptz | True | False |  |
| revoked_at | timestamptz | True | False |  |
| created_at | timestamptz | False | False |  |
| updated_at | timestamptz | False | False |  |
### Constraints
- unique(workspace_id,id); same-workspace FKs or locked domain guard
- unique(workspace_id,user_id)
- check role IN (OWNER,ORG_ADMIN,MEMBER,VIEWER); lifecycle state IN (ACTIVE,SUSPENDED,REVOKED); no role escalations without effective capability
- state/revision changes effective on next live membership read/operation; no S01 authorization cache, historical rows retained. Future cache requires separate invalidation proof.
- CHECK revision>=1. S01 only PERSONAL verified owner bootstrap; S02 org create atomically with ACTIVE OWNER. No member invite/role change P1 routes until feature and fresh target-specific step-up activated.
- Recommend REV-DEC-08 last ACTIVE role=OWNER under workspace lock, not ORG_ADMIN; until approval role/removal route inactive. Personal OWNER cannot be removed/changed. No external signer membership inferred.
### Indexes
- (user_id,state,workspace_id)
- (workspace_id,role,state)
### Security
- Actor administrative mutation scoped to workspace, membership state checked at request; external signer account receives no membership merely by invite.

## iam.password_credentials
Password verifier and version; credentials separate from profile.
| Column | Type | Nullable | PK | FK |
|---|---|---|---|---|
| id | uuid | False | True |  |
| user_id | uuid | False | False | iam.users.id |
| password_hash | text | False | False |  |
| algorithm | text | False | False |  |
| changed_at | timestamptz | False | False |  |
| credential_version | bigint | False | False |  |
| created_at | timestamptz | False | False |  |
| updated_at | timestamptz | False | False |  |
| failed_attempt_count | integer | False | False |  |
| failure_window_started_at | timestamptz | True | False |  |
| blocked_until | timestamptz | True | False |  |
### Constraints
- unique(user_id); Argon2id password hash with salt/parameters, no plaintext; version monotonically increases. First row only from successful current OTP + registration nonce + fresh password in verifyEmailProof transaction. Never activate or retain a password from pending registration. No legacy credential imports in greenfield; if existing data is found stop and reconcile separately, never silently activate.
- reset consumes challenge atomically, rotates auth_version and sessions
- CHECK failed_attempt_count>=0; lock credential row to update bounded fixed-window attempts and cooldown under current account auth version. Commit failed attempt before generic denial; cap count to configured bound. Do not reset on worker/app restart; rate-limit unknown account via edge/IP and perform dummy Argon2id verification to avoid enumeration. Password success resets window only under lock; do not override MFA challenge expiry or counter. No lock extension or notification from duplicate registration.
- CHECK (credential_version>=1); fixed failure window under user+credential lock, blocked_until never extended by requests already denied within block; reset only after current proof or window expiry.
### Indexes
- Unique(user_id) supplies password lookup; avoid duplicate btree
### Security
- Restricted identity service, never included in DTO/log.

## iam.sessions
Opaque revocable session global to account, not a tenant entitlement.
| Column | Type | Nullable | PK | FK |
|---|---|---|---|---|
| id | uuid | False | True |  |
| user_id | uuid | False | False | iam.users.id |
| token_hash | char(64) | False | False |  |
| auth_version | bigint | False | False |  |
| authentication_level | text | False | False |  |
| authenticated_at | timestamptz | False | False |  |
| mfa_at | timestamptz | True | False |  |
| expires_at | timestamptz | False | False |  |
| idle_expires_at | timestamptz | False | False |  |
| revoked_at | timestamptz | True | False |  |
| device_label | text | True | False |  |
| last_seen_at | timestamptz | False | False |  |
| created_at | timestamptz | False | False |  |
| updated_at | timestamptz | False | False |  |
### Constraints
- unique(token_hash); session locator high entropy stored hash only
- check authentication_level IN (PASSWORD,MFA); MFA requires mfa_at
- expires_at>=authenticated_at and idle_expires_at<=expires_at; rotate on elevation and login; validate user ACTIVE/auth_version plus revoked/expiry every request
- cookie Secure HttpOnly SameSite, CSRF origin/token checks for mutation; user-scoped revoke CAS, revoke all increments auth version or all matching locked rows
- UNIQUE(user_id,id) supports same-account FK from pending enrollment and step-up; CHECK auth_version>=1; CHECK mfa_at IS NULL iff authentication_level=PASSWORD (MFA requires mfa_at timestamp).
- SessionId is safe locator only; raw cookie never stored. Session expiry/revocation and account auth_version checked synchronously, not by an eventual notification.
- Session idle refresh uses server/DB time under CAS only for currently live same-auth_version nonrevoked session: last_seen_at monotonic, idle_expires_at=min(expires_at, now+idle TTL); expired session never revived.
- Check revoke/idle/absolute expiry and auth_version using fresh authoritative UTC after locks and again after KDF as applicable; no stale CURRENT_TIMESTAMP/now() snapshot may revive expired state.
### Indexes
- user_id,revoked_at,expires_at
- (user_id,created_at DESC,id) for own-session cursor, add if actual query requires
### Security
- No raw token logged or DTO; self list sanitized, disable immediate via live state; no implicit membership.

## iam.auth_challenges

Cụm `challenge+account/factor` trong registry liệt kê tài nguyên. Thứ tự lấy khóa theo [Transaction protocol](iam-account-delivery.md#transaction-protocol) là account trước, rồi credential nếu cần, challenge, factor và session. Không bắt đầu bằng khóa challenge.
One-time email proof and login pre-auth second-factor challenge; later password reset gated, action-specific step-up is separate.
| Column | Type | Nullable | PK | FK |
|---|---|---|---|---|
| id | uuid | False | True |  |
| user_id | uuid | False | False | iam.users.id |
| purpose | text | False | False |  |
| target_email_normalized | text | True | False |  |
| verifier_hmac | char(64) | True | False |  |
| state | text | False | False |  |
| expires_at | timestamptz | False | False |  |
| consumed_at | timestamptz | True | False |  |
| attempt_count | integer | False | False |  |
| attempt_limit | integer | False | False |  |
| nonce_hash | char(64) | True | False |  |
| created_at | timestamptz | False | False |  |
| updated_at | timestamptz | False | False |  |
| auth_version_at_issue | bigint | False | False |  |
| otp_derivation_key_version | text | True | False |  |
| verifier_key_version | text | True | False |  |
### Constraints
- CHECK purpose in (EMAIL_VERIFY,LOGIN_MFA) in S01; add PASSWORD_RESET only at F01-03 P1. A later action-specific step-up proof requires its own reviewed lifecycle (S02b/PKI/signing gates), not repurposed S01 challenge rows.
- CHECK state IN (ISSUED,CONSUMED,REVOKED,EXPIRED); CHECK attempt_count>=0 AND attempt_limit>0 AND attempt_count<=attempt_limit; CHECK expires_at>created_at; stale ISSUED row transitioned EXPIRED under lock before issuance; no dynamic NOW() index predicate.
- UNIQUE(user_id,id) supports same-account challenge reference. Partial UNIQUE(user_id,purpose) WHERE purpose=EMAIL_VERIFY AND state=ISSUED; lock users row to rotate one active challenge on resend/expiry.
- EMAIL_VERIFY ISSUED requires user_id, matching target_email_normalized, verifier_hmac, otp_derivation_key_version, verifier_key_version; non-null nonce_hash of high-entropy __Host-ts-register cookie. target matches current pending user under lock; compare registration nonce hash and HMAC constant-time with bounded attempts; generic response on disabled/verified.
- LOGIN_MFA ISSUED requires nonce_hash HMAC/hash of high entropy preauth cookie, target_email_normalized, verifier_hmac and OTP derivation/verifier version fields NULL. Created only after correct password, binds user+auth_version_at_issue and fresh deadline; challengeId not sufficient.
- Consume verification/login under challenge+account/factor lock and CAS state ISSUED; enforce attempts and current account version. Wrong/expired code responses do not mutate valid session. Scrub transient verifier/nonce/key-version metadata after terminal state as retention allows; retained proof/audit IDs not hard-deleted until references expire.
- Wrong-code attempt increments/limit transition are committed before generic denial HTTP; never roll back rate counter. EMAIL_VERIFY/LOGIN_MFA nonce_hash unique when present; new login attempt revokes prior pending challenge bound to same observed preauth cookie, not unrelated devices.
- CHECK ((state='CONSUMED') = (consumed_at IS NOT NULL)); eligible failed code reaches attempt_limit -> REVOKED, commit before denial; aggregate LOGIN_MFA issue/attempt quotas per account across challenge rows under user lock; preserve terminal rows for quota window.
- CHECK (auth_version_at_issue>=1); CHECK (state<>'ISSUED' OR (nonce_hash IS NOT NULL AND ((purpose='EMAIL_VERIFY' AND target_email_normalized IS NOT NULL AND verifier_hmac IS NOT NULL AND otp_derivation_key_version IS NOT NULL AND verifier_key_version IS NOT NULL) OR (purpose='LOGIN_MFA' AND target_email_normalized IS NULL AND verifier_hmac IS NULL AND otp_derivation_key_version IS NULL AND verifier_key_version IS NULL)))); CHECK (state<>'ISSUED' OR attempt_count<attempt_limit). Terminal nonce/key scrub permitted.
- S01 conservative LOGIN_MFA cumulative attempts under user lock: include possible-failure window expires_at > fresh_time - 15 min; fixed TTL, retain until expires_at + 15 min; may over-throttle, never undercount. Evaluate proof TTL with fresh authoritative UTC after locks, not transaction-start timestamp.
### Indexes
- (user_id,purpose,state,expires_at)
- (target_email_normalized,purpose,expires_at)
- (state,expires_at) for bounded expiration; no duplicate partial UNIQUE index
- UNIQUE(nonce_hash) WHERE nonce_hash IS NOT NULL
### Security
- Public enumeration-safe start, verifier only via auth service; short TTL/retention and no raw token logs.

## iam.mfa_credentials
TOTP factors, secret held in restricted vault.
| Column | Type | Nullable | PK | FK |
|---|---|---|---|---|
| id | uuid | False | True |  |
| user_id | uuid | False | False | iam.users.id |
| kind | text | False | False |  |
| vault_secret_ref | text | False | False |  |
| verified_at | timestamptz | True | False |  |
| state | text | False | False |  |
| last_accepted_counter | bigint | True | False |  |
| revoked_at | timestamptz | True | False |  |
| created_at | timestamptz | False | False |  |
| updated_at | timestamptz | False | False |  |
| enrollment_session_id | uuid | True | False |  |
| enrollment_expires_at | timestamptz | True | False |  |
| failed_attempt_count | integer | False | False |  |
### Constraints
- check kind=TOTP and state IN (PENDING,ACTIVE,REVOKED)
- one ACTIVE per user/kind in P0; factor enrollment activated by actual TOTP verification
- accept only counter not previously consumed; atomic under lock, short window; ACTIVE factor revoke increments auth_version at future recovery; pending replacement/exhaustion does NOT rotate account/session version; no disabling signer MFA requirement
- UNIQUE(user_id,id); FK(user_id,enrollment_session_id) REFERENCES iam.sessions(user_id,id); PENDING requires enrollment session and expires_at; activate under factor+account lock only from same valid session and before deadline.
- Partial UNIQUE(user_id,kind) WHERE state=ACTIVE; partial UNIQUE(user_id,kind) WHERE state=PENDING. New allowed pending enrollment revokes previous pending in same transaction; cannot replace active factor via enrollment endpoint unless reviewed recovery/replacement policy enabled.
- Initial successful confirmation consumes TOTP counter as part of activation; concurrent confirms or login with same counter denied. Vault seed nonexportable beyond one-time provisioning response; delete unusable staged secret if DB creation fails/expired pending.
- CHECK failed_attempt_count>=0; pending confirmation uses durable counter under user+factor lock. Five eligible invalid TOTP submissions exhaust factor, commit REVOKED before denial and retire secret; do not rotate on invalid request. Keep terminal factor rows at least quota window; account-wide staging limit across sessions/restarts.
- Enrollment start password reauth shares durable password failure policy; PENDING creation limited under user lock (3 starts per 15 min). Exact rate/TTL profile in iam-account-delivery.md.
- CHECK (last_accepted_counter IS NULL OR last_accepted_counter>=0); CHECK ((state='REVOKED') = (revoked_at IS NOT NULL)); CHECK (state<>'ACTIVE' OR (verified_at IS NOT NULL AND last_accepted_counter IS NOT NULL)); CHECK (state<>'PENDING' OR (verified_at IS NULL AND last_accepted_counter IS NULL AND enrollment_session_id IS NOT NULL AND enrollment_expires_at IS NOT NULL)).
- Do not duplicate enrollment_session_id simple FK. Optional absent session has MATCH SIMPLE behavior; PENDING check requires non-null enrollment_session_id and mandatory composite FK(user_id,enrollment_session_id) proves exact session and same user. Future purpose/lifecycle widening requires explicit review.
### Indexes
- user_id,state
### Security
- Auth service only can read secret via vault; QR seed exposed one time only to current self after password reauth; excluded from standard storage/logs.

## ops.audit_events
Append-only sanitized actor/target/provenance/outcome audit events shared by Core transaction, platform-global events nullable workspace
| Column | Type | Nullable | PK | FK |
|---|---|---|---|---|
| id | uuid | False | True |  |
| workspace_id | uuid | True | False | iam.workspaces.id |
| actor_user_id | uuid | True | False | iam.users.id |
| actor_kind | text | False | False |  |
| actor_role | text | False | False |  |
| service_principal_ref | text | True | False |  |
| correlation_id | uuid | False | False |  |
| event_type | text | False | False |  |
| resource_type | text | False | False |  |
| resource_id | uuid | True | False |  |
| resource_version_ref | text | True | False |  |
| outcome | text | False | False |  |
| occurred_at | timestamptz | False | False |  |
| reason_code | text | True | False |  |
| safe_metadata | jsonb | False | False |  |
| created_at | timestamptz | False | False |  |
| scope_kind | text | False | False |  |
| scope_ref | text | False | False |  |
| account_user_id | uuid | True | False | iam.users.id |
### Constraints
- events immutable INSERT-only through service policy; no user update/delete; actor correlation, service and tenant determined server-side.
- Events that evidence durable transition appended atomically with authoritative command; log failure high-risk operation fail closed; denied/failed outcomes distinguished. Corrections new event referencing previous.
- Hash chain/checkpoint is a future S07 or later design; no columns/claim in S01.
- UNIQUE(workspace_id,id) for same-workspace tenant evidence foreign keys; null global rows cannot be used as tenant evidence source.
- CHECK ((scope_kind='ACCOUNT' AND workspace_id IS NULL AND account_user_id IS NOT NULL AND scope_ref='account:'||account_user_id::text) OR (scope_kind='SYSTEM' AND workspace_id IS NULL AND account_user_id IS NULL AND scope_ref='system')) in S01; WORKSPACE scope added only at S02. Known pending user verified by server may be account subject; actor may be VISITOR or SERVICE, not implicitly account-authenticated.
- No cross-scope inspection; ACCOUNT account owner/internal purpose operator only, SYSTEM internal operator; no workspace admin access or tenant evidence from account/global row. Safe correlation IDs only; no raw OTP or email in metadata.
- S01 row-local authorization audit CHECK exactly one permitted branch: (scope_kind='ACCOUNT' AND actor_kind='VISITOR' AND actor_role='ANONYMOUS' AND actor_user_id IS NULL AND service_principal_ref IS NULL) OR (scope_kind='ACCOUNT' AND actor_kind='PREAUTH' AND actor_role='PREAUTH' AND actor_user_id IS NULL AND service_principal_ref IS NULL) OR (scope_kind='ACCOUNT' AND actor_kind='ACCOUNT' AND actor_role='SELF' AND actor_user_id IS NOT NULL AND actor_user_id=account_user_id AND service_principal_ref IS NULL) OR (scope_kind IN ('ACCOUNT','SYSTEM') AND actor_kind='SERVICE' AND actor_role='SERVICE' AND actor_user_id IS NULL AND service_principal_ref IS NOT NULL AND service_principal_ref IN ('iam.core','notifications.email')).
- Visitor register/resend and pre-auth proof/login audit use distinct actor labels without a human actor id; ACCOUNT subject is resolved server-side and never implies authenticated self. Successful authenticated self mutations use ACCOUNT/SELF. Unknown-account events, if persisted, use SYSTEM/SERVICE with iam.core and sanitized reason, no fabricated subject. Worker service uses notifications.email. Allowlisted event/outcome/metadata determined by owner command, not client.
- CHECK(outcome IN ('REQUESTED','SUCCESS','DENIED','FAILED','PENDING','UNKNOWN')); apply INSERT-only ordinary runtime privileges and verify negative actor/mutation tests against real PostgreSQL; no DBA/host tamper-proof claim.
### Indexes
- Future S02/S07 only, do not create in S01: (workspace_id,occurred_at DESC,id)
- Future S02/S07 only, do not create in S01: (workspace_id,resource_type,resource_id,occurred_at,id)
- (correlation_id)
- (actor_user_id,occurred_at DESC)
### Security
- Append service only, read actor/resource-scoped; global audit privileged platform auditor only; no default system admin raw logs/doc access. Null workspace NOT public.

## ops.delivery_intents
One typed durable email delivery intent per committed EMAIL_VERIFY challenge; sole S01 transactional outbox and dispatch authority.
| Column | Type | Nullable | PK | FK |
|---|---|---|---|---|
| id | uuid | False | True |  |
| workspace_id | uuid | True | False | iam.workspaces.id |
| created_at | timestamptz | False | False |  |
| recipient_user_id | uuid | True | False |  |
| target_scope_key | text | False | False |  |
| channel | text | False | False |  |
| template_key | text | False | False |  |
| state | text | False | False |  |
| logical_key | text | False | False |  |
| next_attempt_at | timestamptz | True | False |  |
| attempt_count | integer | False | False |  |
| last_error_code | text | True | False |  |
| updated_at | timestamptz | False | False |  |
| scope_kind | text | False | False |  |
| scope_ref | text | False | False |  |
| account_user_id | uuid | True | False |  |
| auth_challenge_id | uuid | True | False |  |
| state_version | bigint | False | False |  |
### Constraints
- S01 owner creates exactly one EMAIL_VERIFY intent atomically with the new challenge and append-only audit in register/explicit resend. No separate materialized event, payload, relay, or dispatch table. No credential/workspace/session created at registration.
- S01 CHECK channel=EMAIL; P3 activate SMS/WHATSAPP only after provider approval and migration.
- S01 CHECK state IN ('QUEUED','SENDING','ACCEPTED','FAILED','UNKNOWN','CANCELLED'); DELIVERED/BOUNCED deferred until verified receipt integration.
- S01 DB CHECK(scope_kind='ACCOUNT' AND workspace_id IS NULL AND account_user_id IS NOT NULL AND scope_ref='account:'||account_user_id::text); widen only by reviewed migration when workspace workflows activate (not merely workspace creation). No SYSTEM or WORKSPACE execution in S01.
- UNIQUE(scope_kind,scope_ref,id) is required by non-null scoped attempt FK; nullable workspace is not parent scope identity. UNIQUE(workspace_id,id) retained only for tenant-scoped child FK when a later WORKSPACE branch is activated. Scope identity immutable.
- Composite FK(account_user_id,auth_challenge_id) REFERENCES iam.auth_challenges(user_id,id), both non-null for ACCOUNT EMAIL_VERIFY. Never MATCH SIMPLE bypass by missing mandatory subject/challenge. Preserve exact user, purpose, target, auth epoch, status, and current unexpired challenge guards under the ACCOUNT owner lock; FK alone does not prove purpose.
- S01 DB CHECK(template_key='EMAIL_VERIFY' AND channel='EMAIL' AND auth_challenge_id IS NOT NULL AND recipient_user_id IS NOT NULL AND recipient_user_id=account_user_id). No future workspace-recipient scope/routes.
- S01 DB CHECK(target_scope_key=scope_ref AND logical_key='email-verify:'||auth_challenge_id::text); auth_challenge_id and scope identity are server-derived, never request-supplied. UUID text is canonical lower-case. UNIQUE(auth_challenge_id) ensures one EMAIL_VERIFY intent per challenge; no redundant generic logical-key unique index in S01 (a later template/channel may introduce scoped uniqueness deliberately).
- S01 owner creates intent from its exact new challenge, never accepts a caller-provided existing challenge/recipient binding. Treat scope, recipient, challenge, channel, template and both keys immutable after INSERT; worker has no privilege to update binding fields. Worker claim/preflight derive from exact typed intent row under user-first lock; recheck matching locked user/challenge, EMAIL_VERIFY purpose, pending account's normalized target, auth epoch, ISSUED state and fresh expiry. Wrong-purpose or changed-binding attempts denied/quarantined, not SMTP.
- CHECK state_version>=1; claim increments state_version and creates durable attempt/fence in same transaction. No attempt/send for expired/revoked/consumed proof. Explicit resend chooses new challenge/intent; predecessor QUEUED cancelled atomically. Never cancel or retry old SENDING/UNKNOWN as known no-send; old mail cannot reactivate invalidated code.
- S01 dispatch transitions: QUEUED -> SENDING with persisted attempt/fence; SENDING -> ACCEPTED only on known provider acceptance; known no-send -> QUEUED with next_attempt_at if current proof/attempt budget remains, otherwise FAILED; ambiguous or expired lease -> UNKNOWN, no automatic resend; superseded/expired QUEUED -> CANCELLED. In-flight old mail may arrive but code invalid.
- CHECK (attempt_count>=0); CHECK ((state='QUEUED')=(next_attempt_at IS NOT NULL)); initial QUEUED next_attempt_at=fresh server/DB UTC.
- No duplicate simple recipient_user_id/account_user_id/auth_challenge_id FKs: mandatory composite FK(account_user_id,auth_challenge_id) resolves existing challenge, challenge.user_id FK proves account existence, and non-null recipient equality proves recipient existence. Any future template or nullable/WORKSPACE scope widening must add needed keys/checks in the same migration and prove no null bypass.
### Indexes
- (state,next_attempt_at)
### Security
- Restricted notification worker; ACCOUNT EMAIL_VERIFY resolves exact pending user and challenge, never detached payload. Owner binding is insert-only; worker column-update privileges limited to dispatch state/attempt metadata. OTP rendered in worker memory only using scoped derivation key; no raw OTP or destination/message body in intent, attempt, audit, logs or claim response. SMTP recipient address read from the validated authoritative user/challenge in worker memory. Cross-scope read/write denied. Mailpit is synthetic-only, never logs real mail.

## ops.delivery_attempts
Provider attempt evidence and uncertainty
| Column | Type | Nullable | PK | FK |
|---|---|---|---|---|
| id | uuid | False | True |  |
| workspace_id | uuid | True | False | iam.workspaces.id |
| created_at | timestamptz | False | False |  |
| intent_id | uuid | False | False |  |
| attempt_no | integer | False | False |  |
| provider | text | False | False |  |
| provider_message_ref | text | True | False |  |
| attempt_state | text | False | False |  |
| fence | text | False | False |  |
| started_at | timestamptz | False | False |  |
| completed_at | timestamptz | True | False |  |
| error_code | text | True | False |  |
| scope_kind | text | False | False |  |
| scope_ref | text | False | False |  |
| account_user_id | uuid | True | False |  |
| lease_expires_at | timestamptz | False | False |  |
| provider_account_ref | text | False | False |  |
### Constraints
- Durable SENDING marker before provider call; UNKNOWN after ambiguous timeout, reconcile before retry; no exactly-once guarantee external provider
- S01 CHECK(scope_kind='ACCOUNT' AND workspace_id IS NULL AND account_user_id IS NOT NULL AND scope_ref='account:'||account_user_id::text). Future WORKSPACE dispatch requires an explicit migration.
- UNIQUE(scope_kind,scope_ref,id); non-null parent FK binding; UNIQUE(workspace_id,id) retained only for tenant-scoped child FK, whose workspace_id is NOT NULL. Scope identity immutable.
- FK(scope_kind,scope_ref,intent_id) REFERENCES ops.delivery_intents(scope_kind,scope_ref,id); UNIQUE(scope_kind,scope_ref,intent_id,attempt_no); UNIQUE(fence) where fence is opaque persisted UUID string.
- CHECK attempt_no>0; CHECK lease_expires_at>started_at; state transition CAS exact intent+scope+attempt fence. Only active lease worker records known result; late/uncertain result routed to explicit privileged reconciliation, no second send while ambiguity remains. Exact provider receipt namespace remains gated.
- Known no-send failure allows controlled retry while challenge active and cooldown/limit met; timeout/ambiguous completion UNKNOWN. Compare equivalent duplicate result to immutable terminal result, reject mismatched payload.
- Partial UNIQUE(provider,provider_account_ref,provider_message_ref) WHERE provider_message_ref IS NOT NULL; one provider message may bind only one attempt across scopes. Receipt callback event ref and receipt lifecycle deferred until P3 actual provider gate.
- S01 CHECK attempt_state IN ('SENDING','ACCEPTED','FAILED','UNKNOWN'); no delivered/bounced receipt state yet. UNKNOWN never requeues S01 old intent; privileged exact verified late evidence may annotate/resolve but no second send. Partial UNIQUE(intent_id) WHERE attempt_state='SENDING'; CHECK ((attempt_state='SENDING')=(completed_at IS NULL)); attempt_no assigned by incremented intent attempt_count under same lock; new distinct fence per attempt.
- S01 DB CHECK(scope_kind='ACCOUNT' AND workspace_id IS NULL AND account_user_id IS NOT NULL); widen only by reviewed migration when workspace workflows activate (not merely workspace creation). No SYSTEM or WORKSPACE execution in S01.
- Eligibility/fence/lease uses fresh UTC after lock and immediate provider preflight, not transaction-start time. No DB transaction over SMTP. Unknown on lost lease, no second auto dispatch; late response cannot publish known acceptance without current fence.
- No duplicate simple intent_id/account_user_id FKs. Mandatory composite FK(scope_kind,scope_ref,intent_id) proves existing parent with exact non-null ACCOUNT scope; CHECK(scope_ref='account:'||account_user_id::text) and parent's own same-account guards prove subject existence. All fields involved are non-null in S01; future scope widening requires review and added FK/check if needed.
### Indexes
- UNIQUE(scope_kind,scope_ref,intent_id,attempt_no) supplies lookup; no duplicate index
- (attempt_state,lease_expires_at)
- Partial unique provider namespace + message ref lookup, no duplicate index
### Security
- Store provider status not raw callback body, destination/contact secret; old assignment revoked prevents new attempts. Retention policy GATE.


[S01 account-global delivery and browser guard](iam-account-delivery.md).

Generic idempotency record deferred: S01 domain uniqueness and transaction guards suffice, no credential replay cache.


---

# Cross-domain D03 constraints — proposed design, not executed SQL

> Historical/cross-slice reference; current S01 schema/API and D06 gates override physical assumptions. No future migration or endpoint authorized.

## Key/schema and access
- UUID opaque IDs, timestamptz UTC, SHA-256 lower-case 64 hex and byte length; PDF bytes private immutable artifact store, DB ref/checksum only. Email ownership verification separate from identity approval/MFA/consent. Normalization policy conservative, no implicit account from email assertion.
- Workspace-owned table workspace_id NOT NULL except justified platform/account-global/public tables. Proposed unique(workspace_id,id) parent key and composite FK (workspace_id,parent_id), same-workspace child scope. For platform-global user/cert/session, explicit subject guard. For snapshot/assignment/item/revision edges, workspace FK alone insufficient: same envelope+snapshot+item+actor validated by constraints/guarded transaction. No cascading deletion of signed artifacts, historical cert or evidence. DB CHECK cannot validate cross-row guards alone.
- PostgreSQL RLS defense-in-depth candidate; do not connect ordinary request as owner/BYPASSRLS/superuser; set transaction-scoped context and clear on rollback. Application checks active membership/ACL/recipient grant/capability/state each request. Filter before counts/search/export/AI. Recheck grant/permission on render and sensitive action. No permission from guessed UUID, artifact key/hash or supplied workspace ID. External signer account owns cert/enrollment, separate scoped recipient grant not org membership.
- No plaintext OTP, invite, password/reset/session token or private key; hash credentials/token locator or encrypted MFA seed using dedicated protection; opaque secret ref for integrations. Logs redacted.

## Immutable content & workflow
- Staged private artifact readback SHA-256+length checked before READY; never trust ETag as digest. Publish DB metadata/pointer after durable bytes. Crash leaves quarantined orphan; cleanup explicit retention/hold. New DocumentVersion not overwrite.
- DRAFT edits expected revision, SEND pins immutable snapshot/manifest item versions + recipients/route/field configuration. Runtime user binding/eligibility/status separate from frozen content. Correction after signature creates successor/reissue with new grants, does not overwrite prior bytes. Retain provenance. Batch child envelope copies independent; conditional route within a copy, not bulk. Validate rows/dedup per child and explicit batch confirmation.
- Route assignment is authoritative, mirrored recipient status only synchronously projected. Per-item published revision head authoritative in trust; no duplicate head on env.item. Envelope completes only after all mandatory actions and verified artifacts durable. Recipient READY before action, Approve/View not cryptographic signing. Unknown provider result is not success or safe retry.
- Signer identity approved by separate operator, active account-global cert belongs actor, cert SPKI same registered Transit key/version; no generic sign API or private key storage. Fresh step-up proof and explicit consent binds envelope/snapshot/item/head/preview hash/fields/preparation digest/cert/key/version/turn/expiry/nonce. Human review bytes hash distinct from ByteRange/CMS attributes; backend binds relationship. No stale intent reuse. Per-item serial append, locked CAS head and fence; durable KEY_CALL_STARTED before remote crypto; unknown timeout consumes grant, quarantine/reconcile, no blind retry. Verify candidate bytes+signature before durable commit of pointer/signature/evidence/recipient transition+outbox. Cancel/expiry vs commit ordered by authoritative state_version/epoch; cannot undo crypto committed earlier. P1/P2 parallel business routing can be simultaneous across items; same item serial append.
- Independent verifier PDF + trust pack, not app DB; crypto/integrity/allowed revision/trust/status/time separately. Unknown/INDETERMINATE not false valid, no legal-grade claim or historical revocation time if evidence unavailable.

## AI/advanced features
- Scope exact immutable preview bytes SHA-256 with tenant/principal/assignment/doc/version/revision/parser/index/model/prompt policy. Invalidate on field/preview change; recheck authorization before retrieve, generation egress, render, citation/history. Strict server-minted citation range; unsupported/partial parse abstain. No persistent guest history. AI read/candidate, reviewer explicitly confirms metadata, recipient read-only; no AI direct signing/ACL/workflow/send. Local-first; hosted fallback synthetic only approved, no real contract egress.
- Published template/form/generation/workflow/playbook versions immutable, instance pinned; typed validated conditions and bounded graph/reject cycles, no arbitrary code. Generated content ordinary draft version, explicit human send/approval. Agreement request approvals not cryptographic signature. CLM metadata and confirmed obligation records never rewrite signed bytes. Query/search/report/worksheet export ACL before compute and before deliver; safe CSV escaping.
- Integration provider scoped approved credential refs, network allowlist, validate DNS/destination/callback/replay, disable on revoke; no secret exposure or implicit external export. P3 adapters conditional/legal no guarantee. 

## Outbox/idempotency/audit
- Domain write + typed delivery intent (transactional outbox) and audit atomic in PostgreSQL transaction for S01. Future distinct event consumers require separate activation evidence; no generic outbox table in S01. Consumer dedup + lease/fencing; provider accepted != delivered/read/signed. At-least-once events, not exactly-once external effects. Idempotency key scope authenticated principal + workspace/global scope + operation + fingerprint, same key/different request conflict 409, durable result ref not secret body. NULL-safe scoped uniqueness, not wildcard; TTL and unknown effects require reconciliation. 
- Audit actor, represented principal, operation target, safe correlation/result/time/status; no plaintext secret/document. App append-only policy not tamper-proof against host/CA compromise. Backup restore verify object digests, cert/status and historical pointers before resuming. Separation service identities: signing, issuance/revoke, verify, worker, AI never share broad credential.

## Sources
[PostgreSQL constraints](https://www.postgresql.org/docs/current/ddl-constraints.html), [row-level security](https://www.postgresql.org/docs/current/ddl-rowsecurity.html), [transaction isolation](https://www.postgresql.org/docs/current/transaction-iso.html), [OpenAPI 3.1.1](https://spec.openapis.org/oas/v3.1.1.html), [RFC 9457](https://www.rfc-editor.org/rfc/rfc9457). D02 source annexes. Actual constraints/indexes/migrations need review/PoC. No SQL executed.

## D04 review amendments (docs-only; runtime NOT_RUN)
- DB-01: account-global trust.certificates uses direct certificate_id FK and subject/key/SPKI/live eligibility guard; no nonexistent workspace_id.
- DB-02: doc.documents.folder_id, env.envelopes.created_from_template_version_id, env.route_assignments.group_definition_id, intel.analyses.schema_version_id, intel.analyses.playbook_version_id are later-phase deferred refs. Keep NULL/forbidden until target table and FK activated and validated; no P1/P2 migration into P0.
- DB-05: env.recipient_item_grants provenance/draft arrangement; env.assignment_items sole authoritative runtime item access. Never union/OR these grants; freeze mapping during SEND.
- DB-08: session_epoch snapshot equals iam.sessions.auth_version at issuance; exact bound live session ID unrevoked/unexpired, session.auth_version == session_epoch == current iam.users.auth_version. Replacement session ID invalidates grant. No new independent epoch policy.
- DB-10: artifact readback SHA-256 + byte length before VERIFIED, DB pointer visibility only PUBLISHED. READY retained for other entity states where explicitly defined.
- DB-11: D06 per-phase two-pass schema setup (create tables/keys first, ADD/validate FK second; insert child then publish nullable pointer transactionally); no inline FK cycle assumption; pending phase guards before migration. No SQL execution.
- SEC-REV-09: reportSha256 digest domain is deterministic canonical UTF-8 report payload excluding outer digest itself, binding policy/validator version, checkedAt, input digest and pinned trust pack manifest digest. Export PDF/ZIP byte hash separate, not a signature. Exact canonical serialization and wire additions if needed remain D02/03 review/PoC.

- UI-REV-01 safe correction: physical PDF page number domain is 1-based (doc parser page_geometry, normalized field definitions and citation anchors). getDocumentVersion pages.pageNo and createNegotiationComment anchor.pageNo use minimum 1; viewer zero-based local indices translate at boundary once. CropBox/rotation transforms and page upper bounds must be tested, not proved by schema.


---

# Current S01 explicit FK anchors
12 current simple FK anchors (the diagram groups parallel edges) + 3 mandatory composite FKs displayed with explicit labels. Simple edges implied transitively by composite guards are not duplicated. No inferred FK to envelope or future AI.
```mermaid
flowchart LR
  iam_users["iam.users"]
  iam_workspaces["iam.workspaces"]
  iam_memberships["iam.memberships"]
  iam_password_credentials["iam.password_credentials"]
  iam_sessions["iam.sessions"]
  iam_auth_challenges["iam.auth_challenges"]
  iam_mfa_credentials["iam.mfa_credentials"]
  ops_audit_events["ops.audit_events"]
  ops_delivery_intents["ops.delivery_intents"]
  ops_delivery_attempts["ops.delivery_attempts"]
  iam_auth_challenges --> iam_users
  iam_memberships --> iam_users
  iam_memberships --> iam_workspaces
  iam_mfa_credentials -->|composite user/session| iam_sessions
  iam_mfa_credentials --> iam_users
  iam_password_credentials --> iam_users
  iam_sessions --> iam_users
  iam_workspaces --> iam_users
  ops_audit_events --> iam_users
  ops_audit_events --> iam_workspaces
  ops_delivery_attempts --> iam_workspaces
  ops_delivery_attempts -->|composite scope/intent| ops_delivery_intents
  ops_delivery_intents -->|composite account/challenge| iam_auth_challenges
  ops_delivery_intents --> iam_workspaces
```
[Schema](database-schema.md) and [migration order](database-schema.md).


---

# Current slice migration dependencies
Actual PostgreSQL compile and rollback required P01a before app code. Create only S01 tables in dependency order below; apply composite scope/check/unique and privileges before workers/HTTP. Support personal workspace/OWNER rows only after verification. No forward FK to future envelope.

1. iam.users
2. iam.auth_challenges
3. iam.password_credentials
4. iam.sessions
5. iam.workspaces
6. iam.memberships
7. iam.mfa_credentials
8. ops.audit_events
9. ops.delivery_intents
10. ops.delivery_attempts

Extend on S02/03/04 activation only after previous gate. Future columns with foreign key must be added in the migration introducing referenced table or later, never dangling placeholder. Do not promote entire D04 schema. [Slice plan](vertical-slices.md).

## Greenfield migration proof
Start only in a new named database and schema under an isolated synthetic fixture: apply ordered S01 creation and scoped privileges, check invalid-row and cross-account FK denial, uniqueness, rollback/reapply and actual audit/worker transactional behavior per P01a/b. Verify exactly these 10 tables and no separate materialized outbox. No previous migrations or data copied. Do not drop or reset any existing repository/database or reinterpret old evidence as current proof. If reusing previous data is ever desired, stop and request a separate data-migration/backup plan; this package specifies a clean start only.


---

# Logical-to-physical ownership & transaction boundary (D03)

> Historical/cross-slice reference; current S01 schema/API and D06 gates override physical assumptions. No future migration or endpoint authorized.
D02 [conceptual model](domain-model.md) rationale; D03 schema registry candidate physical model. One Core transaction owns aggregate writes. Worker receives narrowly scoped job handle, never direct workflow update.
| Namespace | Owner responsibilities |
|---|---|
| iam | accounts/email/MFA/sessions, workspace grants/membership/roles, contacts/branding |
| doc | private artifacts immutable verified, document versions/grants |
| env | envelope draft/snapshot/items/recipients/routes/field definitions/values, templates and batch; scoped invite/assignment/consent |
| trust | account-global enrollment/key ref/cert, auth grant, sign jobs, revisions/head/signatures, verify and manifests |
| intel | exact preview source/index/parser, citations/analysis/candidate and scoped jobs |
| agreement | signed/external records and confirmed metadata/sets/hierarchy/obligations |
| flow | workflow definitions/runs, forms/docgen, requests/review/playbooks |
| integration | approved provider grants/mappings/callbacks/webhook |
| ops | idempotency/outbox/audit, notification attempts and operations |

P0 transaction sequence: upload stage→hash verified immutable version→draft preflight→frozen SEND snapshot/outbox→recipient scoped grant/account→manual identity and cert same key→consent exact snapshot/revision and fresh MFA→one-use trust grant/job→crypto candidate→independent validate→atomic published revision/head/signature/evidence+outbox→complete only required durable actions. Reconcile crash/unknown external result instead of blind retry; independent verifier file+trust pack. Optional AI derives scoped exact version chunks; failure doesn't block valid sign. See [constraints](database-schema.md), [schema](database-schema.md), [API](api-contract.md). 

## Phase migration guard (DB-02/03/11)
Candidate FK cycles and later optional refs require two-pass per-phase DDL (tables/keys → FK ADD and validate, publication pointers nullable until atomic commit). Do not populate later-phase references or enable conditional capability before target constraints installed. Feature mapping distinguishes later-phase non-required enrichments. No migration produced/executed.
