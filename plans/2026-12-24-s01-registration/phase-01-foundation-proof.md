# Phase 01 — Setup greenfield and prove the DB foundation

Status SETUP_VERIFIED · B0/B1 and P01a verified. See the [foundation journal](../../docs/journals/2026-12-25-s01-foundation.md).

[Plan](plan.md) · [schema](../../docs/system/database-schema.md) · [schema registry](../../docs/system/schema-registry.json) · [IAM](../../docs/system/iam-account-delivery.md) · [P01](../../docs/system/vertical-slices.md) · [API](../../docs/system/openapi.yaml).

## 01-00 B0 — one local project and minimal runtime

Start at the new root containing AGENTS, ARCHITECTURE, docs and plans. Verify path and git status if it is a repo; if source or populated app DB already exists, stop and reconcile instead of deleting it. No import of the old code/database or package-lock. Do not reset WSL, unregister distro, delete VHDX, volumes, existing database or staged files.

**Selected candidate stack and dependency budget:**

| Need | Workspace choices by scope |
|---|---|
| Runtime and module/package manager | Node.js maintained LTS (verify installed version at setup), npm workspaces, one root `package-lock.json`, private root and `apps/api`. Strict TypeScript, use one module convention and one consistent TS config. Do not add monorepo build tooling for one backend. |
| HTTP | Express 5, strict wire validation per [engineering](../../docs/system/engineering.md#express-5-adapter), explicit cookies/Origin/CSRF/auth and Problem handling. |
| PostgreSQL | PostgreSQL 18, `pg` Pool/client, a single `apps/api/scripts/migrate.mjs` runner and ledger outside the business tables. Same client across owner commands. |
| Password/crypto | Node crypto CSPRNG, SHA-256/HMAC constant-time equality, real Argon2id via `argon2`; bounded KDF admission. No weaker fallback on platform installation failure. MFA at F01-02: one maintained TOTP package (e.g. `otplib`), pin actual API/version, known vector/counter tests; separate dev-only synthetic secret adapter, production custody gate remains NOT_RUN. |
| Mail | `nodemailer` SMTP and Mailpit local sink only; worker runs as one typed-intent poller in same app or one explicit process entrypoint. No broker, Redis, independent event relay, second notification DB or public worker route. |
| Build/test | Strict TypeScript, ESLint, Node native TS and `node:test` in `apps/api/test/*.test.mjs` with real loopback HTTP. No browser automation. FE deps only at B4. |

Agent prepares minimal manifests with compatible pinned dependencies and exact PowerShell command; Nên executes dependency installation (initial npm install, npm ci only if appropriate and lockfile already exists), and starts native PG/Mailpit or chosen Compose if needed. Do not automatically install/upgrade or touch existing DB. Verify tool versions and availability after Nên confirms. Root lockfile is authority. Record actual node/npm/PG/Mailpit versions. No secrets committed: ignored `.env`, safe placeholders in `.env.example`, validate env at startup (DB URL, approved first-party Origin, SMTP sink, separate registration derivation/verifier/CSRF and factor secret references). Keep OTP/cookie/password/seed/private details out of logs/error traces. Local synthetic secret adapter proves call-path/invariants, not production isolation.

Docker Compose is the reproducible local infrastructure target. Existing isolated native PostgreSQL and Mailpit on loopback are sufficient for local proof. Nên starts the chosen services. If Docker selected, observe actual Server/context/service status; never force new distro. Read loopback ports from Compose (fixture PG 55432, SMTP 11025, Mailpit web 18025); no production mail or public DB/SMTP/Mailpit. Test addresses and all fixture data synthetic. Check PG query `SELECT 1` against chosen **new** DB plus actual SMTP sink; startup failure/port conflict is blocker, never substitute mock PASS.

Source đã quan sát ở B0/B1 gồm root workspace và lockfile, `apps/api/{package.json,tsconfig.json}`, `src/app.ts`, `src/server.ts`, `migrations/001_s01.sql`, `scripts/migrate.mjs`, `scripts/fixture.mjs` và `test/p01a.test.mjs` trong apps/api. Mốc sau dùng [cây chuẩn](../../ARCHITECTURE.md#cấu-trúc-source-chuẩn), [backend](../../docs/system/engineering.md#backend) và [mapping F01-01](../../docs/system/engineering.md#mapping-refactor). Không tạo trước module hoặc apps/web.

Use [existing root scripts](../../package.json) and [API scripts](../../apps/api/package.json) for dev, typecheck, build, lint, migration and targeted tests. [Test mapping](../../docs/system/engineering.md#kiểm-thử). Startup checks DB readiness and required config. Keep the isolated fixture guard, no placeholder routes or broad test runs.

B0 success: actual package-lock/toolchain; typecheck/build/lint/tests or precise blocker; real PG/Mailpit availability, fixture isolation. A working package install or Docker client is not DB/SMTP proof.

## 01-01 B1 — P01a isolated schema and authority proof

1. Use only the 10-table greenfield S01 candidate schema/registry. No separate materialized outbox/event table, no intent event_id; the typed ACCOUNT delivery intent is the only queued delivery row and binds exact email challenge/account; attempts remain separately durable. Register transaction creates user + challenge + intent + audit with no credential/workspace/session before proof. Do not pre-create future domains.
2. Implement exact versioned DDL from the selected candidate. Test actual pg_catalog/constraints, order and rollback/reapply in a distinct synthetic test DB (explicit allowlisted test DB name, no production/reset/destroy). One migration authority; DDL privileges separate from restricted app/worker use; document any migration ledger explicitly. No dropping a populated schema. Keep DB/runtime versions and actual migration filename/hash.
3. Prove exact composite same-account challenge binding and nonnullable scope link intent→attempt; reject mismatched user and challenge/scope in PostgreSQL. An otherwise valid LOGIN_MFA row belonging to the same user is not excluded by that FK. Test the purpose guard in the P01b owner and worker; workspace_id NULL per ACCOUNT delivery; partial unique slots, attempt/fence state, audit actor and row-local checks as in contract, app/worker audit UPDATE/DELETE denied. Test no future FK/table or step-up table, no event_id or duplicate queue, no phantom workspace-dependent mail before account activation. Use representative synthetic rows with both successful insertion and rejection; constraint failure must be observed, not inferred from SQL.
4. Run migrations forward, targeted SQL integration constraints/negative cases and reversible rollback/reapply; schema count, FK/index count, table ownership, migration ledger distinguished. Check previous transaction rollback leaves no partial state. Store exact command/test output redacted, scoped P01a result. No SQLite substitute and no fabricated test counts.
5. Set up reusable fixture support for actual P01b/P01c: isolated schema/DB lifecycle, distinct Mailpit recipients/inbox query, real loopback HTTP app listener, injected clock/SMTP fault hook for targeted negatives, actual DB state observations. Use real server UTC after waits/locks in clock tests. No mock DB/auth, no new fixture route in product, no full browser UI here. Keep same owner code in Phase02; avoid duplicated throwaway implementation.

## 01 checkpoint evidence

- B0 real startup and reachable local dependencies, pinned versions and scripts.
- P01a scoped migration/constraints/authz/rollback results on actual PostgreSQL.
- Fixture tooling real and bounded; no credentials, OTP, seed or session in journal/log.
- P01b/P01c belong to Phase02, check the roadmap for current scope; no fake gate PASS.
- Run actual `python scripts/docs-index.py --check` and `python scripts/verify-docs.py` if prerequisites present. These are docs checks, not app tests.

Report exact blocker, command, version, target fixture, expected/observed, actual file/symbol/result. Do not open unrelated feature, UI or browser. Do not stage/commit/push.

## Synthetic observations for rank 00

| ID | Prerequisite and target | Expected observation |
|---|---|---|
| B0-01 | Confirm new root. Prepare root and apps/api manifests, typed config, ignored secret placeholders, app.ts and server.ts without domain routes. | Nên installs and starts isolated PG and Mailpit. Record lockfile, versions, build, typecheck, listener startup/shutdown and failed config. No HTTP operation mounted yet. |
| B1-01 | B0-01, apps/api/migrations and apps/api/test/p01a.test.mjs. Migrate allowlisted test DB and inspect pg_catalog as migration and runtime roles. | Ten business tables, 138 columns and 12 simple + 3 composite FKs, documented unique predicates and required checks. One ledger separate. Test rollback/reapply on empty isolated fixture. |
| B1-02 | B1-01, synthetic users A and B, each with session and challenge. Swap A/B enrollment session, challenge and intent scope. Try null account or nonce, invalid active factor, duplicate email, active slot and SENDING fence. | SQLSTATE 23503 for isolated FK mismatch, 23505 for unique violation, 23514 or 23502 for the exact check/null guard. Use otherwise valid rows and assert the intended constraint, not any error. |
| B1-03 | B1-01, app/worker roles. Forge audit actor, UPDATE/DELETE history or rewrite worker target. Abort a multi-row fixture before commit. | Actor CHECK rejects forged row, role denies forbidden writes, second connection observes no partial commit. Record P01a independently from later P01b actual issuance. |

## Commands for the prepared Compose fixture

Dùng [hướng dẫn chạy tại root](../../docs/run.md) cho cấu hình, dependency, PostgreSQL, Mailpit và API.

Chỉ khi thực hiện proof rollback B1 trên DB fixture trống đã xác minh, dừng worker và ứng dụng trước khi chạy từng lệnh. Dừng ngay nếu có lỗi. Tuyệt đối không dùng với DB đã có tài khoản hoặc dữ liệu.

```powershell
npm.cmd run db:migrate
npm.cmd run test:p01a
npm.cmd run db:rollback
npm.cmd run db:migrate
npm.cmd run test:p01a
```

Ledger `public.trustsign_migrations` tách khỏi mười bảng nghiệp vụ. Dùng [runner](../../apps/api/scripts/migrate.mjs) duy nhất. Kết quả rollback/reapply chỉ áp dụng trên fixture đã chạy.
