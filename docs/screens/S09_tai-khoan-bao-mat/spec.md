# S09 — Tài khoản & bảo mật

**Route:** `/settings/security` (frontend only). **Actor:** Authenticated account self. **Feature IDs:** F01-02, F01-03, F01-04, F01-05, F02-03.

**Specification:** SPEC_READY (candidate; technical gates/visual approval pending). **Design:** NOT_DESIGNED. **Implementation:** UNKNOWN_NOT_INSPECTED. **Verification:** NOT_RUN.

**Purpose:** Minimal account-only shell in current S01; live MFA setup via F01-02, sessions and logout via F01-04. No workspace discovery or general settings.

**User journey:** S00 → S01 → S02 → S03/S04 → S09; S06 workspace later

## Context and mapping

- [Canonical design tokens](../../system/design-tokens.json); [design workflow](../../system/stitch-workflow.md).

- Proposed screenshot/export directory: `design/screens/S09/`; **no approved design / export exists in this package.**

- Proposed frontend source: `apps/web/src/pages/auth/AccountSecurityPage.tsx`; verify local checkout first; no observed real source path.

- [Canonical current API](../../system/openapi.yaml) (+ /api/v1 base); active operation IDs: beginMfaEnrollment, confirmMfaEnrollment, getAccountSessions, revokeAccountSession, logout.

- Features/workflows: F01-02, F01-03, F01-04, F01-05, F02-03; WF-02, WF-09, WF-23, WF-26, WF-34. [Feature context manifest](../../generated/feature-context-manifest.json).

## Current API projection (canonical OpenAPI controls exact schema)

| Operation | Method / path | Request fields | Response fields |
|---|---|---|---|
| beginMfaEnrollment | POST /auth/mfa/enrollment | currentPassword | factorId, provisioningUri, expiresAt |
| confirmMfaEnrollment | POST /auth/mfa/enrollment/{factorId}/confirm | code | sessionId, user, authenticationLevel, expiresAt |
| getAccountSessions | GET /auth/sessions | — | user, currentSession, mfaEnrolled, items, nextCursor |
| revokeAccountSession | DELETE /auth/sessions/{sessionId} | — | status |
| logout | POST /auth/logout | all | status |

No fields implied by UI only. Server handles exact status, header/cookie, security and validation. See [current API](../../system/openapi.yaml).

## Layout and controls

- Account shell header: TrustSign, title Tài khoản & bảo mật, live user projection where supplied. No workspaces, document counts, organization nav.
- F01-02 MFA setup region: prompt reauthentication; transient QR/secret and 6-digit confirm only when actual begin endpoint succeeds. MFA status boolean from live mfaEnrolled; show setup only if false; no factor ID/secret/inventory.
- F01-04 sessions DataTable with current marker from actual DTO; revoke confirmation and logout. Do not show working controls until corresponding feature ready.
- Recovery/reset/disable/rotate/federation/step-up for future slices, not active.

```text
[TrustSign] [Tài khoản & bảo mật]
[Thiết lập MFA]
[Phiên đăng nhập] [Thu hồi] [Đăng xuất] (F01-04 only)
No workspace sidebar/metrics.
```

## Access and permissions

- beginMfaEnrollment: self.mfa.enroll; Account self
- confirmMfaEnrollment: self.mfa.enroll; Account self
- getAccountSessions: self.session.read; Account self
- revokeAccountSession: self.session.revoke; Account self
- logout: self.session.revoke; Account self

Server guards authoritative; no private data or controls from guessed route.

## Interactions and data flow

- Begin enrollment with active session + fresh password reauth per contract, exact Origin and CSRF; show returned provisioning only transient; confirm valid six-digit TOTP → updated actual session; clear provisioning secret.
- List sessions F01-04; use returned items only. Confirm revoke; refresh from API; current session revoke/logout → S03 only on server outcome, clear app cache. Ambiguous network show unknown/recheck rather than success.
- On every entry/reload validate live getAccountSessions with server cookie. Implement the minimal scoped read guard with F01-02 route before exposing shell; full list/revoke/logout UX is F01-04. Any 401/denied/expired/revoked response clears stale identity and goes S03, not cached user/sessionId.

## Validation and guards

- Use current S01 API only. No factor inventory/disable or password reset until designed; no fake verified badges.
- TOTP exactly six digits; ownership/expiry/auth version/session binding server authoritative. Session mutation requires live cookie, exact Origin and signed session-bound CSRF.

## UI states

- **loading:** Actual session list loading or enrollment pending; no synthetic rows.
- **empty:** No additional sessions; MFA not depicted as enrolled unless confirmed.
- **error:** Credential/expiry/revoke or network denial; clear transient secrets; re-auth on 401.
- **success:** Only confirmed enrollment or mutation; refetch authorized projection.
- **disabled:** Pending or feature not yet implemented (prefer hide inactive control).
- **conditional:** Only F01-02 MFA and F01-04 session/logout regions; other tabs omitted.

## Responsive / accessibility

Mobile session cards, QR scales for actual enrollment only; no recovery display. QR has readable accessible text/manual setup, secret not auto-announced; clear/close button; dialog focus restoration; session current marker text.

## Security surface

- No provisioning URI/secret/TOTP/password/cookie logs or localStorage; clipboard only user explicit. No signing proof, private key or signing consent.
- Cookie-authenticated server projection with actual authorization; sessionId metadata never bearer.

## Acceptance and visual verification — NOT_RUN

- UIAC-S09-01: Live getAccountSessions guard on entry/refresh denies unauthenticated user. MFA becomes active only after valid server confirm, no secret persisted; wrong/expired denied. — NOT_RUN
- UIAC-S09-02: After F01-04: other/current revoke and logout invalidate server session; UI re-fetch/return S03, no stale private data. — NOT_RUN
- UIAC-S09-03: Recovery/step-up/factor disable/federation absent in current S01; no signing authority. Keyboard/dialog focus and 390px sessions list. — NOT_RUN

Required browser E2E against actual enabled APIs and live services (for S00 static route no remote API). Compare approved screenshot at 1440px and 390px; capture actual states and deviations. No fake design or test evidence.

## Scope notes

- UI-REV-04 factor inventory/disable and password change remain future, no fake status.
- During F01-02 implement only minimal shell and MFA setup; F01-04 adds live session list/revoke/logout before completion of S01 delivery.

## Evidence/source basis

- Tài liệu chính thức DocuSign eSignature: https://www.docusign.com/products/electronic-signature/features (khảo sát tính năng, không xác nhận UI live).
- D03 screens/S09_tai-khoan-bao-mat/spec.md và registry API/feature; wireframe đề xuất TrustSign, chưa triển khai/test.

### S01 live state refinement
Full reload: GET /auth/sessions returns authorized user,currentSession,mfaEnrolled,items,nextCursor. Current session independent of page cursor; account shell uses returned user and MFA flag, no cached identity. Setup may be shown only when mfaEnrolled is false. For 503 hide protected content and display retry, not "logged out"; for 401 clear and reauth. Five eligible wrong enrollment confirmations revoke pending factor, 429 optional Retry-After; restart after quota only, no silent seed regeneration. Hard-reload/pagination and quota cases NOT_RUN.

## User-provided AdminView reference (visual only, NOT_EXECUTED)
[Exact TSX source and adaptation map](../S10_to-chuc-thanh-vien/admin-reference.md). Nguồn có header/card/list/form layout, nhưng AdminView không phải màn hình account security hiện tại. S01 chỉ exact live MFA/session/logout contract; không profile/team/invite/billing/reset/stamp. Mượn visual patterns khi design approved; không thêm operation.
