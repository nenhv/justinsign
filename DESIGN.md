# DESIGN.md — TrustSign UI/UX system

**Status: USER_REFERENCE_ADOPTED / NOT_RENDERED.** Visual language follows the user's supplied **DocuSign Agreement Cloud** UI style reference (204 lines) and React/Tailwind **AdminView** reference (434 lines). These are visual/design inputs, not running TrustSign code or approval of every screen, behavior, or sample feature. The root DESIGN plus [machine-readable tokens](docs/system/design-tokens.json) is the canonical visual contract. Screen specs own exact regions, actors, routes, state transitions and feature mapping. The S00 draft uses the supplied HTML export and [React source](apps/web/src/pages/public/LandingPage.tsx). Browser verification and visual approval remain pending.

## 1. Design direction

Corporate / Modern: structured grids, restrained hairline borders, clear typography, crisp white document surfaces. Midnight Indigo command bars and primary buttons, Electric Violet active states and AI accents, Cobalt Blue informational emphasis. Document version/scope and verification evidence always visible where relevant. Strong contrast, minimal decoration; no crowded pills/glassmorphism/heavy shadows or vague "Trusted" badges.

- Adopt the supplied palette, typography, shapes, spacing and interaction language, **not** DocuSign branding, logo, demo data, product tier, eHanko or legal claims. TrustSign identity and product requirements remain independent.
- Reference AdminView demonstrates a 1280px constrained content layout, white page heading strip and account form / right-side status-and-team cards. Reuse these visual patterns in authorized, phase-eligible screens only. Adapt unsafe placeholder controls; no sample reset or plan/billing action; no editable identity/corporate stamp outside canonical contract. 
- KMAEdu [DESIGN.md pinned commit](https://github.com/tgiap04/kmaedu/blob/4132ccb9266582526f23dfe48679f6f101e0c497/DESIGN.md) remains documentation structure reference, not visual authority. React/TypeScript/Vite + Tailwind CSS, shadcn/ui and Lucide React are selected. Add only active primitives and icons. Use PDF.js for PDF rendering and field placement. The reference names HTML sticker sheet components but their source files were not supplied; do not invent or claim their actual implementation.

## 2. Semantic color tokens

Expose the following CSS custom properties / semantic Tailwind aliases (kebab-case; token registry uses corresponding camelCase keys). Values from user reference unless explicitly marked **extension**. Do not create competing page-specific palette.

B4 áp dụng [frontend conventions](docs/system/engineering.md#frontend). Dùng Tailwind với token semantic trong `apps/web/src/index.css`. Kiểm tra primitive shadcn trong `components/ui/`, component dùng chung và `routes/layouts/` trước khi tạo mới. Button, Input, FormField, Alert và AuthLayout là vai trò thiết kế dự kiến. Giữ focus, label, trạng thái disabled và thông báo lỗi nhất quán.


| Token | Value | Role |
|---|---|---|
| primary / on-primary | #260559 / #FFFFFF | Midnight Indigo, command bar, primary CTA |
| primary-container / on-primary-container | #EDE8F7 / #260559 | tinted primary surface, text |
| secondary / on-secondary | #4A14D4 / #FFFFFF | Electric Violet, active tab/focus on light surfaces, primary hover, AI highlight |
| secondary-container / on-secondary-container | #EFEAFF / #2B009E | selected/AI suggestion surface, high-contrast text |
| tertiary / on-tertiary | #0053DB / #FFFFFF | Cobalt Blue, informational/action emphasis |
| tertiary-container / on-tertiary-container | #EEF0FF / #002A78 | information container |
| amber-action / on-amber-action | #FFC82C / #1E1B2E | limited highlighted action/attention; not success or automatic trust |
| stamp-red | #E03E2D | decorative stamp-like reference artifact only if allowed; not verifier status |
| success-container / on-success-container | #D1FAE5 / #065F46 | durable positive result for one domain dimension |
| error / on-error | #BA1A1A / #FFFFFF | error/destructive label or filled button |
| background / on-background | #F4F4F6 / #1E1B2E | workspace canvas and body |
| surface / surface-subtle | #FFFFFF / #F7F7F9 | cards, PDF sheets/filter surface |
| surface-panel / surface-container | #E4E5EC / #ECECF1 | panel separation, avatar and neutral states |
| on-surface / on-surface-variant | #1E1B2E / #5B586B | normal and secondary labels |
| outline / outline-variant | #8C899C / #D9DBE4 | interactive border on light surface / purely decorative hairline |
| overlay | rgba(24,15,51,0.48) | **extension**: dialog backdrop, optional restrained blur |
| focus-on-primary | #FFFFFF | **extension**: visible ring on indigo bar |
| control-border-on-panel | #5B586B | **extension mapping**: visible input boundary on #E4E5EC |
| unknown / unknown-surface | #5B586B / #ECECF1 | **extension mapping**: unknown/indeterminate/stale, explicitly labeled |
| warning / warning-surface | #1E1B2E / #FFC82C | **extension mapping**: pending/needs review/expiring, explicit text |

Implementation aliases: `primaryHover=secondary`; `primaryForeground=onPrimary`; `primarySubtle=primaryContainer`; `focus=secondary`; `text=onSurface`; `mutedText=onSurfaceVariant`; `border=outlineVariant`; `controlBorder=outline`; `success=onSuccessContainer` / `successSurface=successContainer`; `info=onTertiaryContainer` / `infoSurface=tertiaryContainer`; `aiAccent=secondary` / `aiSurface=secondaryContainer`; `errorSurface=surface` (error text on white, white on filled error button). Disabled uses surfacePanel/onSurfaceVariant, disabled semantics and explanation, not a color-only policy.

### Contrast arithmetic and safe adaptations

Calculated sRGB WCAG contrast from the supplied colors (not browser/rendered evidence).

| Pair | Ratio | Use / restriction |
|---|---:|---|
| on-primary / primary | 16.82 | command bar/action text |
| on-secondary / secondary | 8.97 | active/hover filled button |
| on-tertiary / tertiary | 6.44 | information/action text |
| on-primary-container / primary-container | 14.01 | primary tint |
| on-secondary-container / secondary-container | 11.20 | AI/selection |
| on-tertiary-container / tertiary-container | 11.57 | info tint |
| on-amber-action / amber-action | 10.83 | dark text on highlighted action |
| on-success-container / success-container | 6.78 | status text |
| on-error / error | 6.46 | error filled action (error on white same ratio) |
| on-surface / surface | 16.78 | normal text |
| on-surface-variant / surface | 6.88 | normal secondary text |
| on-surface-variant / surface-panel | 5.48 | secondary labels on panel |
| outline / surface | 3.40 | visible control boundary |
| outline / background | 3.10 | visible control boundary |
| outline / surface-panel | 2.71 | insufficient; use control-border-on-panel (#5B586B) |
| outline-variant / surface | 1.38 | decorative only; never the sole input/focus boundary |
| secondary / primary | 1.88 | inadequate dark bar ring; use focus-on-primary (16.82) |
| stamp-red / surface | 4.29 | below 4.5 normal text; decorative nonessential ink or large text only; use #BA1A1A for necessary small red labels |

Focus: 2px visible ring + 2px offset, secondary on light surfaces, white on indigo command bar. Keep focus and selected state independently legible. Never use red stamp as proof/trust indicator. Status pairs icon and explicit text; disabled isn't permission. Verification no global green when trust/time/status unknown; "signed by me" not envelope complete. AI violet does not mean legally verified. Protect existence on denied/empty/disabled responses.

## 3. Typography, space, shape, motion

Fonts: **Red Hat Text** for display/headline, **Instrument Sans** for UI titles/body/labels, **Source Code Pro** for technical values. Self-host only after license/asset check. Vietnamese fallback for missing glyphs: Be Vietnam Pro → Inter → system-ui/Segoe UI/sans-serif (headlines/UI); ui-monospace/SFMono-Regular/Consolas/monospace (technical). Verify Vietnamese diacritics, line height and matching fallback metrics on actual browser. Monospace fingerprints/digests/CMS values full-copy; never alter underlying value. No unapproved external font/CDN tracking.

| Style | Font role | Size / line-height px | Weight | Letter spacing px |
|---|---|---|---:|---:|
| display-lg | Red Hat Text | 36/44 | 600 | -0.5 |
| display-lg-mobile | Red Hat Text | 28/36 | 600 | -0.25 |
| headline-lg | Red Hat Text | 28/36 | 600 | -0.25 |
| headline-md | Red Hat Text | 22/28 | 600 | -0.15 |
| title-lg | Instrument Sans | 18/24 | 600 | 0 |
| title-md | Instrument Sans | 16/22 | 600 | 0 |
| body-lg | Instrument Sans | 15/22 | 400 | 0 |
| body-md | Instrument Sans | 14/20 | 400 | 0 |
| body-sm | Instrument Sans | 12/18 | 400 | 0 |
| label-lg | Instrument Sans | 14/20 | 600 | 0.1 |
| label-md | Instrument Sans | 13/18 | 600 | 0.1 |
| label-sm | Instrument Sans | 12/16 | 600 | 0.4 |
| mono-md | Source Code Pro | 13/20 | 400 | 0 |

Admin reference uses a local 24/32 semibold headline, 16px card titles, 13px controls and 12px helper labels. Prefer shared tokens in new screens; controlled 24/32 header is an explicitly documented AdminView variation. On narrow touch form fields allow 16px text to preserve legibility; no tiny all-caps body.

Spacing: 4/8/16/24/32px gutters, 48px section separation, 32px desktop page margin, 16px narrow page margin. Use 4px/8px grid (in-between 12/20/40/64 acceptable due to reference controls/layout). 12-column desktop; 8 tablet and 4 mobile when useful; gap 24/32 desktop, 16 mobile. App shell full bleed at ≥1280, content max 1280px for account/admin; other dashboards/content constrained only where readable, full editor unconstrained. Auth/modal max 720–860px depending content, narrow single-column on mobile. No forced plan-selection UI.

Shapes: radius sm=4px, default=6px, md=8px, lg=12px, xl=16px, full=9999px. Inputs/buttons crisp 4/6, cards 8, modals/dialogs/AI panels 8/12; badges/avatar full. Use one-pixel outline-variant hairline on cards and tonal separation, ambient shadow `0 12px 32px rgba(24,15,51,0.12)` only floating panels/modals/popovers. Reference admin input height 40 and compact invite 36; TrustSign defaults 40 desktop, 36 compact only when screen warrants, 44 touch target on mobile and for icon action hit-area where practical. WCAG applicable 24px target criteria floor, exceptions documented. Table row default 48. Lucide 16/20/24, icon-only name; tooltip auxiliary.

Motion: state change 120ms ease-out; surface enter 220ms cubic-bezier(0.2,0,0,1); exit 150ms cubic-bezier(0.3,0,1,1); no delay, no looping, honor reduced-motion (0ms when requested). No animation implies completion before durable result. Default light, dark deferred until contrast/PDF review.

Voice: clear procedural Vietnamese, sentence case headings/action labels, uppercase short section eyebrows only if useful; verb-led actions ("Gửi mã", "Tạo bản tóm tắt", "Gửi yêu cầu ký"). Do not translate sample "VERIFIED" stamp into factual claim or offer "Finish" until real workflow state.

## 4. Workspace shells and navigation

| Layout | Audience / regions | Behavior / representative screen |
|---|---|---|
| Public technical entry | visitor, top nav/hero/accurate capability summary/footer | S00 /, truthful CTA only actual routes, no app nav, not product feature |
| Onboarding/auth | public/preauth, centered form, step/status, help | S01–04; S01 email/displayName, S02 OTP+fresh credential/name, S03/04 login/MFA, no fake success |
| Account shell S01 | ACTIVE authenticated account, own security nav | S09 minimal, no workspace-dependent query/switch; login lands here only if real route exists |
| Main workspace S02+ | authenticated scoped personal/org member | Midnight Indigo topbar 64, optional scoped side nav 248/64 collapsed, current scope/breadcrumb, white header/cards on neutral canvas; main content max 1280px when constrained |
| Envelope wizard | authorized sender with current draft | S15–18, Files→Recipients→Fields→Review/Send, saved/stale state, no skipped validation |
| PDF preparation | authorized sender, full viewport | S17, Midnight Indigo instruction/action bar 56 / left palette 240 / center white page canvas / right properties+thumbnails320; no app sidebar |
| Recipient portal | eligible account plus assignment | S22–25, 56px indigo signing instruction bar, read/assigned fields, progress & AI context, explicit consent/MFA; no org sidebar/global docs |
| Verify center | visitor/verifier supplied file | S27/28, safe upload, per-axis report with status/time/trust, no private tenant list |
| Intelligence repository | scoped doc reviewer | list/detail/candidate metadata+provenance, review/confirm separately, no document rewrite |
| Advanced | authorized form/template/workflow/reviewer/admin | versioned definitions, explicit review/publish/run status; no generic sign/AI action |

App sidebar order when implemented/authorized: Tổng quan, Hộp thư ký, Ký kết, Tài liệu, Mẫu tài liệu, Trợ lý AI, Hợp đồng, Xác minh, Tổ chức/Cài đặt, Nâng cao. Topbar scope switch and profile (notifications if ready), primary “Tạo yêu cầu ký” only when actual create permission. Before S02 show no workspace feature. No dead links to future route. Scope switch re-resolves live membership, cancels old query and resets UI; no cross-tenant counts or stale flashes. URL parameter does not authorize resource.

### Admin/account reference pattern, not an all-powerful AdminView

Reference header: white `surface` strip, bottom 1px `outline-variant`, max1280 center, horizontal padding 16px narrow / 32px from sm, vertical 24px; headline 24/32, secondary helper line 13px. Body: max1280 center, padding 16/32 horizontal and 32 vertical, 12 columns at ≥1024 with 32px gap. Left 7 spans (stacked identity/appearance/policy cards), right 5 spans (scoped access/status/team cards). Below lg stack one column, field grid becomes 2 columns from sm only when labels fit. Card 24px padding, 8px radius, 1px border, vertical gap 24px, field grid gap16px; compact headers border-bottom and lists divide-y. Primary save action Electric Violet hover on Midnight Indigo; scoped team rows avatar circle, name/status, visible authorized count, safe overflow. Input border must be `outline`, not reference decorative `outline-variant` alone.

Transfer only the visual organization; do not import component state/types or callbacks. Profile, personal signature appearance, organization settings/team, sending policies and PKI/system admin remain separate routes/permissions and activate only as specified. Specifically:
- "Reset Sample Data" and "Current Plan / Compare Plans / Change Plan" omitted; not product feature or a route. Right-column indigo card style may present authorized real nonbilling status, never fabricate plan, quota or entitlement.
- Account email/organization cannot be generic form edits. No direct email replacement, role/admin grant or cert subject mutation. "Saved" only after server commit, not a two-second local state flag.
- Signature preview only visual; reference Corporate Stamp, stamp text "VERIFIED", eHanko and arbitrary identity claims are not imported. No visual claim of verification.
- Sending defaults constraints come from actual business/API, not example 1–30 or 7–180 number attributes. Team member roles/operations from canonical membership policy, not Sender/Viewer/Account Admin sample enum or hardcoded member id exception. Server authorizes invite/revoke; pending invitation status distinct from active. Explicit labels, real validation/focus/error and confirmed server result replace sample placeholder-only/local callbacks.

## 5. Common components and contract

Create shared primitive only when reused; phase-gate advanced variants. Rich component behavior remains in screen specs. Every action uses actual typed API and server result.

Reference sticker-sheet variant names are design vocabulary only, not existing files: `button-primary`, `button-icon`, `button-with-icon`; `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`; `input-field-text`, `input-field-icon`; `modal-standard`, `modal-alert`, `modal-drawer`; `tabs-horizontal`, `tabs-with-icon`. Inspect actual component library and supplied export before mapping, do not create one file per sample variant or claim HTML source was supplied.

| Component | State and interaction |
|---|---|
| Button | primary indigo + white, hover secondary; outline neutral, action-specific icon; disabled/pending state and authorized server action; no arbitrary amber CTA |
| Card | white surface + 1px hairline, 8px radius, 24px standard padding; elevated only floating context; action card truthful |
| Tabs | active secondary indicator and readable label, aria-selected + keyboard movement; icons optional; no hidden unauthorized tab query |
| AppShell / Sidebar / Topbar / Breadcrumb | visible scope, authorized active routes; loading/deny, safe return path, no client-side role inference |
| DataTable / filters / search | skeleton/no rows/filter empty/deny/error retry; scoped counts and pagination; clear search/filters; selection explicit |
| StatusBadge / progress / timeline | real state text/icon, warn on stale/unknown; verification dimensions and signature progress separate |
| FormField / Stepper | label/required/error hint; controlled input, paste/autofill for OTP/password; keyboard order; no skipping required state |
| Modal / drawer | explicit confirm/cancel, destructive details and pending action; focus trap/restore; mobile sheet |
| FileUploader | keyboard picker + drag/drop; progress/cancel/retry; server validation, unsupported/size errors; quarantine cannot preview |
| PDFViewer / page nav | current version/hash suffix, zoom/page/rotate controls, keyboard navigation, parsing/loading/reject; only authorized bytes |
| FieldPalette / DraggableField / Properties | sender-only, selected recipient/type, normalized page-space rectangle and numeric/nudge alternatives; dirty/stale conflict, frozen readonly |
| Signature appearance / signing progress | visual only, separate review/consent/MFA; pending/unknown/committed distinction, no blind retry |
| CertificateCard / VerificationResult | chain/status/fingerprint/time basis and each dimension; unknown is not invalid or a pass, no generic legal guarantee |
| AuditTimeline | scoped redacted metadata, date/event label, evidence download only permitted |
| AIChatPanel / CitationCard | version/scope, read-only answer, page/excerpt citation permission, stale/deny/insufficient/unknown, no action tools |
| ExtractionTable / ProposalReview | candidate vs confirmed, source/reviewer reason, accept separately via owner command; no automatic edits |
| Empty / Loading / Error states | genuine authorized empty vs filtered/denied, actionable retry only safe; accessible status and safe correlation code |

### Signing editor and portal invariants

Field rectangles expressed in canonical normalized page space, never CSS pixels; page number 1-based, account for PDF crop/rotation/viewport/zoom in transform. The exact contract decides rectangle geometry; renderer cannot modify reviewed signed bytes. Sender can place/assign fields only in draft and authorized, autosave with draft revision/stale conflict. Recipient sees assigned fields and eligible PDF only; no field palette for assigning others. Required state and validation before next/send. "Finish" and "ký số" follow durable results, not appearance upload or optimistic UI. Consent shows exact reviewed version, fields and current scope; step-up independent; pending uncertain result blocks retry unless canonical reconciliation permits.

### AI panel

Right 360px/400px when space supports, otherwise sheet; version and ACL scope visible, citations jump to exact permitted page and restore focus. Summary and extraction marked AI suggestions, citations/provenance and insufficient answer. User action on approved metadata goes through ordinary owner command, never direct AI mutate. Disable stale or revoked context; real document data policy gate visible when not enabled. No "AI legal decision" or auto-sign/send.

### Verification report

No single "valid" badge hides uncertainty: each cryptographic integrity, revision/allowed modification, trust chain, certificate status/time basis and other contract dimensions separately. Show supplied file identifier/hash full copy and trusted pack/status freshness as allowed. If report pending or unknown use text + icon, no green completion or legal guarantee. Public verifier cannot discover private document by digest.

## 6. Responsive behavior

| CSS width | Workspace | Wizard/editor | Signing/AI/verify |
|---|---|---|---|
| <640 | drawer, 16px gutters, cards or controlled table scroll | compact stepper; read-only prepare view if placement unsupported | PDF zoom/page, sticky action/safe area, AI sheet, stacked report |
| 640–767 | list/detail single column | vertical forms; no conflicting panels | clear focus and source navigation |
| 768–1023 | 64 rail, 8-col grid | field/property drawers; validated only support placement | PDF-first, AI collapsible or sheet |
| 1024–1279 | 248/64 sidebar, 64 dashboard topbar | 56 instruction bar / 240 palette + canvas + property drawer when necessary | optional 360 AI, collapse if canvas too narrow |
| 1280–1535 | 12 columns, max1280 for account/admin | full 240/center/320, independent scroll | side-by-side PDF/AI360–400 |
| ≥1536 | centered main content; full editor | wider canvas but readable controls | room for thumbnails/report; constrain text line length |

Mobile author's placement unavailable must say so; review/send only valid complete draft, no bypass. 320px reflow and zoom/PDF transforms, keyboard alternative and viewport checks. Modal content scroll if needed, required action not inaccessible under narrow fold. Clear sensitive state on scope change.

## 7. Accessibility target and state quality

WCAG 2.2 AA target, not certification ([source](https://www.w3.org/TR/WCAG22/)). Normal text ≥4.5:1, large ≥3:1; interactive boundaries/focus ≥3:1 where required. Actual minimum targets satisfy applicable WCAG target-size criteria, product touch goal 44px on touch, desktop compact controls still satisfy applicable target-size rules. Contrast arithmetic above is not browser validation.

- Semantic HTML landmarks/skip link, labels and aria-describedby, headings, table headers/sort, visible focus; placeholders not labels. No keyboard trap, focus restoration; keyboard field editor alternative, PDF navigation and text alternative where permitted/available.
- OTP/MFA allow paste/autofill, generic safe invalid/expired state, accessible time/countdown, no exposed passwords/OTP. Consent explicit, status aria-live, error summary focus, non-color indicators.
- Loading no hidden private flash; empty/no match/denied distinguished safely; network errors safe retry only; disable pending client duplicate click while server idempotency authoritative. Success only durable result. If unknown show reconcile status.
- Verify desktop 1440px, mobile 390px, 320px reflow, 200% zoom, keyboard-only, screen reader labeling, long Vietnamese labels, reduced motion, negative/state paths and document rendering limits. Nên performs these checks manually after FE integration; record actual observed results and approved version. Capture screenshot only when explicitly requested or necessary for a specific proof.

## 8. Stitch / reference to production workflow

Khi cần màn hình mới, chốt bố cục bằng brief theo DTO trước khi ghép React. Bản chạy thử có thể dùng ngay token và screen spec. Theo [quy trình Stitch duy nhất](docs/system/stitch-workflow.md#design-batch-after-backend-verification) và [nơi lưu reference](docs/system/stitch-workflow.md#artifact-storage-no-empty-placeholders). Nên duyệt phiên bản cụ thể cho đúng vùng. Tách layout, primitive, khối dùng lại và component nghiệp vụ trước khi code. Kiểm tra token, keyboard/focus, loading, error, empty, disabled, permission và mobile. Ghi mọi sai khác cần thiết về accessibility/security. Không dùng ảnh hoặc export để suy ra API, quyền hay nghiệm thu. [Registry](docs/generated/screens.json) tách source dự kiến, source thật và tình trạng thiết kế.

## User-supplied source reference
The exact 434-line static AdminView TSX is embedded as fenced reference in [AdminView mapping and source](docs/screens/S10_to-chuc-thanh-vien/admin-reference.md). Use the 7:5 card/form/team layout and keyboard/accessibility corrections, independently scoped to the actual active feature. Do not import demo callbacks or assume missing types/theme/sticker sheets exist. This reference sets style, not a full approved per-screen implementation.
