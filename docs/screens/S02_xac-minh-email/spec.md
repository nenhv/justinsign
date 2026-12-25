# S02 — Xác minh email

**Route:** `/register/verify` (frontend only). **Actor:** Visitor pending email. **Feature IDs:** F01-01.

**Specification:** SPEC_READY. **Design:** DESIGN_DRAFT. **Implementation:** UI_PENDING. **Verification:** NOT_RUN.

**Purpose:** Xác nhận email bằng OTP và hoàn tất tài khoản cùng credential trong một transaction; sau đó yêu cầu đăng nhập.

**User journey:** S00 → S01 → S02 → S03/S04 → S09; S06 workspace later

## Context and mapping

- [Canonical design tokens](../../system/design-tokens.json); [design workflow](../../system/stitch-workflow.md).

- [Bản tham chiếu đã loại dữ liệu mẫu](../../../design/screens/S02/README.md), chờ duyệt hình ảnh.

- [RegistrationPage](../../../apps/web/src/pages/auth/RegistrationPage.tsx) · [UI handoff](../../features/F01-01_dang-ky-va-xac-minh-email-bang-otp/technical-spec.md#ui-handoff) · [Journal](../../journals/2026-12-25-s01-registration-ui.md).

- [Canonical current API](../../system/openapi.yaml) (+ /api/v1 base); active operation IDs: resendEmailVerification, verifyEmailProof.

- Features/workflows: F01-01; WF-01. [Feature context manifest](../../generated/feature-context-manifest.json).

## Current API projection (canonical OpenAPI controls exact schema)

| Operation | Method / path | Request fields | Response fields |
|---|---|---|---|
| resendEmailVerification | POST /auth/verification/resend | email | status |
| verifyEmailProof | POST /auth/verification/complete | email, code, password, displayName | status, next |

No fields implied by UI only. Server handles exact status, header/cookie, security and validation. See [current API](../../system/openapi.yaml).

## Layout and controls

- Auth shell steps 2 “Mã” và 3 “Mật khẩu”; cùng S02 route; step 3 là UI staging chưa xác nhận server.
- Masked email từ browser form context; edit email link S01, nếu mất context nhập lại ở resend.
- Step 2 input OTP 8 chữ số (single accessible field, paste/one-time-code), CTA “Tiếp tục”, Gửi lại mã.
- Step 3 tên hiển thị fresh (không tin tên pending), new password + confirm local, show/hide; thông báo “Hoàn tất để xác minh email và tạo tài khoản”; CTA “Hoàn tất đăng ký”.

```text
[TrustSign] 1 Email > 2 Mã > 3 Mật khẩu
Gửi yêu cầu tới n***@example.test [Đổi]
[Mã 8 chữ số] [Tiếp tục] [Gửi lại mã]
State 3: [Tên] [Mật khẩu mới] [Nhập lại] [Hoàn tất đăng ký]
```

## Access and permissions

- resendEmailVerification: public.verifyEmail; Visitor
- verifyEmailProof: public.verifyEmail; Pending account

Server guards authoritative; no private data or controls from guessed route.

## Interactions and data flow

- OTP format hợp lệ -> chuyển state 3 cục bộ, KHÔNG gọi verify hay ghi “đã xác minh”. Giữ code/password transient, không tạo reusable server proof.
- Final POST verifyEmailProof {email,code,password,displayName} + same-browser HttpOnly registration cookie. Server consumes proof + sets fresh credential/name + verifies account + creates personal workspace OWNER atomically; duy nhất VERIFIED/LOGIN mới báo success, clear secrets/context, nếu S03 đã triển khai thì CTA/redirect /login; nếu chưa, giữ success với next-login noninteractive text. Không auto login.
- Gửi lại resendEmailVerification {email} rotates OTP and browser cookie; clear old code/password and return step 2. ACK chung. Mất cookie/context, reload hoặc sai/hết hạn: hướng dẫn resend từ browser này, không dùng proof transferable.
- Đổi email → quay S01, clear toàn bộ code/password/context, cần mã mới. Timeout sau final submit: không tự động replay; giải thích kiểm tra mail/đăng nhập nếu đã hoàn tất hoặc yêu cầu mã mới, generic.

## Validation and guards

- OTP exactly 8 ASCII digits; inputmode numeric, autocomplete one-time-code; paste valid digits.
- Password length 15–128, confirm local only, no trim/transformation of password; fresh displayName max120 (server validates).
- Không dự đoán challenge hợp lệ ở client: exact TTL/attempts/revocation do server quyết định.

## UI states

- **loading:** Đang hoàn tất hoặc gửi lại, disable duplicate; CTA có status text.
- **empty:** Mất transient context: nhập lại email ở resend hoặc quay S01.
- **error:** Generic mã sai/hết hạn/context lost/rate limited; clear secrets khi đổi/rotate/error delivery; không nói duplicate.
- **success:** Server VERIFIED/LOGIN → success “Đăng ký hoàn tất”; next LOGIN. Nếu S03 đã triển khai, CTA/redirect /login. Nếu chưa có route, ghi next-login dạng text noninteractive; không link chết, không auto login.
- **disabled:** Invalid form, đang submit hoặc server rate limit; Retry-After chỉ nếu backend cung cấp, không chế cooldown.
- **conditional:** Step 3 chưa verified; reload mất context quay resend/S01; no fallback from copied OTP alone.

## Responsive / accessibility

Mobile single column, tap targets, mobile keyboard OTP numeric; show password control no forced viewport zoom. Aria-live status, error focus, focus heading đổi step; paste OTP và password manager hỗ trợ; đồng hồ không đọc từng giây.

## Security surface

- Cookie-bound proof+credential atomic; tuyệt đối không có pending password từ bước S01. Không log/telemetry/query/localStorage mã, mật khẩu hoặc cookie; no auth cookie/session on verification.
- Email verified ≠ legal identity ≠ signature authorization. Không tạo cert/key.

## Acceptance and visual verification — NOT_RUN

- UIAC-S02-01: Valid OTP from same registration browser + freshly chosen credential verifies and activates exactly once, then shows confirmed next login; S03 only when route available; invalid/expired/replayed/old/cross-browser OTP cannot activate. — NOT_RUN
- UIAC-S02-02: Lost context or change email clears old secret; resend generic rotates challenge; attacker pending displayName/password never adopted. — NOT_RUN
- UIAC-S02-03: Keyboard+paste and 390px responsive, confirmation mismatch blocks local request; no “verified” styling before final server ACK. — NOT_RUN

Required browser E2E against actual enabled APIs and live services (for S00 static route no remote API). Compare approved screenshot at 1440px and 390px; capture actual states and deviations. No fake design or test evidence.

## Scope notes

- No separate proof endpoint or pre-confirmation boolean; step 2→3 is UI-only; server completion is single-use proof + credential.
- Resend Retry-After only if server sends it; no fake timer.

## Evidence/source basis

- D01 ghi nhận screenshot đăng ký OTP đa bước; không trực tiếp thấy screenshot trong lượt D04. Documenso static verification page https://github.com/documenso/documenso/blob/1af80278910157ec04783552cfeafd2ce017fbad/apps/remix/app/routes/_unauthenticated%2B/verify-email.$token.tsx (loading/expired/already verified; token/link, không khẳng định OTP). Naive OTP UX là proposed. Tài liệu chính thức DocuSign eSignature: https://www.docusign.com/products/electronic-signature/features (khảo sát tính năng, không xác nhận UI live).
- Xem [điều kiện chạy HTTPS](../../run.md#https-đăng-ký) trước khi kiểm tra trình duyệt.

### S01 proof error refinement
Malformed or unbound proof generic 422, matching binding proven expired/conflict only 410/409, invalid Origin 403, quota 429 with optional server Retry-After, dependency unavailable 503. No existence-specific error; no replay on ambiguous success. See [IAM protocol](../../system/iam-account-delivery.md).

## Stitch F01-01

Tiếp tục khung hai cột, mobile chỉ giữ form. Dùng bộ đếm 2/3 và 3/3 ở góc trái. Bên phải minh họa cửa sổ email rồi tài liệu có khóa. Liên kết phụ nằm phía trên nút chính cuối form.
1. “Kiểm tra email” gồm Masked Text, Text Link “Đổi email”, một OTP Input cho phép dán 8 chữ số, Primary Button “Tiếp tục” và Text Button “Gửi lại mã”. Tiếp tục chỉ đổi bước, chưa hiện trạng thái xác minh thành công.
2. “Đặt mật khẩu” gồm Text Field tên hiển thị nhập mới và hai Password Input cho mật khẩu 15–128 ký tự cùng xác nhận. Mỗi ô có Icon Button hiện/ẩn. Inline Error tại ô xác nhận khi không khớp. Primary Button “Hoàn tất đăng ký” kiểm mã và tạo tài khoản cùng lúc.
3. Khi mất ngữ cảnh, nhập lại email để gửi lại hoặc quay về bước một. Khi mã sai hoặc hết hạn, cho nhập lại hoặc yêu cầu mã mới. Có trạng thái đang gửi, quá nhiều yêu cầu và lỗi dịch vụ. Không tự chế đồng hồ đếm ngược.
4. Chỉ sau xác nhận cuối, hiện “Đăng ký hoàn tất” và hướng dẫn đăng nhập bằng chữ. Không có nút dẫn tới trang chưa triển khai, không tự đăng nhập hoặc chuyển vào workspace.
