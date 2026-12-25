# WF-01 — Đăng ký & verify email / M01

> D05: business workflow retained. Future physical API/table names, if shown, are historical examples; freeze contracts only at slice activation.

**Feature links:** [F01-01](../features/F01-01_dang-ky-va-xac-minh-email-bang-otp/technical-spec.md)

**Business workflow:**

| WF-01 | Đăng ký & verify email / M01 | GUEST submit email hợp lệ, chưa đăng nhập | Tạo pending account (chưa có password credential) → gửi OTP → nhập mã, tên và mật khẩu mới → proof+credential+ACTIVE+PERSONAL/OWNER nguyên tử, không login | Sai/hết hạn hoặc mất cookie → resend có limit, xoay challenge/nonce, chỉ code mới nhất. Đổi email reset client flow; code cũ chỉ gắn email cũ, không xác thực email mới. User chưa verify không đọc tài nguyên. (BR-01) |

For transition/state guard, trust boundary and durable consistency see [state design](../system/states.md), [architecture](../system/architecture-detail.md), [canonical business rules](../system/business-rules.md). S01 uses [registerAccount, resendEmailVerification and verifyEmailProof](../system/api-contract.md#s01-operation-behavior). In cooldown keep the current challenge. Expiry and explicit resend are separate transitions.

## D04 related UI (proposed)
- [S01 Đăng ký](../screens/S01_dang-ky/spec.md) — /register
- [S02 Xác minh email](../screens/S02_xac-minh-email/spec.md) — /register/verify
- [S03 Đăng nhập](../screens/S03_dang-nhap/spec.md) — /login
Backend is authoritative; UI labels follow state guard; no direct key action or AI sensitive action.

**Delivery refinement:** same transaction creates QUEUED typed delivery intent for exact challenge + audit; no PUBLISHED event row or event_id. Only intent worker dispatches. Provider acceptance not proof of account verification. Public unbound verification failure generic 422, durable attempt cap; [IAM protocol](../system/iam-account-delivery.md).
