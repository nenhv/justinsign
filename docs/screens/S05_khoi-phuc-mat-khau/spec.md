# S05 — Khôi phục mật khẩu

> D05: UI pattern retained; only active S01 operation IDs in current OpenAPI are contract candidates. Future regions/endpoints are roadmap illustrations, not frozen implementation.

**Status:** D04 PROPOSED, NOT_RENDERED, not READY_FOR_IMPLEMENTATION. **Route:** /recover. Frontend only, not API route.

**Actor:** Visitor

**Purpose:** Yêu cầu khôi phục mật khẩu và hoàn tất token; không tự vô hiệu MFA.

**Phase:** - **P1:** ["F01-03"]

**Related features:** [F01-03](../../features/F01-03_khoi-phuc-mat-khau-quan-ly-credential/technical-spec.md)

**Related workflows:** [WF-02](../../flows/WF-02_dang-nhap-mfa-m01-m02.md), [WF-23](../../flows/WF-23_tai-khoan-phien-m01-m02.md)

## Permissions and access boundary

- startPasswordReset: public.reset; Visitor
- completePasswordReset: public.reset; Visitor

## Layout regions / components

- Auth shell
- Request mode email + CTA gửi
- Reset mode mật khẩu mới/confirm + token transient
- generic confirmation, link S03

## ASCII wireframe

```text

[Khôi phục]
[Email] [Gửi hướng dẫn]
--- hoặc ---
[Mật khẩu mới] [Xác nhận] [Đặt lại]

```

## Data inventory

- {"field": "status", "origin": "startPasswordReset; chỉ projection DTO được phép"}
- {"field": "status/next", "origin": "completePasswordReset; chỉ projection DTO được phép"}
- {"field": "screen state, focus, pending action, validation, filters; không thay domain state", "origin": "UI transient"}

## Browser API mapping — current S01 only
No mounted contract for this roadmap screen. Define minimal API at relevant slice; previous D04 candidates in historical snapshot.

## Interactions

- Request email nhận generic ACCEPTED, không báo account
- Reset link đưa token transient; xóa URL nếu được, completePasswordReset → LOGIN
- CTA quay login

## Form validation and state guards

- Email max320, newPassword 15–128, local confirm
- token 32–256, hết hạn/single-use do server; không kích hoạt account disabled

## States

- **loading:** Đang gửi/lưu
- **empty:** Chưa nhập email
- **error:** Token invalid hoặc expired/reused, generic
- **success:** Đã nhận yêu cầu hoặc password updated
- **disabled:** Pending/invalid
- **conditional:** Reset mode chỉ khi token có mặt

## Responsive behavior

Mobile one-column, ngăn card overflow.

## Accessibility

Autocomplete new-password, help/error tied to fields; focus heading after mode change.

## Security surface

- Không log token/email; no-store; session revocation enforced backend; không coi reset là signing authorization.

## Review amendments / unresolved decisions

No screen-specific review override; shared D03 review/gates apply.

## Acceptance criteria (proposed, NOT_RUN)

- UIAC-S05-01: Generic ACK đồng nhất tồn tại/không tồn tại — NOT_RUN

- UIAC-S05-02: Token dùng lại không thành công — NOT_RUN

- UIAC-S05-03: P0 không hiển thị recover route nếu chưa triển khai. — NOT_RUN

## Source basis (static, observation, proposed)

- Tài liệu chính thức DocuSign eSignature: https://www.docusign.com/products/electronic-signature/features (khảo sát tính năng, không xác nhận UI live).
- D03 screens/S05_khoi-phuc-mat-khau/spec.md và registry API/feature; wireframe đề xuất TrustSign, chưa triển khai/test.

## OPEN / scope notes

- P1 only. OPEN: cơ chế token URL stripping và expiry UX cần chốt.
- F01-03 → startPasswordReset, completePasswordReset

No claim actual UI rendered or tested, no Stitch call. D04 design tokens [canonical JSON](../../system/design-tokens.json).
