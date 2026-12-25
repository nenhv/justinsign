# F01-01 · Registration

## F01-01 BE

Revision: Working tree without HEAD. Key source and test digests below.
Fixture: PostgreSQL 18.1 trustsign_p01a, Mailpit 1.27.0 on loopback, Node 24.11.0. Synthetic unique addresses and independent fixture keys.
Observed: Real Express, PostgreSQL and Mailpit tested from pending issuance to OTP readback and verified activation. Argon2id hash matches only the final supplied password. One of two concurrent completions succeeded. Queue state, attempts, credentials and account effect were checked in PostgreSQL.
Command: npm.cmd run db:migrate (002 additive scoped app grant), npm.cmd run test:p01b -w @trustsign/api (3 passed), npm.cmd run test:registration-issue -w @trustsign/api (1 passed), npm.cmd run test:p01a -w @trustsign/api (1 passed), npm.cmd run typecheck, npm.cmd run lint, npm.cmd run build. All scoped final commands exited 0.
Gate: P01a regression PASS. P01b scoped backend PASS. Browser Secure cookie/Origin behavior and Stitch/manual UI acceptance NOT_RUN.
Result: PASS

- AC-F01-01-01: P01b Express test observes generic ACK, real SMTP delivery, pending with no credentials, fresh password, ACTIVE and PERSONAL/OWNER. Injected duplicate workspace rolls back credential, activation and OTP consumption. Issuance audit FK-safe transaction abort rolls back all local writes.
- AC-F01-01-02: P01b Express test observes invalid body/Origin, 8 KiB cap, cooldown at 59 s and resend at 60 s, missing and superseded cookie, numeric code, wrong OTP durable counter, five-attempt revocation, bound 410 after a lock wait, generic unbound 422 and replay denial. Issuance test proves queued predecessor cancellation. Clock injection applies to admission tests only. Proof/lease use database time.
- AC-F01-01-03: Activation creates no session or certificate and returns only VERIFIED/LOGIN. Route surface is registration, resend and completion. No signing/workspace UI in this checkpoint.
- AC-F01-01-04: One pending user and one challenge on duplicate, raced claimers send once, concurrent completion only one activation. Stale KDF snapshot rotated mid-flight rejects, no credential. Wrong-purpose intent cancelled. Worker retry backs off at 30 s and 60 s then fails. Ambiguous result and late acceptance remain UNKNOWN. Seeded expired SENDING models a dead worker and reconciling worker avoids a second SMTP invocation.
- One earlier SMTP integration run observed UNKNOWN. Final repeated runs passed after raising loopback timeouts within the 30 s lease. Cause of the one-off SMTP uncertainty was not established. UNKNOWN deliberately never requeues. Worker recovery proof used a durable expired lease fixture, not a process-kill exercise.
- Runtime roles are enforced with SET LOCAL ROLE in the disposable Compose DB. Local app keys are configured separately and the worker sends through a loopback sink. In-memory admission quotas reset on restart. KDF admits two simultaneous hashes and immediately rejects overflow with generic 503. Public release, deployed secret custody and actual browser remain outside the observed scope.

### Working-tree file digests (SHA-256, LF)

- apps/api/src/modules/iam/registration/registration-router.ts 4b0d2cb77b6e44be2e6b57c7dd1ee552564d28bd0b9e3fe5751a5f026c8e86b5
- apps/api/src/modules/iam/registration/complete-email-proof.ts bf7c844a38b3868b61fd94318763e273cebe7368a5fb7d72e5ab799eb51c645f
- apps/api/src/modules/notifications/registration-mail-worker.ts bf06953a1190013a3f1bf9f84302519a7f4397ba7d254b947c80be096009a335
- apps/api/test/p01b.test.mjs 61c3d425879c64926163745c47b28de9d84659734cd900f905ce1f986b8f016d
- apps/api/migrations/002_registration_grants.sql dcfd071df3bf8c76a3f0f7464d3f3f00d300f54b15faacea1a8206187c0af43e

## S01/S02 Stitch handoff scope

See the canonical registration and verification screen specs. S01 accepts email and displayName. S02 accepts email, eight-digit code, fresh displayName and password. Password confirmation stays in the form. Resend accepts email, shows generic acceptance and treats cooldown as a retry state. Completion requires the current browser cookie. Show loading, invalid/expired/blocked state and VERIFIED on 200. Keep Login disabled or omitted until an actual login route exists. Use the local Mailpit journey and test Secure cookie behavior under trusted local HTTPS after design approval.

Next backend scope: F01-02 login and TOTP under P01c. Browser proof and UI remain open.
