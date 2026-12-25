# S01 B0/B1

## FOUNDATION_SETUP BE

Revision: Working tree with no HEAD. Migration 001_s01.sql SHA-256 (LF) 03fdc1812bab6b936fd8968930b0d30cb91e3691745653bcf9a15048329c5b99.
Fixture: PostgreSQL 18.1 loopback 55432, trustsign_p01a with fixture marker, app and worker NOLOGIN roles tested with SET ROLE. Mailpit v1.27.0 on loopback SMTP 11025 and HTTP 18025.
Observed: Nên installed dependencies and started both containers. Node 24.11.0 and npm 11.6.1. Typecheck, lint and build exited 0. Built API bound loopback 53000 and GET /auth/register returned 404. Mailpit HTTP info succeeded and SMTP greeted 220. Migration applied, rolled back on empty fixture and reapplied. Both proof runs passed after isolating the wrong-scope attempt fixture from the single-SENDING unique check.
Command: npm.cmd run typecheck, lint, build, db:migrate, test:p01a, db:rollback, db:migrate, test:p01a. Read-only docker compose ps -a confirmed both healthy. Node smoke exercised API, PostgreSQL version, Mailpit HTTP and SMTP.
Gate: P01a PASS. Catalog matched 10 tables and 138 columns plus 12 simple and 3 composite FKs. Real DB rejected duplicate slots, null proof, wrong owner/scope, malformed factor/audit actor and forbidden runtime writes. Observer saw zero synthetic rows after rollback.
Result: PASS

Next: F01-01 scoped registration backend and P01b. Mailpit reachability is B0 evidence. Registration mail delivery, feature and browser assertions remain NOT_RUN.
