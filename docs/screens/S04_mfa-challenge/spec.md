# S04 — MFA challenge

**Route:** `/login/challenge` (frontend only). **Actor:** Password-proven pre-auth visitor. **Feature IDs:** F01-02.

**Specification:** SPEC_READY (candidate; technical gates/visual approval pending). **Design:** NOT_DESIGNED. **Implementation:** UNKNOWN_NOT_INSPECTED. **Verification:** NOT_RUN.

**Purpose:** Hoàn thành login MFA, không tái dùng cho consent ký.

**User journey:** S00 → S01 → S02 → S03/S04 → S09; S06 workspace later

## Context and mapping

- [Canonical design tokens](../../system/design-tokens.json); [design workflow](../../system/stitch-workflow.md).

- Proposed screenshot/export directory: `design/screens/S04/`; **no approved design / export exists in this package.**

- Proposed frontend source: `apps/web/src/pages/auth/SignInPage.tsx`; verify local checkout first; no observed real source path.

- [Canonical current API](../../system/openapi.yaml) (+ /api/v1 base); active operation IDs: verifyLoginMfa.

- Features/workflows: F01-02; WF-02, WF-09. [Feature context manifest](../../generated/feature-context-manifest.json).

## Current API projection (canonical OpenAPI controls exact schema)

| Operation | Method / path | Request fields | Response fields |
|---|---|---|---|
| verifyLoginMfa | POST /auth/mfa/challenges/{challengeId}/verify | code | sessionId, user, authenticationLevel, expiresAt |

No fields implied by UI only. Server handles exact status, header/cookie, security and validation. See [current API](../../system/openapi.yaml).

## Layout and controls

- Auth shell, six-digit TOTP input (not email OTP), time hint, Xác minh CTA, Quay lại đăng nhập.
- P1 recovery optional later, no active recovery button.

```text
[MFA đăng nhập]
[Mã TOTP 6 chữ số]
[Xác minh] [Quay lại]
```

## Access and permissions

- verifyLoginMfa: public.completeMfa; Password-proven visitor

Server guards authoritative; no private data or controls from guessed route.

## Interactions and data flow

- Submit live challengeId + TOTP with browser-bound HttpOnly preauth cookie. Server session success → S09 guarded by live getAccountSessions; no AppShell until server confirms.
- Missing/expired context returns S03; reload without memory context must restart login. No recovery or signing proof issued.

## Validation and guards

- TOTP exactly 6 digits; challenge binding/session preauth/expiry/replay counters server verified; no cookie/token/code in query.

## UI states

- **loading:** Đang xác minh
- **empty:** Context chưa có: quay login
- **error:** Mã sai/expired/rate limit, generic
- **success:** Server session auth level MFA → S09 minimal account shell.
- **disabled:** Pending/expired mode
- **conditional:** Recovery mode P1 only; absent active.

## Responsive / accessibility

Mobile inputmode numeric (TOTP), recovery dùng text; one-column. Focus OTP, paste; modal không trap; thông báo role=status.

## Security surface

- Challenge ID alone grants no access; copied challenge with no browser preauth denied; consumed TOTP counter not reusable.
- MFA login does not grant signing proof. No QR/secret here; never log or persist TOTP.

## Acceptance and visual verification — NOT_RUN

- UIAC-S04-01: Invalid/foreign/replayed TOTP fails with no workspace or live session; valid bound TOTP → authenticated S09. — NOT_RUN
- UIAC-S04-02: No P1 recovery control or signing proof from login. — NOT_RUN
- UIAC-S04-03: Expired/lost challenge routes S03; keyboard paste works. — NOT_RUN

Required browser E2E against actual enabled APIs and live services (for S00 static route no remote API). Compare approved screenshot at 1440px and 390px; capture actual states and deviations. No fake design or test evidence.

## Scope notes

- API-08 preauth binding has proposed current contract; still NOT_RUN. Recovery P1 deferred; current login does not create signing consent/authorization.

## Evidence/source basis

- Tài liệu chính thức DocuSign eSignature: https://www.docusign.com/products/electronic-signature/features (khảo sát tính năng, không xác nhận UI live).
- D03 screens/S04_mfa-challenge/spec.md và registry API/feature; wireframe đề xuất TrustSign, chưa triển khai/test.

### S01 response refinement
TOTP verification returns MFA only. Generic 401 wrong browser/code; 422 malformed, 410 only proven bound expiry, 429 quota (cross-challenge account budget), 503 dependency failure. Do not retry old challenge or create app session before committed response. See [IAM protocol](../../system/iam-account-delivery.md).
