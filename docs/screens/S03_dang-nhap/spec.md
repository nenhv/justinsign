# S03 — Đăng nhập

**Route:** `/login` (frontend only). **Actor:** Visitor / khách từ signing invite. **Feature IDs:** F01-01, F01-02, F01-05.

**Specification:** SPEC_READY (candidate; technical gates/visual approval pending). **Design:** NOT_DESIGNED. **Implementation:** UNKNOWN_NOT_INSPECTED. **Verification:** NOT_RUN.

**Purpose:** Khởi tạo session đủ điều kiện hoặc pre-auth MFA.

**User journey:** S00 → S01 → S02 → S03/S04 → S09; S06 workspace later

## Context and mapping

- [Canonical design tokens](../../system/design-tokens.json); [design workflow](../../system/stitch-workflow.md).

- Proposed screenshot/export directory: `design/screens/S03/`; **no approved design / export exists in this package.**

- Proposed frontend source: `apps/web/src/pages/auth/SignInPage.tsx`; verify local checkout first; no observed real source path.

- [Canonical current API](../../system/openapi.yaml) (+ /api/v1 base); active operation IDs: loginPassword.

- Features/workflows: F01-01, F01-02, F01-05; WF-01, WF-02, WF-09, WF-34. [Feature context manifest](../../generated/feature-context-manifest.json).

## Current API projection (canonical OpenAPI controls exact schema)

| Operation | Method / path | Request fields | Response fields |
|---|---|---|---|
| loginPassword | POST /auth/login | email, password | sessionId, user, authenticationLevel, expiresAt, challengeId, status |

No fields implied by UI only. Server handles exact status, header/cookie, security and validation. See [current API](../../system/openapi.yaml).

## Layout and controls

- Auth shell, email/password inputs, show/hide, primary Đăng nhập; links S00 and S01.
- Password recovery (P1), SSO (P3) roadmap variants NOT shown until enabled.

```text
[TrustSign] Đăng nhập
[Email]
[Mật khẩu] [eye]
[Đăng nhập]
[Tạo tài khoản] [Trang chủ]
```

## Access and permissions

- loginPassword: public.login; Visitor

Server guards authoritative; no private data or controls from guessed route.

## Interactions and data flow

- Submit loginPassword using exact contract. Established session cookie + success DTO → S09 guarded by live getAccountSessions limited account shell; MFA challenge response → S04 only (no private shell or access). No default S06 workspace until Slice S02 mounted contract.
- Return target must be internal and implemented+authorized; no arbitrary open redirect. SSO/recovery and signing invite variants only at relevant future feature.
- On network/error clear password as appropriate, do not retry password POST silently.

## Validation and guards

- Email max 254, password 15–128 schema; do not normalize password.
- Challenge ID is not credential; keep transient in memory, browser bound HttpOnly preauth cookie.

## UI states

- **loading:** Đang đăng nhập
- **empty:** Form blank
- **error:** Thông báo chung credential/giới hạn hoặc SSO thất bại
- **success:** Live session success → S09; challenge response shape/status → S04. No workspace loaded on pending.
- **disabled:** Submit đang chạy
- **conditional:** No P1 recovery or P3 SSO CTA in current slice.

## Responsive / accessibility

Form centered responsive, return link tránh URL dài. Autocomplete current-password; error summary; keyboard và screen-reader label.

## Security surface

- Never use sessionId as bearer credential (metadata identifier only, if returned); session auth in HttpOnly __Host-ts-session cookie. CSRF signed token bound to live session; sensitive fields never localStorage/telemetry/query.
- Generic credential/denial error, exact Origin. No protected data fetched on MFA pending. Reload guard uses actual server response, not cached presence of a user object.

## Acceptance and visual verification — NOT_RUN

- UIAC-S03-01: MFA pending cannot render private shell; valid server session routes S09, no fake workspace. — NOT_RUN
- UIAC-S03-02: External return URL denied; refresh/expiry or revoked session guarded by server. — NOT_RUN
- UIAC-S03-03: Generic error no account enumeration, keyboard/mobile usable. — NOT_RUN

Required browser E2E against actual enabled APIs and live services (for S00 static route no remote API). Compare approved screenshot at 1440px and 390px; capture actual states and deviations. No fake design or test evidence.

## Scope notes

- P1 password recovery / P3 SSO are deferred.
- S01 auth minimal account shell S09; full workspace overview S06 only after next slice.

## Evidence/source basis

- Tài liệu chính thức DocuSign eSignature: https://www.docusign.com/products/electronic-signature/features (khảo sát tính năng, không xác nhận UI live).
- D03 screens/S03_dang-nhap/spec.md và registry API/feature; wireframe đề xuất TrustSign, chưa triển khai/test.

### S01 response refinement
Direct password login returns PASSWORD and ACTIVE verified self only; pending returns CHALLENGE and challengeId/expiresAt, no auth session. Invalid credentials 401, malformed 422, quota 429, dependency unavailable 503; no fake success/route. See [IAM protocol](../../system/iam-account-delivery.md).

Technical API validation: email normalization is canonical server policy (ASCII local preserved, domain lowercase); public wrong/unknown/credential-blocked all generic 401, uniform admission 429. No client-only account status guesses. [IAM protocol](../../system/iam-account-delivery.md).
