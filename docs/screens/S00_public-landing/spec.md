# S00 — Trang chủ TrustSign

**Route:** `/` (frontend only). **Actor:** Visitor (public). **Feature IDs:** (none — PUBLIC_ENTRY only).

**Specification:** SPEC_READY. **Design:** DESIGN_DRAFT. **Implementation:** UI_PENDING. **Verification:** NOT_RUN.

**Purpose:** Giới thiệu đồ án và dẫn người dùng đến đăng ký/đăng nhập.

**User journey:** Public entry → S01/S03

## Context and mapping

- [Canonical design tokens](../../system/design-tokens.json); [design workflow](../../system/stitch-workflow.md).

- [HTML do Nên cung cấp](../../../design/screens/S00/export/landing.html.txt) là bản tham chiếu. Chưa có ảnh duyệt.

- [PublicLayout](../../../apps/web/src/routes/layouts/PublicLayout.tsx) ghép header, nội dung và footer. [LandingPage](../../../apps/web/src/pages/public/LandingPage.tsx) ghép các section S00. [Cách chạy](../../run.md#trang-chủ-công-khai).

- [Canonical current API](../../system/openapi.yaml) (+ /api/v1 base); active operation IDs: none.

- Features/workflows: (none — PUBLIC_ENTRY only); not applicable. [Feature context manifest](../../generated/feature-context-manifest.json).

## Layout and controls

- Public shell: independent TrustSign wordmark, header nav, hero with CTA, concise capability roadmap and footer; no app sidebar.
- Hero: “Ký kết và xác minh tài liệu điện tử” and honest prototype context; primary Tạo tài khoản, secondary Đăng nhập when routes enabled.
- Capability descriptions grouped as planned: tài liệu, ký số PKI nội bộ, xác minh, trợ lý AI; do not imply available services.
- Footer: prototype limitation, internal CA not public-trusted CA; no fake endorsements, contact, pricing or legal links.

```text
[TrustSign]                      [Đăng nhập] [Tạo tài khoản]
Ký kết và xác minh tài liệu điện tử
[Tạo tài khoản] [Đăng nhập]
Phạm vi phát triển: Tài liệu • Ký số • Xác minh • AI
[TrustSign / Đồ án]
```

## Access and permissions

- Public frontend only; no auth or DB side-effect.

Server guards authoritative; no private data or controls from guessed route.

## Interactions and data flow

- CTA to S01 /register and S03 /login only if those routes are implemented; otherwise visible noninteractive text “Sắp có” with explanation. Recheck navigation when auth screens implemented.
- No link to /verify or private workspace until its route is implemented; no signup or signing API from marketing content.
- “Tạo tài khoản” ở header, hero, banner và footer dẫn đến `/register`. Đăng nhập vẫn là text “Sắp có”. Bốn tab hỗ trợ ←, →, Home, End. Liên kết chân trang mở đúng tab.

## Validation and guards

- No form, tracking, personal data or backend call.
- Scope indicators must accurately match actual verified functionality; if unknown use planned-only language.

## UI states

- **loading:** Static shell; no fake async loader.
- **empty:** No remote content.
- **error:** If static asset fails, text/links remain usable; no placeholder fake API error.
- **success:** Landing renders and enabled CTAs navigate to real routes.
- **disabled:** Unavailable navigation shown as planned text, not clickable dead link.
- **conditional:** Existing signed-in behavior follows actual router; no session authority from URL.

## Responsive / accessibility

Desktop readable hero, up to mainMax width; 390px mobile stack and wrap nav, tap target 44px, no horizontal scrolling. Semantic header/nav/main/footer and one h1; keyboard logical order, visible focus, descriptive CTA, no carousel.

## Security surface

- No secrets/private data; no external trackers or unreviewed remote scripts.
- Capabilities and trust model described as roadmap; no legal/compliance or public CA claim.

## Acceptance and visual verification — NOT_RUN

- UIAC-S00-01: Open / in logged-out browser on desktop and 390px; page renders meaningful content and no horizontal overflow. — NOT_RUN
- UIAC-S00-02: Keyboard CTA navigates only to implemented auth route; unavailable route is noninteractive, no dead link. — NOT_RUN
- UIAC-S00-03: No fabricated status or legal claims; no remote dependency required for content. — NOT_RUN

Required browser E2E against actual enabled APIs and live services (for S00 static route no remote API). Compare approved screenshot at 1440px and 390px; capture actual states and deviations. No fake design or test evidence.

## Scope notes

- Scope: PUBLIC_ENTRY non-product technical UI increment mapped separately from existing 59 product screens/148 feature IDs.

## Evidence/source basis

- [Journal PUBLIC_ENTRY](../../journals/2026-12-25-s00-public-entry.md) ghi kiểm tra source và các bước còn chờ.
