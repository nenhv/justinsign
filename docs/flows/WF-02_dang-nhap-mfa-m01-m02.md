# WF-02 — Đăng nhập & MFA / M01,M02

> D05: business workflow retained. Future physical API/table names, if shown, are historical examples; freeze contracts only at slice activation.

**Feature links:** [F01-02](../features/F01-02_dang-nhap-va-mfa-totp/technical-spec.md), [F01-03](../features/F01-03_khoi-phuc-mat-khau-quan-ly-credential/technical-spec.md), [F01-04](../features/F01-04_quan-ly-phien-dang-nhap-va-dang-xuat/technical-spec.md), [F01-05](../features/F01-05_dang-nhap-federated-sso-to-chuc/technical-spec.md)

**Business workflow:**

| WF-02 | Đăng nhập & MFA / M01,M02 | Chủ tài khoản ACTIVE, chưa cần membership | Credential check → challenge bắt buộc nếu có ACTIVE TOTP → session active → Screen S09 account shell (Slice S01), Slice S02 workspace khi có membership hợp lệ | Sai credential/rate limit/reset; revoked session không hành động. (BR-02) |

For transition/state guard, trust boundary and durable consistency see [state design](../system/states.md), [architecture](../system/architecture-detail.md), [canonical business rules](../system/business-rules.md). Slice S01 uses [loginPassword and verifyLoginMfa](../system/api-contract.md#s01-operation-behavior). A CHALLENGE result must never display the account shell. Resolve getAccountSessions on entry. Begin and confirm TOTP enrollment only from that live session.

## D04 related UI (proposed)
- [S03 Đăng nhập](../screens/S03_dang-nhap/spec.md) — /login
- [S04 MFA challenge](../screens/S04_mfa-challenge/spec.md) — /login/challenge
- [S05 Khôi phục mật khẩu](../screens/S05_khoi-phuc-mat-khau/spec.md) — /recover
- [S09 Tài khoản & bảo mật](../screens/S09_tai-khoan-bao-mat/spec.md) — /settings/security
- [S24 Confirm intent & authorization](../screens/S24_confirm-intent-authorization/spec.md) — /sign/:assignmentId/confirm
- [S37 Workspace policies & delegation](../screens/S37_workspace-policies-delegation/spec.md) — /w/:workspaceId/settings/access
Backend is authoritative; UI labels follow state guard; no direct key action or AI sensitive action.

**Race/edge refinement:** user-first lock, recheck credential/auth_version/factor after KDF, per-challenge + account quotas, initial enrollment cap, live self/current MFA projection on reload and expiry/revoke guard per [IAM protocol](../system/iam-account-delivery.md). No signing authority.
