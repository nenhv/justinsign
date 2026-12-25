# S01 — Đăng ký

**Route:** `/register` (frontend only). **Actor:** Visitor chưa có session. **Feature IDs:** F01-01.

**Specification:** SPEC_READY. **Design:** DESIGN_DRAFT. **Implementation:** UI_PENDING. **Verification:** NOT_RUN.

**Purpose:** Khởi tạo yêu cầu email ownership, chưa đặt credential hay chứng minh danh tính pháp lý.

**User journey:** S00 → S01 → S02 → S03/S04 → S09; S06 workspace later

## Context and mapping

- [Canonical design tokens](../../system/design-tokens.json); [design workflow](../../system/stitch-workflow.md).

- [Bản tham chiếu đã loại dữ liệu mẫu](../../../design/screens/S01/README.md), chờ duyệt hình ảnh.

- [RegistrationPage](../../../apps/web/src/pages/auth/RegistrationPage.tsx) · [UI handoff](../../features/F01-01_dang-ky-va-xac-minh-email-bang-otp/technical-spec.md#ui-handoff) · [Journal](../../journals/2026-12-25-s01-registration-ui.md).

- [Canonical current API](../../system/openapi.yaml) (+ /api/v1 base); active operation IDs: registerAccount.

- Features/workflows: F01-01; WF-01. [Feature context manifest](../../generated/feature-context-manifest.json).

## Current API projection (canonical OpenAPI controls exact schema)

| Operation | Method / path | Request fields | Response fields |
|---|---|---|---|
| registerAccount | POST /auth/register | email, displayName | status, next |

No fields implied by UI only. Server handles exact status, header/cookie, security and validation. See [current API](../../system/openapi.yaml).

## Layout and controls

- Public auth shell: wordmark, heading, step 1/3 “Email”.
- Tên hiển thị tạm và email; KHÔNG có mật khẩu/confirm ở bước này.
- CTA “Gửi mã xác minh”. Chỉ hiện link Đăng nhập và Trang chủ khi route đích đã chạy.

```text
[TrustSign]  1 Email > 2 Mã > 3 Mật khẩu
[Tên hiển thị] [Email]
[Gửi mã xác minh]
```

## Access and permissions

- registerAccount: public.register; Visitor

Server guards authoritative; no private data or controls from guessed route.

## Interactions and data flow

- Submit local form → registerAccount {email,displayName}; nhận ACK chung (ACCEPTED/VERIFY_EMAIL), không khẳng định mail đã gửi hay account có thật. Sang S02 giữ email và tên trong memory form state.
- Registration browser cookie __Host-ts-register do server cấp; JS không đọc cookie. Browser context mất: thực hiện resend từ browser hiện tại hoặc qua S01; không cố khôi phục cookie.
- Email/name chưa xác minh; thay đổi email đi qua S01, clear OTP/password context. Có session hợp lệ theo guard thực tế thì tới minimal account shell S09, không S06 workspace chưa có contract.

## Validation and guards

- Email max 254; tên displayName 1–120 theo schema; trim/reject whitespace-only; server normalization authoritative; field required.
- Không gửi password, confirm hay consent ký; không check account tồn tại từ UI.

## UI states

- **loading:** Đang gửi yêu cầu, khóa double submit.
- **empty:** Form blank, labels và ví dụ email synthetic.
- **error:** Thông báo chung, field lỗi/rate limit/network; không nói account tồn tại.
- **success:** ACK chung → S02, không báo đã gửi mail nếu chưa có xác nhận delivery.
- **disabled:** Field invalid hoặc đang submit.
- **conditional:** Session active chỉ redirect theo server-confirmed state; không bypass guard.

## Responsive / accessibility

Form max 440px một cột, mobile CTA theo flow, no decoration dependency. Dùng labels, autocomplete name/email; error summary focus; nút submit có accessible name.

## Security surface

- Không lưu email/password/OTP hoặc cookie vào localStorage; chỉ transient form memory, không query string hay telemetry. TLS exact Origin, browser-bound registration cookie.
- Không tạo session, cert, personal workspace ở bước pending.

## Acceptance and visual verification — NOT_RUN

- UIAC-S01-01: Valid synthetic email gửi request không có mật khẩu; ACK chung sang S02, không phân biệt duplicate. — NOT_RUN
- UIAC-S01-02: Invalid input không gửi request; retry không tạo active credential/session/workspace. — NOT_RUN
- UIAC-S01-03: Keyboard hoàn thành và responsive 390px khi có approved visual. — NOT_RUN

Required browser E2E against actual enabled APIs and live services (for S00 static route no remote API). Compare approved screenshot at 1440px and 390px; capture actual states and deviations. No fake design or test evidence.

## Scope notes

- Điều khoản version/receipt chưa có field; không checkbox giả.
- Email trước, mật khẩu chỉ gửi trong OTP-bound completion; xem F01-01 technical specification và current OpenAPI.

## Evidence/source basis

- Tài liệu chính thức DocuSign eSignature: https://www.docusign.com/products/electronic-signature/features (khảo sát tính năng, không xác nhận UI live). D01 ghi nhận screenshot đăng ký OTP đa bước; không trực tiếp thấy screenshot trong lượt D04. Documenso static verification page https://github.com/documenso/documenso/blob/1af80278910157ec04783552cfeafd2ce017fbad/apps/remix/app/routes/_unauthenticated%2B/verify-email.$token.tsx (loading/expired/already verified; token/link, không khẳng định OTP). Naive OTP UX là proposed.
- Xem [điều kiện chạy HTTPS](../../run.md#https-đăng-ký) trước khi kiểm tra trình duyệt.

Technical API validation: ASCII mailbox max254, exact local-case preserved and domain normalized server-side; no provider alias folding. Generic ACK does not prove email delivered. [IAM protocol](../../system/iam-account-delivery.md).

## Stitch F01-01

Khách tạo tài khoản. Auth Page hai cột tối đa 880px, bên trái là form tối đa 440px, bên phải là illustration tài liệu. Mobile chỉ giữ form. Bộ đếm 1/3 bên trái, logo TrustSign nhỏ dẫn về trang chủ bên phải. Minh họa thẻ hợp đồng với vùng ký vàng. Nút chính ở cuối form. Heading “Tạo tài khoản”. Text Field “Tên hiển thị” 1–120 ký tự và Email Input “Email” tối đa 254 ký tự ASCII, cả hai bắt buộc. Primary Button “Gửi mã xác minh”. Có trạng thái trống, Inline Error, đang gửi khóa nút và quá nhiều yêu cầu. Chấp nhận yêu cầu thì chuyển sang bước mã, không khẳng định email đã tới. Không có mật khẩu, checkbox nhận tin, thông tin công ty hay đăng nhập ở đây.
