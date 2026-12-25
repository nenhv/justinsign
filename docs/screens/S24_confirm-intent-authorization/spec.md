# S24 — Confirm intent & authorization

> D05: UI pattern retained; only active S01 operation IDs in current OpenAPI are contract candidates. Future regions/endpoints are roadmap illustrations, not frozen implementation.

**Status:** D04 PROPOSED, NOT_RENDERED, not READY_FOR_IMPLEMENTATION. **Route:** /sign/:assignmentId/confirm. Frontend only, not API route.

**Actor:** Eligible authenticated SIGNER with current assignment access grant and active cert (signature authorization not yet created)

**Purpose:** Review prepared PDF exact bytes, confirm intent manually, obtain fresh TOTP proof bound review and submit only once.

**Phase:** - P0
- P1
- P2

**Related features:** [F01-02](../../features/F01-02_dang-nhap-va-mfa-totp/technical-spec.md), [F10-03](../../features/F10-03_xac-nhan-y-chi-ky-va-step-up/technical-spec.md), [F10-08](../../features/F10-08_guided-responsive-signing-accessibility-va-offline-draft/technical-spec.md), [F10-09](../../features/F10-09_access-code-bo-sung-theo-risk-policy/technical-spec.md), [F10-10](../../features/F10-10_dieu-khoan-su-dung-ho-so-ky-va-tai-chap-thuan/technical-spec.md), [F12-01](../../features/F12-01_signature-authorization-signing-gateway/technical-spec.md), [F12-02](../../features/F12-02_tao-cms-pades-multi-sign-incremental/technical-spec.md), [F12-03](../../features/F12-03_verify-output-commit-va-retry-an-toan/technical-spec.md)

**Related workflows:** [WF-02](../../flows/WF-02_dang-nhap-mfa-m01-m02.md), [WF-09](../../flows/WF-09_ky-mot-nguoi-m09m12.md), [WF-10](../../flows/WF-10_ky-nhieu-nguoi-tuan-tu-m09m12.md), [WF-11](../../flows/WF-11_ky-song-song-ve-nghiep-vu-m09-m12.md), [WF-12](../../flows/WF-12_nguoi-nhan-ben-ngoai-m10-m11.md), [WF-14](../../flows/WF-14_huy-yeu-cau-m09.md), [WF-16](../../flows/WF-16_hoan-tat-envelope-m09-m12-m14-m18.md)

## Permissions and access boundary

Live own account/session and exact assignment access grant + eligible signer state + current item head and active enrolled cert. Prepare without Transit before consent. Review read only to exact prepared bytes and scope; final submission consumes fresh purpose-bound MFA proof and creates one-use signing authorization; never browser access to key/gateway.

## Layout regions / components

- Recipient header + stepper Review → Confirm → Result
- PDFViewer exact frozen preview read only
- CertificateCard internal CA
- Disclosure + consent unchecked
- MFA challenge modal
- Sticky explicit sign

## ASCII wireframe

```text

[Exact preview review #] [Expires]
[Frozen PDF / SHA-256 details]
[Certificate fingerprint, issuer, assurance]
[ ] I intend to sign this exact document
[Confirm intent] → [TOTP] → [Sign digitally]
[Back to review]

```

## Data inventory (logical, not DTO)

Prepared review reference/expiry, exact immutable preview digest and base revision, cert fingerprint/issuer/assurance, assigned fields and explicit consent. Fresh MFA challenge status; opaque durable job state after submit. No raw key, signed attrs injection or authority from browser data.

## Browser API mapping — current S01 only
No mounted contract for this roadmap screen. Define minimal API at relevant slice; previous D04 candidates in historical snapshot.

## Interactions

