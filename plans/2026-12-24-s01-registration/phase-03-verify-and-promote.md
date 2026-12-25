# Phase 03 — Grouped screen brief, integration, manual proof and promotion

Status NOT_RUN · B3/B4 · [Plan](plan.md) · [Stitch workflow](../../docs/system/stitch-workflow.md) · [Implementation status](../../docs/system/implementation-status.md).

## 03-01 B3 — Actual-API screen handoff

Ghép từng vùng với API thật đang mở. Bắt đầu từ S01/S02, không đợi login. Chỉ đọc vùng cần làm.
- [S01 registration](../../docs/screens/S01_dang-ky/spec.md) + [S02 verify](../../docs/screens/S02_xac-minh-email/spec.md): email/name only before proof; own OTP/current browser and fresh password/name after mail; generic acknowledgement/errors/resend/expired/lost context, success state independent of login.
- [S03 login](../../docs/screens/S03_dang-nhap/spec.md) and [S04 MFA challenge](../../docs/screens/S04_mfa-challenge/spec.md): actual password or preauth flow, 6 digits TOTP only for login challenge, no authenticated session before MFA.
- [S09 current account/security](../../docs/screens/S09_tai-khoan-bao-mat/spec.md): minimal live-session snapshot and enrollment/confirm with actual one-time provisioning URI, own-session rows/revoke/current vs all logout, no certificate or tenant role/actions.

Dùng `python scripts/feature-context.py F01-01 --stitch` để lấy brief từ spec S01/S02. Đối chiếu trường và lỗi với API, chốt bố cục trước khi ghép React. Nếu thiếu export thì dùng token đã chọn để chạy thử. Nên duyệt phiên bản giao diện khi nghiệm thu.

## 03-02 B4 — Implement FE and user manual proof

For the first flow add `apps/web` npm workspace in same lockfile (React + TS + Vite + Tailwind + shadcn/ui + Lucide React; simple route handling, React Router if needed for actual route/navigation; no state library/template library if local hooks suffice). Page→feature component/hook→typed API transport; shared UI primitives and DESIGN tokens. Follow [frontend conventions](../../docs/system/engineering.md#frontend) with `pages/auth/`, `components/ui/`, `components/auth/`, `hooks/auth/`, `apis/` and `routes/layouts/`. Create only active files, never duplicate page trees. Same-origin API integration, exact cookies/CSRF/Origin, no localStorage/sessionStorage secret persistence, no direct backend DB. For registration use a trusted HTTPS origin with same-origin /api/v1 and local Mailpit. Show success without a login link until that route works. Nên installs and starts services. Hand off the actual command and URL. Run the flow, then use available Playwright with synthetic data and run relevant tests/build. Review design before acceptance.

Actual browser-dependent P01b/P01c proof is mandatory where applicable: use first-party trusted HTTPS local origin with real Secure cookies, no loosening flags, insecure bypass or fabricated approval. Use approved local trusted development certificate/origin or record blocker; don't treat HTTP jar acceptance as real browser cookie proof. Use isolated Playwright contexts or real manual browser checks on synthetic accounts. Do not save sensitive artifacts.

1. Open actual register page, receive local Mailpit code, attempt verify from separate browser/context without matching registration cookie → denied; explicit resend in correct browser invalidates old code/nonce, correct proof with fresh password creates one account/OWNER and success without automatic session/cert. Check Secure/HttpOnly/SameSite=Strict/Path=/ and no Domain, OTP/nonce never in URL/storage, generic status on duplicate.
2. Login with correct password, live self snapshot after hard reload, wrong login generic denial. Enroll with reauth via temporary provisioning (don't share seed or screenshot). Existing session invalidated/rotated after activation. Login now requires actual password-bound preauth cookie; copied locator or wrong browser denies, correct 6-digit current TOTP yields proper MFA session/CSRF cookie and clears preauth. Replay denied.
3. Same-origin authorized own session list works; missing/incorrect CSRF or mismatched Origin denied and no state change. In two separate sessions revoke one, next protected call in revoked browser denied; other session stays allowed. Logout current/all actual response, refresh reflects live session, 503 does not silently claim logged out. No access to unsupported workspace/signing route. 
4. Compare actual forms/layout/keyboard/error states against approved design. Report observed pass/fail/deviation, no required screenshot or credential capture. If user hasn't manually verified a claim, keep it NOT_RUN with evidence status UNKNOWN. The agent must not generate fake user approval.

## 03-03 Promote only verified scope

1. Reconcile actual source file/symbol/version, route/DTO/guards, migration inventory, typed direct-intent binding, lock/rollback/fence, AC→test and P01a/b/c evidence (including actual browser-specific observations) against canonical contract. No repeated full audit: targeted discrepancies, retained earlier proof still valid unless affected change.
2. Mark BE and UI/manual statuses separately in existing manifest/worklist and journal. Do not mark whole feature or S01 complete until all current mandatory scoped claims pass; deferred AC-F01-02-04 and future M03/M14/M18 scope stay NOT_RUN. Missing real server/browser proof means exactly that subclaim BLOCKED/NOT_RUN.
3. Refresh impacted projection/validation: `python scripts/docs-index.py`, `python scripts/docs-index.py --check`, `python scripts/verify-docs.py`. Observe commands; docs checks not app tests. Preserve stable IDs, no schema/API creep. Keep actual safe commands, tool versions, fixtures and expected/observed tests in journal. 
4. Next backend group S02 only after required verified dependencies and a bounded next exact physical plan; no future physical contract frozen now. Public internet/production release remains separate security proof (shared admission, role/secret protection and actual provider configuration). 

- Real affected backend proofs and actual user manual claims, no invented PASS or screenshot evidence.
- No unexpected schema/API drift, no new future table; verified only applicable scope.
- Approved actual FE visual/integration and negative paths reviewed, pending limitations explicit.
- Living docs and current work focus updated. Stop, no commit/push/stage/reset.

