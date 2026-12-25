# D04 — TrustSign Design System v1.0

**Status: proposed visual/design contract, not rendered production UI.** User approved full DocuSign-like product direction and D01–D03 plans; Current user-selected global visual direction is the supplied style reference; per-screen layouts still design candidates. React TypeScript, Tailwind CSS, shadcn/ui, Lucide React compatible design; tokens in [JSON](design-tokens.json), not executable frontend. 
## Brand direction
TrustSign is an independent enterprise workspace inspired by the user-specified Agreement Cloud reference. Use Midnight Indigo, Electric Violet, neutral light gray canvas, white document surfaces, crisp borders and a readable commercial UI hierarchy. Preserve TrustSign wordmark and Vietnamese labels, not DocuSign marks, subscription sales or stamps that imply cryptographic/legal validity. Exact style and accessible semantic adaptation are defined in [DESIGN.md](../../DESIGN.md) and [tokens](design-tokens.json), not redefined in this file.
## Reference basis (24/12/2026)
- **OBS** two images from earlier D01: email verification with step indicator and resend/change actions; PDF workspace with top actions/field palette/document canvas/AI side panel. Only screenshot observations, not verified live product behavior or licensing. Separate sender editor from recipient portal.
- **DOC** [DocuSign eSignature features](https://www.docusign.com/products/electronic-signature/features), [IAM](https://www.docusign.com/intelligent-agreement-management), [Agreement Manager](https://www.docusign.com/products/platform/agreement-manager), [Workflow Builder](https://www.docusign.com/products/platform/workflow-builder): set breadth and flow patterns, not pixel design. D01 sources pinned Documenso and DocuSeal frontend static code, feature patterns not every live state. 
- **DOC** [KMAEdu DESIGN.md pinned SHA](https://github.com/tgiap04/kmaedu/blob/4132ccb9266582526f23dfe48679f6f101e0c497/DESIGN.md): structured token tables, 4px spacing, type hierarchy, composition/elevation rules. Learn documentation method only, not KMAEdu's reference branding or fonts. [KMAEdu feature/screen/flow structure](https://github.com/tgiap04/kmaedu/tree/4132ccb9266582526f23dfe48679f6f101e0c497/docs).
- **DOC** [shadcn theming](https://ui.shadcn.com/docs/theming), [Lucide React](https://lucide.dev/guide/packages/lucide-react), [WCAG 2.2](https://www.w3.org/TR/WCAG22/): reference token and accessibility system. User-specified design language governs; layouts and component behavior remain phase-specific candidates.

## Visual token authority
See [DESIGN.md](../../DESIGN.md) and [semantic tokens JSON](design-tokens.json) for user-selected palette, typography, shape, elevation and motion. No hard-coded page palettes. Status labels/icons accompany semantic colors. Do not imply legal validity, signature completion, or trust from appearance alone. Dense secondary controls use accessible target sizes; mobile primary controls target 44px. Dedicated signing instruction bar 56px; workspace top bar 64px. Exact visual approval and tested behavior remain separate.
## Layout modes
- Public landing S00: independent top nav, hero and factual project roadmap, responsive public footer; no private sidebar or active unsupported controls. Auth shell S01–S04: compact centered form, progress and recovery states; S09 current account-only shell, not workspace shell. S06 application shell begins Slice S02.
- Main shell: left 248px/64 collapsed, top bar 64px, workspace switch + scoped nav, document-centric table/detail. No duplicate dashboard panel before list.
- Envelope wizard: stepper, left progress or horizontal on narrow; Files→Recipients→Fields→Review/Send, explicit saved draft and stale validation. 
- Preparation editor: full viewport, topbar 64px, left field palette 240px, canvas, right 320 property/thumbnails. Focus active recipient and field owner. Page transform geometry D03, autosave explicit state.
- Signing portal: no organization admin sidebar. Dedicated 56px indigo instruction bar and current assignment, stepper completion, PDF review, assigned fields, progress, optional AI panel, explicit consent and fresh authentication before signing. Appearance editor only appearance.
- Verification: public minimal shell, upload and report dimensions individually, receipt scoped; no tenant data.
- AI side panel: right 360/400, document scope/version indicator, source cards/page jump, insufficient/unknown, no action tools; disable stale. 
- Agreement/intelligence: table→detail, filters, confirmed metadata vs candidates, obligation time/renewal row and reviewer provenance, portfolio scoped. Workflow designer dedicated full width, proposed graph/rules and run monitor; no generic signing node.
## Responsive and accessibility
[Responsive rules](ui-contract.md), [accessibility](ui-contract.md). 640/768/1024/1280/1536 breakpoints; no need fit all UI into one width. Touch goal 44px (WCAG AA actual target criteria reviewed separately), keyboard focus 2px offset, contrast and text labels. D04 does not claim accessibility tested. 
## Motion and icons
Lucide 16/20/24; icon-only controls have accessible name and tooltip not sole name. 120ms state change, 220ms entry, 150ms exit (see DESIGN); reduced motion skip. No progress animation that implies completed signature before durable result. Use spinner with progress text or indeterminate status on processing. Error and success announced appropriately without duplicating text. Dark mode deferred until separate contrast, PDF canvas and semantic color review.
## Frontend implementation guidance — B4
Use CSS variables mapped from semantic JSON keys (not hard-coded page-by-page colors); shadcn primitives and variants, Tailwind layout classes. Wire the MVP to real active operations using DESIGN tokens. Review visuals before acceptance. Follow [component catalogue](ui-contract.md) and screen specs, not design references. Visual assets and fonts license review, use fallback if unavailable. Stitch prompts generated design instructions only, not production code.

Canonical [design-to-code and approval workflow](stitch-workflow.md) governs export/reference registration and browser verification. No generated screenshot is present. Shared tokens remain the only semantic token source; inspect actual dependencies before choosing UI packages (compatibility, not forced install).


---

# Accessibility and trust-oriented interface requirements
Target [WCAG 2.2 AA](https://www.w3.org/TR/WCAG22/), not compliance certification. Design-level contrast arithmetic checked separately from browser/UI runtime tests.

- Text ≥4.5:1 for normal; large ≥3:1; interactive boundaries/focus target ≥3:1 against adjacent surface when required. Decorative border may be lighter. Never encode status by color alone; role tags, icons plus labels. At least 24px CSS target where AA target-size rule applies; design goal 44px touch actions. Support reduced motion and sensible tab order, no keyboard trap; modal focus restore. 
- Controls semantic HTML button/link/input/fieldset, label and error linked aria-describedby; no placeholder as sole label. Heading structure, landmark nav/main/sidebar, skip link, table header association, sort status and filter count limited ACL. Keyboard operable dropdown, date, autocomplete, modal and drawer via shadcn/Radix accessible primitives; test actual implementation.
- Editor drag & resize needs keyboard alternative: select field, enter numeric normalized page position/dimensions or use arrow nudge; explicit assign recipient/field type; announce required error and selected page, zoom keyboard. PDF viewer visual content may not be accessible by itself: provide allowed page text if parsed/supported and document navigation; never silently rewrite signed PDF. 
- MFA/OTP fields allow paste/autofill, no security shortcuts; show generic safe invalid/expired state, countdown not only color; masked data and challenge semantics; avoid inaccessible countdown reset. Consent controls explicit, display exact reviewed version/all items, separate MFA and status. No UI route directly using private key. 
- Signature appearance not equivalent to completed signature; pending/reconcile uncertainty user-facing. Duplicate clicks disabled client side while request pending, server idempotency + state authority remains. Status changes aria-live polite, critical failures assertive appropriately. Verification dimensions independently labeled unknown/indeterminate; no false success color. Copy digest/fingerprint with accessible label and full value on request, avoid PII.
- AI panel keyboard toggling, sources clickable with page/excerpt/version and permission recheck; stale scope disabled with clear reason; insufficient answer and injection failure neutral; no auto-action button for sign, send or permissions. 
- Responsive tests: 320px, 200% zoom, keyboard-only, screen reader labels, focus visibility, target size, long diacritics, loading/empty/errors, malicious HTML inert, PDF accessibility limits. Record observed evidence at D08, not D04. 

## Token contrast arithmetic (sRGB relative luminance; design check only)
| Pair | Ratio | Target | Result |
|---|---|---|---|
| text / surface | 16.27 | 4.5:1 | PASS arithmetic |
| mutedText / surface | 7.58 | 4.5:1 | PASS arithmetic |
| primaryForeground / primary | 6.70 | 4.5:1 | PASS arithmetic |
| success / successSurface | 5.21 | 4.5:1 | PASS arithmetic |
| warning / warningSurface | 6.84 | 4.5:1 | PASS arithmetic |
| error / errorSurface | 5.91 | 4.5:1 | PASS arithmetic |
| unknown / unknownSurface | 6.92 | 4.5:1 | PASS arithmetic |
| aiAccent / aiSurface | 6.48 | 4.5:1 | PASS arithmetic |
| focus / surface | 5.17 | 3:1 | PASS arithmetic |
| controlBorder / surface | 3.76 | 3:1 | PASS arithmetic |


---

# D04 Shared Component Catalog (design contracts)

React/TypeScript/Vite/Tailwind CSS, shadcn/ui and Lucide React are selected. This is an inventory for product behavior, not frontend code or a mandate to build abstractions for single-use regions. Components reference [design tokens](design-tokens.json), [responsive rules](ui-contract.md), [a11y](ui-contract.md), and current screen specifications. P0 create only shared primitives that are used; advanced variants remain phased. Every state has labels/errors; permissions are server-enforced, never inferred from visual controls.

| Component / ownership | Purpose / variants | State and interaction | Accessibility & tokens | Related screens |
|---|---|---|---|---|
| AppShell | workspace/private app frame; personal/organization/admin variants, no recipient assumption | bootstrap permission scope; on denied workspace show scoped empty/deny, clear old caches; no stale content flash | landmark main/nav, skip link, sidebar 248/64, topbar 64 | S06–S21, S26, S29–S35, S36–S44, S60–S73 |
| Sidebar | permission-aware navigation, section groups | expand/collapse active path, hide unavailable routes; don't show other tenant counts | keyboard semantic nav, labels/tooltips, primary active | S06, S11, S14, S20, S31 |
| Topbar | workspace switch, breadcrumbs, notices, account; editor variant | click commands, loading/disabled by route/state, reauth for sensitive action | accessible names, 64 height, focus | S06, S09, S17, S19, S32 |
| WorkspaceSwitcher | personal vs approved member org | show only scoped list; loading, deny revoked selection, reset cache/navigation | listbox/combobox labels, visible selection | S06, S10 |
| Breadcrumb | current path and return | links with real parent route, back not implicit save; last plain text | nav label, aria-current, text muted | S12, S15–S19, S31, S65 |
| DataTable | scoped rows/pagination/sort/selection, dense/normal | loading skeleton, no rows, filter empty, error retry, page cursor not arbitrary offset; bulk select explicit scope | table semantic headings, aria-sort, 48 row, focus | S07, S11, S14, S20, S31, S36, S38, S40, S63, S64 |
| SearchBar | keyword & scoped query | debounce ordinary searches; explicit submit for AI, abort stale, clear search | form/search label, status polite | S11, S14, S20, S31, S36, S62 |
| FilterPanel | bounded filter and date selectors | apply/reset, clear chips, no invalid query; mobile sheet | checkbox/radio labels, keyboard, focus restore | S11, S14, S31, S40, S63 |
| StatusBadge | domain/verification/AI/notification dimensions | actual enum → text/icon tone; pending vs success vs unknown, no green for uncertain trust; statuses do not authorize | icon+text, semantic color pairs | S07, S14, S19, S23–S29, S32, S38, S71 |
| Stepper | wizard/auth progress | current/completed/blocked; preceding step only when draft supports; no skipping validation | aria-current=step, list order, text labels | S01–S04, S15–S18, S22–S25, S68 |
| Modal | explicit confirm/notification, not signature bypass | cancel/confirm detail, separate irreversible actions, focus trap/restore; pending disable primary | dialog label, modal overlay, focus, 12 radius | S10, S14, S18, S24, S26, S39, S44 |
| Drawer | contextual filters/property/forms | mobile bottom sheet or side drawer, save/revert explicit, dirty confirmation | dialog vs complementary role relevant, accessible close | S11, S12, S17, S23, S31, S42, S61 |
| FormField | typed text/date/number/select/OTP checkbox | required, validation on blur/submit, field errors and server conflict, clear; non-secret errors | label/hint/aria-describedby, 44 control, paste/autofill | S01–S05, S08–S10, S15–S18, S22–S24, S67–S69 |
| FileUploader | document/attachment/public verify input | validate MIME hint/size, staged progress/cancel/retry, server validation/quarantine, no preview until allowed | file picker keyboard and drag/drop alternative, 44 target | S11, S15, S23, S27, S62, S64, S69 |
| PDFViewer | exact artifact/viewer version, preparation/read-only variants | loading/parsing/unsupported/retry; zoom/rotate/page controls; no unauthorized bytes; signed readonly; preserve source | keyboard zoom/page, labeled viewer/toolbar, text alternative available if authorized | S12, S13, S15, S17, S18, S21, S23, S24, S28, S61, S65, S69 |
| PDFPageNavigator | thumbnails, page jumps, current page | selected/highlight, load/error, page number bounds, citation open to exact page | keyboard list/grid, page labels | S12, S17, S21, S23, S28 |
| FieldPalette | sender/template field type lists and phase gates | pick type and assign recipient; unavailable types clearly disabled; no palette in recipient view | keyboard place/control, labels, tooltip plus text | S17, S21, S42 |
| DraggableField | stored normalized rectangle, owner/type visual | select/move/resize/nudge/numeric property update, conflict/stale save; no move after frozen | keyboard alternative, position/dimension fields, 2px focus, owner label | S17, S21, S42 |
| FieldPropertiesPanel | required/type/constraints/position/assignment | field selected, validation/readonly, save draft revision, reset on stale conflict; no arbitrary formula code | associated form inputs and visible errors | S17, S21, S42 |
| RecipientSelector | sender role/recipient filters; editor active owner | order and item grants, duplicate/invalid state; active recipient not signing permission | labels/color+name, keyboard list | S16, S17, S18, S21, S43 |
| SigningProgress | per assignment/item vs envelope | WAITING/READY/PENDING/UNKNOWN/COMMITTED, next assigned required field, poll status, no false complete | polite status; stepper and textual state | S19, S23–S25 |
| SignatureAppearanceEditor | typed/selected/drawn visual appearance only | preview/clear/use, future saved asset scope; separate explicit consent/crypto; disable after receipt ready | keyboard typed alternative, no image-only input | S08, S23, S24 |
| CertificateCard | own/approved public cert subject/fingerprint/trust | requested/pending/active/revoked/expired/unknown; refresh status, show actor-bound eligible status; no secrets | status text, copy full value labeled, no misleading qualified claim | S24, S26, S28, S34 |
| VerificationResult | dimensions: crypto, integrity, revision, trust/status/time | processing/no file/partial/invalid/unknown, expand component report, trusted pack/status freshness basis; not legal result | text labels+icon, accessible definition list, no global green if unknown | S25, S27, S28, S29 |
| AuditTimeline | scoped event list/provenance | filters/pagination, redacted values, no raw secret, evidence download only allowed | ordered list, timestamps UTC localized | S19, S29, S34, S71 |
| AIChatPanel | document-centric scoped Q&A, answer history only permitted | loading/insufficient/conflict/denied/stale/disabled, explicit current snapshot, no tools to send/sign/write; reset stale answers | region heading, keyboard close, status announcements aria-live | S12, S23, S30, S61, S65 |
| CitationCard | source page/span/excerpt/version/allowed actions | jump to page exact authorized version; revoked/stale deny, show no-source abstention not fabricated | descriptive link, page/excerpt, focus restoration | S12, S23, S30, S60–S65 |
| DocumentSummary | grounded summary/candidate field provenance | 3–5 points, source indicators, partial/unknown/conflict, no legal advice, user explicitly review metadata | structure headings/bullets, no color-only rating | S12, S23, S30, S31 |
| ExtractionTable | candidate vs confirmed metadata rows and source | reviewer-only confirm/override reason, preserve source/old value, reject stale | table headers, keyboard edit, separate provenance text | S12, S31, S60, S63 |
| WorkflowCanvas | rule graph for phase-gated automation/route | validate bounded graph, publish immutable version, simulate, no arbitrary sign/AI action; fallback list editor | keyboard reorder/edge alternative, visible labels and errors | S35, S43, S70 |
| EmptyState | genuine empty or filtered/no-authorized data | contextual create/clear filters only if authorized; no suggestion reveals hidden records | heading/text action, icon decorative | all collection screens |
| LoadingState | pending request/skeleton, progressive pages | spinner/skeleton with state label, avoid revealing data until server authorizes, cancellable where permitted | aria-busy/polite, reduced motion | all |
| ErrorState | user action error vs server transient/denial | safe error message/correlation/retry if allowed, no blind retry signing | focus on urgent summary, field errors associated | all |
| VersionBanner (justified shared) | current vs stale rendered artifact/preview | show v/revision/hash suffix, invalidation disables action/AI until refresh/review | accessible status, copy full hash permission | S12, S13, S17–S19, S23–S24, S30 |
| RecipientGate | exact account/assignment/invite/identity gates | invalidate on expiry/revoke, pending cert read-only only if scoped, no implicit membership | step descriptions, generic invalid invite | S22–S24 |
| BatchJobTable | independent envelope copies and per-row outcome | preview dry-run, explicit count confirm, partial/unknown, retry only eligible row | status text per row, errors/CSV export safe | S38, S40 |
| FormSchemaBuilder | typed page/field conditions and preview | bounded acyclic conditions, validate publish, hidden input rejected, version pin | keyboard field order and numeric alternatives | S67, S68, S69 |
| ProposalReviewCard | read-only AI generated suggestion linked human task | show source/evidence and proposed next step, accepted only separately via legitimate domain action, stale/deny | label “Đề xuất AI”, no fake sign CTA | S61, S65, S73 |


---

# D04 Critical document workspaces — G1/G2/G3

## G1. Envelope Builder (S15 Files, S16 Recipients, S17 Fields, S18 Review)
```text
┌──────────────── App header / Create envelope / Save & exit ────────────────┐
│ Files (1)  ───── Recipients (2) ───── Fields (3) ───── Review (4)            │
├─────────────────────────────────┬───────────────────────────────────────────┤
│ Document stack with order       │ Preview: selected PDF, exact v/hash      │
│ 1 Contract fixture.pdf  v1      │ Page 1 / 3                                │
│ [Upload][Choose library]        │ Validation: supported / missing / error  │
│ P0 1 item; P1 multi-doc          │                                           │
├─────────────────────────────────┴───────────────────────────────────────────┤
│ Saved draft revision 7             [Back]   [Continue / Review]            │
└─────────────────────────────────────────────────────────────────────────────┘
```
S15 accepts validated native PDF or authorized library version, upload progress/errors, ordered item list; P0 one PDF, P1+ multi-doc reorder, conditional upload/normalize unsupported formats. File bytes version/digest immutable; save pointer only after verify readback. S16 recipient email/name/role/order/item assignment, issuer/identity not inferred from email, warn missing required signer, P0 two sequential, multiple roles/groups/conditional after phase. S17 field placement ownership and style. S18 sends only when preflight passes exact expected revision/snapshot, shows docs versions & field counts/recipient route, deadline/subject/message/minimal defaults in P0 and reminder/config P1. Explicit send consent, no accidental send through template/AI, no duplicate on retry; pending mail delivery not signed. Back/edit only DRAFT; stale expected revision requires reload/merge; correction after SEND S39 guarded successor/reissue. Save draft/restore from server, not fake saved.
## G2. Full-screen Document Preparation Editor S17 & reusable template S21, advanced S42
```text
┌──────────────── TrustSign / contract.pdf v2 / [Saved] / [Review] ──────────┐
│ Item ▼   Recipient: Minh (signer 1) ▼   Page 2 / 4   Zoom 100% [−] [+]      │
├────────────────┬─────────────────────────────────────────┬────────────────┤
│ FIELD PALETTE  │ PDF canvas + overlays                   │ PROPERTIES     │
│ Signature      │ ┌───────────── Page 2 ───────────────┐  │ Type Signature │
│ Initials       │ │ … Source text …                    │  │ Assigned Minh  │
│ Date signed    │ │ [Signature — Minh]                 │  │ Required ☑     │
│ Name / Email   │ │ [Text — recipient 2]              │  │ Page 2         │
│ Company/Text   │ │                                    │  │ x y w h        │
│ Checkbox       │ └────────────────────────────────────┘  │ Delete/undo    │
│ [phase gated]  │ Next missing field / page navigator     │ Thumbnails tab │
├────────────────┴─────────────────────────────────────────┴────────────────┤
│ Draft revision 7 • no cryptographic signature created • P1 multi-document │
└───────────────────────────────────────────────────────────────────────────┘
```
D03 fields env.field_definitions: item_id, recipient_id, page_no, x,y,width,height normalized CropBox top-left after rotation, rotation, label, required/read_only, constraints_json schema. doc.document_versions.page_geometry is parser-derived authoritative page dimensions and CropBox/rotation. Never persist screen pixels. 
- Page canonical coordinate range: normalized [0,1] on rotated CropBox with top-left origin and pinned page geometry; x,y nonnegative, w,h>0, x+w and y+h ≤1, page_no physical 1-based. For actual rendered overlay width W,height H in CSS pixels at chosen zoom (exclude margin/page gap; devicePixelRatio only canvas backing pixels), map rectangle (x*W, y*H, w*W, h*H). On drop/resize inverse from viewport rect after subtracting page origin/scroll via matching PDF.js viewport transform; divide by W,H. For page rotations 90/180/270 use PDF.js viewport/inverse mapping of corners based on pinned CropBox/rotation; server computes canonical transform, do not multiply zoom twice or swap width indiscriminately. Verify server rounds numeric scale and geometry, expected draft revision, item/recipient/page same frozen/draft scope. PDF signed bytes remain immutable.
- Zoom, vertical scroll, multi-page and document switch recompute display only; no normalized position drift. Drag-and-drop plus keyboard nudge and numeric controls. Resize bounds and required size/field type, assigned owner check; users can select existing field and remove/change only DRAFT with permission. Source field suggestions candidate only. P0 signature/text minimum (exact phase from requirements), initials/date/name/email/company/checkbox advanced typed palette as target P1/P2, not silently enable unsupported field. Undo/redo may use local edit stack before save; after server conflict don't overwrite concurrent draft. Autosave explicit saved/unsaved/error states; review flushes known revision only. Validation server authoritative. For mobile, preview/read-only author fallback with clear message; recipient fields still accessible separately. 
## G3. Recipient signing portal S22–25 — separate shell
```text
┌────────── TrustSign • Được [Người gửi mẫu] mời ký • Tiến độ 1/2 ──────────┐
│ current assignment / document v1 / preview digest suffix / review state   │
├──────────────── PDF viewer + assigned fields ───────────┬─────────────────┤
│ Page preview, signature field (appearance preview only) │ AI trợ đọc      │
│ page controls, zoom, next required field                │ Version v1      │
│ Required field checklist / Save assigned values         │ Summary / hỏi   │
│                                                        │ Source cards    │
│                                                        │ Không đủ nguồn  │
├────────────────────────────────────────────────────────┴─────────────────┤
│ [Từ chối]     [Hoàn tất trường & xem bản chuẩn bị]                        │
│ Step confirm exact reviewed digest → consent → fresh MFA → processing     │
└───────────────────────────────────────────────────────────────────────────┘
```
Email invitation redemption via /sign/invite then scoped verified account and assignment, no implicit org membership. Identity/cert pending access only scoped read if allowed, not sign. S23 shows current authorized items, only assigned fields. Recipient appearance editor separate from actual signature; no sender palette/add arbitrary fields. P0 AI optional and read-only exact rendered/authorized snapshot; no AI action to sign, send, edit fields, or data outside grant. 
Signing process: create exact immutable prepared review BEFORE READY → view candidate PDF and required fields/cert/status/versions → fresh step-up proof bound SIGN_REVIEW/session (no bearer) + explicit consent → server consumes once in same Core transaction → durable signing job (internal, not UI) → verify before publish/commit → status polling, unknown reconcile separate. If version/field/attachments/permission/route/head/stale render changed, dismiss old consent/AI and obtain new review; no silent reuse. Display processing/unknown/pending (do not retry blindly), success only after durable signature; distinguish “bạn đã ký” and “hồ sơ hoàn tất”. Decline choice confirmation and result. Download only scoped allowed artifact/complete, evidence report label no legal claim. 
## H. AI document intelligence
Side panel in S12/S23 is priority (document context, current version/revision, summary, question, citation cards and page jumps to authorized exact source, insufficient/contradiction/error/stale), no persistent recipient chat and no outside sources by default. Sender/reviewer may confirm candidate metadata explicitly in S12; signer reads. S30 target later scoped multi-doc and history only if backend authorizes; never read sender chats from recipient assignment. S31 target portfolio list type/parties/effective/expiration/amount, confirmed obligations and renewal alert derived with reviewer validation, verified/signed status separate from legal effect. Advanced OCR/classification/compare/playbook/field suggestions P1/P2 and curated egress P3, not P0 requirement. AI candidate output not legal advice.


---

# D04 Information Architecture & permission-aware navigation

Canonical frontend paths in [route registry](../generated/screen-list.md) and [sitemap](ui-contract.md), 59 stable product screens + S00 technical public entry, not one screen per feature. Visible menu entry is derived from server session+scope/user capability and feature phase; backend remains authority. URL navigation cannot create authorization. 
## Workspace shells
| Shell | Audience | Navigation / gates |
|---|---|---|
| Public entry (technical) | visitor | /, links only implemented registration/login; planned-only language. No workspace/nav authority. |
| Auth / onboarding | visitor, preauth or account | S01 email, S02 OTP + fresh credential completion, S03 login, S04 MFA challenge, S09 minimal account shell; recover planned. Active session does not yet route to S06 workspace; only after Slice S02 contract. Never trust return URL. |
| Personal workspace | account's personal membership | overview, my documents, envelopes, inbox when scope contract exists, templates, allowed AI/repo; own settings/profile and certificates. |
| Organization workspace | active org member | same resource groups scoped by ACL, role-aware create/share/send/report/AI, org admin settings only by capability. Workspace switch invalidates stale queries and requires live membership; no cross-tenant counts. |
| Sender workflow | authorized sender/delegate scoped draft | document library→envelope list→create files→recipients→fields→review/send→detail/evidence. Editor full-screen. Explicit safe exit, draft revision. Later bulk, correction, template and advanced routing. |
| Recipient signing portal | verified account plus invite-derived assignment | /sign/invite exchange, review, confirm, result; no organization sidebar/manage routes, no access to other assignments or sender history. Step-up and consent distinct, grant not key use. AI panel only exact active permitted preview. |
| Public verification | verifier/visitor | /verify upload→report scoped receipt; no library or private data, trust pack/report scope. Unknown status displayed, no legal guarantee. |
| Trust/admin workspace | account own cert S26, delegated PKI operator/system admin | own certificate status/request, limited operator review/operations, explicit capabilities. No self-approve/general document/key visibility; root policy curation decision OPEN. |
| Intelligent agreements | ACL-authorized member | repository list/detail, search, metadata & source preview, parties/sets/worksheet/obligations and renewal P1/P2. Scope/filter before counts/export. |
| AI workspace | authorized doc viewer/reviewer | S12/S23 contextual panel first; S30 standalone/multi-doc later, scope selector, citations, stale/deny/unknown, no sign/send/ACL tools. |
| Advanced authoring | sender/template/form/workflow author/connector manager | template, forms, generation, clause/playbooks, request/review, workflow design/runs, integrations consent; published immutable versions, explicit user review, no hidden AI mutation. |

## Global and sidebar order (display conditional)
Topbar: workspace switch (personal/org), breadcrumb (from route), notifications badge if enabled, profile/security menu; when narrowed recipient or public verify use independent minimal shell without workspace switch. 
Main sidebar: Tổng quan • Hộp thư ký (only once list API approved) • Ký kết • Tài liệu • Mẫu tài liệu • Trợ lý AI • Hợp đồng • Xác minh • Tổ chức/Cài đặt • menu Nâng cao (form/workflow/CLM, phase-conditioned). "Tạo yêu cầu ký" primary command visible only if create permission.
Admin is separate route group, active session and capability; personal certificate available without org admin. Unknown/not-yet-implemented routes absent or clearly phase-disabled, no fake controls. Avoid redundant separate screens for one feature; shared screen region owner from specs.

## User journeys
1. Sender path across slices: S00→S01→S02→S03/S04→S09 account shell (current S01)→S06 / selected workspace (Slice S02)→S11/S12 upload→S14 or create CTA→S15 files→S16 recipients→S17 fields→S18 review→S19 tracking→S29 evidence. P1/P2 template S20/S21/S41, bulk S38, advanced route S43, correction S39 if allowed, no signed overwrite.
2. External recipient: invitation S22 → own account/login and identity enrollment/cert if needed S26 (return safe context) → S23 assigned review/fields + optional AI → pre-consent exact READY review → S24 consent & fresh MFA → S25 durable result/unknown. Decline explicit. Never show private internal signing gateway or arbitrary key call.
3. Verify: S27 uploaded PDF only→S28 per-axis status; receipt stored scoped, no URL token, no tenant browsing. Pack/CRL historical limits OPEN, no false green.
4. Document AI: S12 chosen version summary/metadata review and citations; S23 scoped read-only panel; future S30 scoped multi-doc/context, S31 agreement inventory; advanced S60/61/schema/review, S62/63 portfolio. Disable stale/changed preview; no AI signing/action.
5. Admin: S09 user security; S10 S37 scoped org roles/branding/delegation; S33/S34 system/PKI scoped capability split; S44 retention/policy; S45 public status curated only.
6. P2/P3: S64 request→S65 review/approval→S15 explicit draft; S67 forms→S68 instance scope→S69 generation candidate→S15; S35/S70 workflow design→S71 runs, S72 adapter config, S73 AI proposal only through authorized UI. All phase guards, no P0 expansion forced.
 
## Permission-aware implementation contract
For every route, resolve session realm (account vs recipient grant vs form instance vs public receipt), workspace capability & exact resource scope. Render allowed operations/phase only; deny stale/revoked resource on server. Sidebar nav groups derived from authorized routes, no count before ACL. Never infer admin all documents or PKI key rights. Use the [screen list](../generated/screen-list.md) for routes and the linked screen specs for states and validation. S07 and other missing APIs remain OPEN, do not fabricate route response.


---

# Responsive rules — proposed, D08 validation NOT_RUN
| Width | Main workspace | Wizard / editor | Signing / verification / AI |
|---|---|---|---|
| <640px | single column, drawer nav, 16px gutters, tables cards or controlled horizontal scrolling with sticky key column | stepper compact, inputs full width; PDF preparation read-only preview if placement unsupported; explicitly unavailable authoring not fake editable | mobile-first PDF zoom/pagination, bottom sticky action with safe area, fields next required; AI panel as sheet, dismiss and restore focus; verifier upload/results stacked |
| 640–767 | reduced nav, single-column list + detail, cards | forms vertical, preview read-only, no conflicting two panels | signing & verifier single-column; source citation opens page then returns to question |
| 768–1023 | collapsible 64 side rail, 8-col grid, filter sheet | tablet: collapsible field/property drawers; only desktop/tablet supported placement with zoom & pointer+keyboard validated; if unsupported readonly | PDF main with collapsed AI or sheet, sticky sign progress |
| 1024–1279 | 248 or 64 sidebar, topbar 64; table/scoped empty | left 240 + canvas; right property panel collapses to drawer to preserve PDF width | signer PDF + optional 360 panel, collapsed when canvas too narrow; verifier report cards |
| 1280–1535 | 12-col grid, content max1440, detail panel | full editor 240/center/320, canvas scroll independent and topbar sticky | side-by-side PDF and AI (360/400), verification report dimensions |
| ≥1536 | content max1440 and centered for dashboard, full editor width | wider PDF canvas, do not stretch controls/paragraph line length | room for side panel and thumbnails, consistent max-width text |
Rules: no transform CSS that changes canonical PDF coordinates without mapping; do not use screen pixels as persisted geometry. Overlay does not alter SOURCE PDF, active version/revision labels visible. When panning/zooming, controls preserve keyboard and focus. Desktop authoring restrictions declared in UI; mobile can review/send only if preflight valid and no missing fields, never offer "skip" validation. Workspace switch clears stale query/state, re-check permissions. Dialogs return focus. Modals overflow scroll; never hide required action below inaccessible fold. Test 320px reflow, 200% zoom, keyboard, long Vietnamese labels, error/empty, PDF complex content; no claims tested.


---

# D04 Sitemap and navigation map (59 product screens + S00 public technical entry)
Permission-aware groups; navigation entry is not authorization, only server capability and resource/assignment scope decide. Feature flags prevent unsupported phase actions.

## Public Entry (technical)
- [S00 Trang chủ](../screens/S00_public-landing/spec.md) — /

## Auth / Onboarding
- [S01 Đăng ký](../screens/S01_dang-ky/spec.md) — /register
- [S02 Xác minh email](../screens/S02_xac-minh-email/spec.md) — /register/verify
- [S03 Đăng nhập](../screens/S03_dang-nhap/spec.md) — /login
- [S04 MFA challenge](../screens/S04_mfa-challenge/spec.md) — /login/challenge
- [S05 Khôi phục mật khẩu](../screens/S05_khoi-phuc-mat-khau/spec.md) — /recover

## Personal / Organization Workspace
- [S06 Workspace overview](../screens/S06_workspace-overview/spec.md) — /w/:workspaceId
- [S07 Hộp thư ký](../screens/S07_hop-thu-ky/spec.md) — /w/:workspaceId/inbox
- [S08 Hồ sơ & preferences](../screens/S08_ho-so-preferences/spec.md) — /settings/profile
- [S09 Tài khoản & bảo mật](../screens/S09_tai-khoan-bao-mat/spec.md) — /settings/security
- [S10 Tổ chức & thành viên](../screens/S10_to-chuc-thanh-vien/spec.md) — /w/:workspaceId/settings/org
- [S36 Contacts](../screens/S36_contacts/spec.md) — /w/:workspaceId/contacts
- [S37 Workspace policies & delegation](../screens/S37_workspace-policies-delegation/spec.md) — /w/:workspaceId/settings/access

## Sender Documents
- [S11 Kho tài liệu](../screens/S11_kho-tai-lieu/spec.md) — /w/:workspaceId/documents
- [S12 Chi tiết Document](../screens/S12_chi-tiet-document/spec.md) — /w/:workspaceId/documents/:documentId
- [S13 So sánh phiên bản](../screens/S13_so-sanh-phien-ban/spec.md) — /w/:workspaceId/documents/:documentId/compare

## Envelope Builder and management
- [S14 Envelope list](../screens/S14_envelope-list/spec.md) — /w/:workspaceId/envelopes
- [S15 New/draft step Files](../screens/S15_new-draft-step-files/spec.md) — /w/:workspaceId/envelopes/:envelopeId/edit/files
- [S16 Draft step recipients](../screens/S16_draft-step-recipients/spec.md) — /w/:workspaceId/envelopes/:envelopeId/edit/recipients
- [S17 Field editor](../screens/S17_field-editor/spec.md) — /w/:workspaceId/envelopes/:envelopeId/edit/fields
- [S18 Review & send](../screens/S18_review-send/spec.md) — /w/:workspaceId/envelopes/:envelopeId/review
- [S19 Envelope detail](../screens/S19_envelope-detail/spec.md) — /w/:workspaceId/envelopes/:envelopeId
- [S38 Bulk send](../screens/S38_bulk-send/spec.md) — /w/:workspaceId/envelopes/batches/:batchId
- [S39 Correct](../screens/S39_correct/spec.md) — /w/:workspaceId/envelopes/:envelopeId/correct
- [S40 Reports](../screens/S40_reports/spec.md) — /w/:workspaceId/reports
- [S42 Field rules](../screens/S42_field-rules/spec.md) — /w/:workspaceId/envelopes/:envelopeId/field-rules
- [S43 Advanced routing](../screens/S43_advanced-routing/spec.md) — /w/:workspaceId/envelopes/:envelopeId/routing

## Template workspace
- [S20 Template list](../screens/S20_template-list/spec.md) — /w/:workspaceId/templates
- [S21 Template editor](../screens/S21_template-editor/spec.md) — /w/:workspaceId/templates/:templateId/versions/:templateVersionId/edit
- [S41 Template composition](../screens/S41_template-composition/spec.md) — /w/:workspaceId/templates/compositions

## Recipient Signing portal
- [S22 Invitation/access gate](../screens/S22_invitation-access-gate/spec.md) — /sign/invite
- [S23 Signing/approval portal](../screens/S23_signing-approval-portal/spec.md) — /sign/:assignmentId/review
- [S24 Confirm intent & authorization](../screens/S24_confirm-intent-authorization/spec.md) — /sign/:assignmentId/confirm
- [S25 Recipient result](../screens/S25_recipient-result/spec.md) — /sign/:assignmentId/result

## Trust, PKI & public verification
- [S26 Chứng thư/khóa cá nhân](../screens/S26_chung-thu-khoa-ca-nhan/spec.md) — /account/certificates
- [S27 Independent verify input](../screens/S27_independent-verify-input/spec.md) — /verify
- [S28 Verification report](../screens/S28_verification-report/spec.md) — /verify/:verificationId
- [S29 Evidence & audit](../screens/S29_evidence-audit/spec.md) — /w/:workspaceId/envelopes/:envelopeId/evidence

## AI / Agreement intelligence
- [S30 AI assistant](../screens/S30_ai-assistant/spec.md) — /w/:workspaceId/ai
- [S31 Agreement inventory/detail](../screens/S31_agreement-inventory-detail/spec.md) — /w/:workspaceId/agreements
- [S60 Extraction schemas & review](../screens/S60_extraction-schemas-review/spec.md) — /w/:workspaceId/intelligence/extraction-schemas
- [S61 Playbook review & suggested redlines](../screens/S61_playbook-review-suggested-redlines/spec.md) — /w/:workspaceId/intelligence/review/:documentVersionId
- [S62 Import/party/hierarchy/sets](../screens/S62_import-party-hierarchy-sets/spec.md) — /w/:workspaceId/agreements/organization
- [S63 Worksheets, portfolio reports & calendar](../screens/S63_worksheets-portfolio-reports-calendar/spec.md) — /w/:workspaceId/agreements/insights

## Notifications
- [S32 Notifications](../screens/S32_notifications/spec.md) — /w/:workspaceId/notifications

## Administration / Policy
- [S33 System administration](../screens/S33_system-administration/spec.md) — /admin/accounts
- [S34 System health & policy](../screens/S34_system-health-policy/spec.md) — /admin/ops
- [S44 Retention, trust & workspace policy](../screens/S44_retention-trust-workspace-policy/spec.md) — /w/:workspaceId/settings/policies
- [S45 Service status](../screens/S45_service-status/spec.md) — /status

## Workflow Builder / integration
- [S35 Workflow automation](../screens/S35_workflow-automation/spec.md) — /w/:workspaceId/workflows
- [S70 Workflow designer](../screens/S70_workflow-designer/spec.md) — /w/:workspaceId/workflows/designer
- [S71 Workflow runs & analytics](../screens/S71_workflow-runs-analytics/spec.md) — /w/:workspaceId/workflows/runs
- [S72 Integration/API client & connector config](../screens/S72_integration-api-client-connector-config/spec.md) — /w/:workspaceId/settings/integrations
- [S73 Agent proposal builder](../screens/S73_agent-proposal-builder/spec.md) — /w/:workspaceId/settings/agent-proposals

## Forms / generation / CLM request
- [S64 Request inbox/queue](../screens/S64_request-inbox-queue/spec.md) — /w/:workspaceId/agreement-requests
- [S65 Request detail/negotiation](../screens/S65_request-detail-negotiation/spec.md) — /w/:workspaceId/agreement-requests/:requestId
- [S66 Clause library/playbook admin](../screens/S66_clause-library-playbook-admin/spec.md) — /w/:workspaceId/settings/playbooks
- [S67 Web Form builder/library](../screens/S67_web-form-builder-library/spec.md) — /w/:workspaceId/forms/builder
- [S68 Form instance](../screens/S68_form-instance/spec.md) — /forms/:instanceId
- [S69 DocGeneration designer/preview](../screens/S69_docgeneration-designer-preview/spec.md) — /w/:workspaceId/document-generation

## Activation navigation boundary
S01 login goes authenticated account-only S09; S02 introduces S06 live workspace context, not mock counts. S03 document and S04 signing links require mounted route and real permission. S07 inbox only with own-assignment list; external recipient assignment is not membership, no sender workspace S07/S32. S10 invite entry is verified account/session + invite proof BEFORE membership; after accept, live membership permits org member mode. UI shows only actual capabilities; all future route names are conceptual.