- Load review belonging to assignment/session, check READY and expiry
- Render exact prepared preview bytes from authenticated stream
- show cert display+fingerprint and assurance internal CA
- show final consent unchecked (not prefilled)
- optional policy disclosure separate from legal significance
- press Confirm to begin SIGN_REVIEW reviewId challenge
- enter TOTP and verify one-time proof
- show explicit final submit bound reviewId/proofId, explicitConsent true
- on success route S25 status
- network timeout poll status/idempotent replay exact operation only
- on stale/expired/changed cert or policy return S23 and obtain new consent/proof, never reuse
- back clears proof/consent

## Form validation and state guards

- Live current review and backend digest
-  signer eligible
-  exact preview hash
-  cert active
-  required current disclosure if applicable
-  fresh one-use TOTP proof bound actor/session/review, no recovery/email OTP substitute

## States

- **loading:** Preparing frozen preview, no consent enabled
- **empty:** No ready review; return S23
- **error:** Stale or failed, mismatched cert, TOTP error (bounded attempts), unknown result → status only
- **success:** AUTHORIZED/SIGNING_PENDING opaque ID only, not SIGNED
- **disabled:** Expired/pending/offline/no cert/no consent/no MFA; one submit pending
- **conditional:** P1 disclosure/version required only policy; P2 access-code gate does not replace TOTP

## Responsive behavior

Mobile preview first, sticky confirm; full screen TOTP sheet keyboard safe; no tiny hash text, expandable copy

## Accessibility

Consent explicit label with read-aloud summary, focus review alert and MFA field, TOTP input allows paste, timer announced sparingly; no auto sign on Enter outside form

## Security surface

- Browser never calls internal signature authorization broker/gateway/key
-  no client key, CMS, digest injection or raw OTP persisted
-  MFA ≠ signing intent, server consumes proof in transaction
-  consent and exact bytes bound
-  no optimistic SIGNED

## Review amendments / unresolved decisions

- Exact prepared review READY before consent, no silent re-prepare. Assignment READY does not imply prepared review ready. SIGN_REVIEW proof purpose and context exact; concrete transport/DTO deferred to S06 P06.

## Acceptance criteria (proposed, NOT_RUN)

- UIAC-S24-01: Consent unchecked on open and on revision change — NOT_RUN

- UIAC-S24-02:  proof from another review fails — NOT_RUN

- UIAC-S24-03:  network lost after POST does not double-sign — NOT_RUN

- UIAC-S24-04:  expired review cannot use previous authorization — NOT_RUN

- UIAC-S24-05:  recovery code never accepted for signature MFA — NOT_RUN

- UIAC-S24-06:  approval role cannot access — NOT_RUN

## Source basis (static, observation, proposed)

- OBS: D01 supplied screenshot document workspace with AI side panel, prior visual evidence, not reopened
- DOC: D01 product/research-sources.md DM-04 pinned Documenso EnvelopeEditor, static reference
- DOC: https://www.docusign.com/products/electronic-signature/features
- PROPOSED: screens/S24_confirm-intent-authorization/spec.md + D03 operation registry, no live test
- DOC official excerpt 24/12/2026: https://support.docusign.com/s/document-item?_LANG=dede&bundleId=yca1573855023892&language=en_US&topicId=uwx1573854978359.html — optional disclosure/finish flow; exact MFA/PKI in TrustSign proposed, not sourced from DocuSign.

## OPEN / scope notes

- F12-01/02/03 crypto and revision chain are backend transitions surfaced by getRecipientSigningStatus; no direct crypto HTTP UI. Challenge proof expiry clock is informational server decisive. P1 disclosure API only when phase enabled.
- OPEN UI scope/contract: F12-01 — Signature Authorization & Signing Gateway; backend-only, related screen or later-phase read-only until exact UI contract approved.
- OPEN UI scope/contract: F12-02 — Tạo CMS/PAdES, multi-sign incremental; backend-only, related screen or later-phase read-only until exact UI contract approved.
- OPEN UI scope/contract: F12-03 — Verify output, commit và retry an toàn; backend-only, related screen or later-phase read-only until exact UI contract approved.

No claim actual UI rendered or tested, no Stitch call. D04 design tokens [canonical JSON](../../system/design-tokens.json).
