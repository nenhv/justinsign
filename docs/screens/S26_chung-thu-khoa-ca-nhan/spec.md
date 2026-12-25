# S26 — Chứng thư/khóa cá nhân

> D05: UI pattern retained; only active S01 operation IDs in current OpenAPI are contract candidates. Future regions/endpoints are roadmap illustrations, not frozen implementation.

**Status:** D04 PROPOSED, NOT_RENDERED, not READY_FOR_IMPLEMENTATION. **Route:** /account/certificates. Frontend only, not API route.

**Actor:** Personal authenticated account (including external signer)

**Purpose:** Quản lý enrollment, issuance, public cert status; private key non-exportable and assurance honest.

**Phase:** - P0
- P1
- P3

**Related features:** [F11-01](../../features/F11-01_identity-enrollment-noi-bo/technical-spec.md), [F11-02](../../features/F11-02_sinh-khoa-va-cap-chung-thu/technical-spec.md), [F11-03](../../features/F11-03_trang-thai-thu-hoi-va-gia-han/technical-spec.md), [F11-04](../../features/F11-04_trust-anchors-va-public-metadata/technical-spec.md), [F11-05](../../features/F11-05_hang-doi-enrollment-renewal-va-duyet-danh-tinh-noi-bo/technical-spec.md), [F11-06](../../features/F11-06_adapter-nha-cung-cap-dinh-danh-chung-thu-ngoai/technical-spec.md)

**Related workflows:** [WF-04](../../flows/WF-04_sinh-khoa-cap-cert-m11.md), [WF-12](../../flows/WF-12_nguoi-nhan-ben-ngoai-m10-m11.md), [WF-17](../../flows/WF-17_xac-minh-pdf-m13.md), [WF-18](../../flows/WF-18_thu-hoi-cert-m11-m13.md), [WF-36](../../flows/WF-36_external-adapter.md)

## Permissions and access boundary

Account-global own enrollment/cert only, including external signer; no organization membership requirement. Independent PKI operator review via minimal separate S05 decision capability, no self approval. Exact current enrollment/issuance/issuer and purpose-bound step-up for revocation; public certificate download only, never Transit private key.

## Layout regions / components

- Account shell or recipient-safe return link
- Enrollment steps
- CertificateCard list + detail
- Revocation dialog
- Public trust pack info

## ASCII wireframe

```text

[Identity enrollment] [Pending reviewer]
[Certificates] [Fingerprint] [Issuer]
[Active / Expiry / Revoked]
[Request issuance] [Renew P1] [Revoke]
[Public certificate only]

```

## Data inventory (logical, not DTO)

Enrollment and review state, approved fixture assurance, cert public subject/fingerprint/issuer/valid periods, local block/revocation status and safe issuance/revoke outcomes. Distinguish dates from current status. Renewal later after policy proof.

## Browser API mapping — current S01 only
No mounted contract for this roadmap screen. Define minimal API at relevant slice; previous D04 candidates in historical snapshot.

## Interactions

- Explain mailbox proof not proof of legal identity
- request fixture enrollment explicit assurance disclosure
- review status pending/rejected/approved no self approval
- request own cert after approval, poll job
- display cert public identity/fingerprint/issuer/valid dates/assurance
- show public DER download only
- revocation requires fresh contextual step-up
- renew creates new cert, does not rewrite old evidence
- return to assignment recheck current cert grant

## Form validation and state guards

- Account self only
-  enrollment approval/reviewer separate
-  status server canonical
-  valid dates not substitute for status
-  no private key export

## States

- **loading:** Load own enrollment/cert status
- **empty:** No cert; request enrollment
- **error:** Issuance pending/failed/review rejected; reason safe
- **success:** Active confirmed cert (internal CA)
- **disabled:** No request until approved or if job pending
- **conditional:** P1 renewal; P3 fixture provider only if enabled

## Responsive behavior

Responsive stacked certificate cards; recipient navigation return only own authorized assignment

## Accessibility

Fingerprint expandable/copy with announcement; timeline labels; dialog reason and consequence explicit

## Security surface

- OpenBao Transit signs server-side
-  no raw key, CSR secret or provider token
-  revocation does not imply historically all signatures invalid
-  email vs fixture assurance explicit

## Review amendments / unresolved decisions

- S05 minimum independent operator decision UI/command for synthetic fixture before issuance; no full P1 queue promised. SEC-REV-03/API-04 revoke/renew/operator step-up exact purpose and target order pending; sensitive action disabled until resolved.

## Acceptance criteria (proposed, NOT_RUN)

- UIAC-S26-01: Nonapproved enrollment cannot request cert — NOT_RUN

- UIAC-S26-02:  key never in response — NOT_RUN

- UIAC-S26-03:  revoked cert blocks new signing — NOT_RUN

- UIAC-S26-04:  approval not equated to accredited CA — NOT_RUN

- UIAC-S26-05:  old evidence remains — NOT_RUN

## Source basis (static, observation, proposed)

- DOC: D01 DS-IDENT-06 separates account check from proofing
- PROPOSED TrustSign internal CA / D03 trust registries
- PROPOSED: screens/S26_chung-thu-khoa-ca-nhan/spec.md + D03 operation registry, no live test

## OPEN / scope notes

- P0 listMyEnrollments P1; resume after reload pending known enrollment ID storage/access needs approved flow; review administration S34; step-up purpose context per D03.

No claim actual UI rendered or tested, no Stitch call. D04 design tokens [canonical JSON](../../system/design-tokens.json).
