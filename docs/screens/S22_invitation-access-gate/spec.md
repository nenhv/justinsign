# S22 — Invitation/access gate

> D05: UI pattern retained; only active S01 operation IDs in current OpenAPI are contract candidates. Future regions/endpoints are roadmap illustrations, not frozen implementation.

**Status:** D04 PROPOSED, NOT_RENDERED, not READY_FOR_IMPLEMENTATION. **Route:** /sign/invite. Frontend only, not API route.

**Actor:** Authenticated verified invited account; external signup flow when needed

**Purpose:** Đổi lời mời thành quyền assignment hẹp, không cấp workspace membership hoặc chứng thư tự động.

**Phase:** - P0
- P1
- P2
- P3

**Related features:** [F10-01](../../features/F10-01_truy-cap-invite-va-xac-thuc-recipient/technical-spec.md), [F10-07](../../features/F10-07_tu-ky-ho-so-va-trai-nghiem-host-ky-truc-tiep/technical-spec.md), [F10-09](../../features/F10-09_access-code-bo-sung-theo-risk-policy/technical-spec.md), [F10-10](../../features/F10-10_dieu-khoan-su-dung-ho-so-ky-va-tai-chap-thuan/technical-spec.md), [F10-11](../../features/F10-11_embedded-portal-trong-ung-dung-ngoai/technical-spec.md), [F11-01](../../features/F11-01_identity-enrollment-noi-bo/technical-spec.md), [F11-06](../../features/F11-06_adapter-nha-cung-cap-dinh-danh-chung-thu-ngoai/technical-spec.md)

**Related workflows:** [WF-04](../../flows/WF-04_sinh-khoa-cap-cert-m11.md), [WF-09](../../flows/WF-09_ky-mot-nguoi-m09m12.md), [WF-12](../../flows/WF-12_nguoi-nhan-ben-ngoai-m10-m11.md), [WF-36](../../flows/WF-36_external-adapter.md)

## Permissions and access boundary

GET link preview inert; no metadata disclosure. Authenticated POST with CSRF, own ACTIVE verified account and exact email match, live invitation/assignment/snapshot/epoch/expiry, one-use token. Wrong account never consumes token. Scoped recipient grant only; no workspace membership, identity proof or sign authorization.

## Layout regions / components

- Recipient mobile shell
- TrustSign identity header
- Invitation access card + sign-in/verify route
- Account mismatch error
- Enrollment step/status
- Disclosure/access-code phase panel

## ASCII wireframe

```text

[TrustSign secure invitation]
[Sign in to matching verified email]
[Continue] [Create account]
[Identity enrollment if required]
[Access code / disclosure when policy requires]
[Open assigned document]

```

## Data inventory (logical, not DTO)

Generic invitation status and safe next action, authenticated account email, expiry only when authorized, scope/role, enrollment or certificate requirement before signing. Never render raw invite secret after redemption; no external recipient library or cross-assignment lookup.

## Browser API mapping — current S01 only
No mounted contract for this roadmap screen. Define minimal API at relevant slice; previous D04 candidates in historical snapshot.

## Interactions

- Invitation link opens gate without consuming GET
- authenticate or register and verify email separately
- redemption uses one-use token via authenticated POST then scrub URL/history and route assignment
- Wrong account generic denial, sign out safely without exposing invite payload
- If signer needs enrollment route S26 or show pending status; allow already permitted assigned review before cert but disable digital signing
- Approve/view may follow assignment policy without certificate
- P2 code after redemption and before review, bounded attempts

## Form validation and state guards

- Verified normalized email match and active session
- token expiry and epoch
- fixture approval not legal KYC
- no TOTP/email interchange

## States

- **loading:** Check session / redeem pending
- **empty:** No eligible invitation; ask sender for fresh link
- **error:** Generic invalid/expired/replayed/mismatch; no recipient details
- **success:** Grant redeemed and S23 open only if eligible
- **disabled:** No continue on wrong account, enrollment waiting where required
- **conditional:** P1 disclosure P2 code P3 embedded fixture separate condition

## Responsive behavior

Mobile single centered card, 44px buttons, no workspace sidebar

## Accessibility

Focus error summary; password manager/autofill with labels; no paste block on code; error text not reveal other account

## Security surface

- Do not log or persist invitation token; scrub initial link URL before ordinary navigation, enforce Referrer-Policy and no-store
-  GET scanner not consume
-  POST csrf
-  no auto membership
-  external identity enrollment not email proof
-  no legal certificate claim

## Review amendments / unresolved decisions

- DEC-03 user approved own account + manual fixture review; invite is not org membership or key authorization. S05 minimum independent operator review required; full P1 queue is not P0.

## Acceptance criteria (proposed, NOT_RUN)

- UIAC-S22-01: GET preview cannot consume — NOT_RUN

- UIAC-S22-02:  wrong verified email denied without metadata — NOT_RUN

- UIAC-S22-03:  already redeemed same session only idempotent — NOT_RUN

- UIAC-S22-04:  signer awaiting cert cannot bypass via URL — NOT_RUN

- UIAC-S22-05:  token absent after redeem — NOT_RUN

## Source basis (static, observation, proposed)

- DOC: D01 research sources DS-IDENT-01/02/06 official support
- DOC: Documenso pinned verify-email route
- OBS: D01 screenshot onboarding step 2/3 as prior visual evidence, not reopened
- PROPOSED: screens/S22_invitation-access-gate/spec.md + D03 operation registry, no live test
- DOC: D01 UXS08 https://github.com/docusealco/docuseal/blob/9147d81883d646429e0f069a3d31e0cda8a376c5/app/javascript/submission_form/verification_step.vue#L1-L200 — verification progress/error, not trust assurance.

## OPEN / scope notes

- Self-sign draft S15/appropriate sender flow; issuer review admin separate. Route /sign/invite receives transient invitation token mechanism OPEN; do not place in persistent URL/history.

No claim actual UI rendered or tested, no Stitch call. D04 design tokens [canonical JSON](../../system/design-tokens.json).
