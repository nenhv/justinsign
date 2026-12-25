# S28 — Verification report

> D05: UI pattern retained; only active S01 operation IDs in current OpenAPI are contract candidates. Future regions/endpoints are roadmap illustrations, not frozen implementation.

**Status:** D04 PROPOSED, NOT_RENDERED, not READY_FOR_IMPLEMENTATION. **Route:** /verify/:verificationId. Frontend only, not API route.

**Actor:** Public verifier with scoped receipt only; authorized workspace comparison is separate

**Purpose:** Báo cáo độc lập per-axis + provenance; không đánh đồng chữ ký hợp lệ, độ tin cậy CA, hiệu lực pháp lý.

**Phase:** - P0
- P1
- P2

**Related features:** [F11-04](../../features/F11-04_trust-anchors-va-public-metadata/technical-spec.md), [F12-04](../../features/F12-04_timestamp-chuan-va-nang-cap-bang-chung-dai-han-conditional/technical-spec.md), [F13-01](../../features/F13-01_verify-doc-lap-tu-pdf/technical-spec.md), [F13-02](../../features/F13-02_chi-tiet-cert-revision-trust-time/technical-spec.md), [F13-03](../../features/F13-03_xuat-report-kiem-tra/technical-spec.md), [F13-04](../../features/F13-04_xac-minh-bang-bo-cong-cu-doc-lap-offline-va-package/technical-spec.md), [F14-06](../../features/F14-06_authoritative-internal-reference-va-doi-soat-ban-sao/technical-spec.md)

**Related workflows:** [WF-04](../../flows/WF-04_sinh-khoa-cap-cert-m11.md), [WF-16](../../flows/WF-16_hoan-tat-envelope-m09-m12-m14-m18.md), [WF-17](../../flows/WF-17_xac-minh-pdf-m13.md), [WF-18](../../flows/WF-18_thu-hoi-cert-m11-m13.md), [WF-35](../../flows/WF-35_report-export-archive-retention.md)

## Permissions and access boundary

Receipt-bound exact public result of supplied file; no naked result ID, workspace search/hash lookup, original private PDF download or leaf serial enumeration. Public curated trust pack metadata only. Independent verification has no signer key/Core credentials. Report cannot establish app consent or workflow completion.

## Layout regions / components

- Public header
- Overall outcome + file SHA/time/version
- Signature cards and axes table
- Reason code panel
- Report download
- Trust pack provenance

## ASCII wireframe

```text

[Verification INDETERMINATE]
File SHA256 
 checked at 
 policy version
Sig 1   Crypto VALID    ByteRange VALID
Trust UNKNOWN  Revision PERMITTED
Revocation UNKNOWN  Trusted time ABSENT
[Reasons] [Download report] [Verify another]

```

## Data inventory (logical, not DTO)

File/report digest, checkedAt, policy/root pack and validator version, per-signature crypto/ByteRange, revision diff, trusted chain, required current status and historical time basis. Current policy outcome distinct from historical UNKNOWN. Reason labels, receipt expiry and scoped export state if enabled.

## Browser API mapping — current S01 only
No mounted contract for this roadmap screen. Define minimal API at relevant slice; previous D04 candidates in historical snapshot.

## Interactions

- Receipt required on each read, no workspace lookup
- render current policy outcome as returned VALID_AT_CHECK_TIME/INVALID_BY_POLICY/INDETERMINATE and distinct UNSIGNED/UNSUPPORTED/MALFORMED; display checkedAt and internal CA policy, never generic VALID
- each signature index shows crypto, byteRange, trust, revision policy, revocation, claimed vs trusted time and reasons
- claimed time never becomes timestamp evidence
- trustPackVersion, policyVersion, validatorVersion, file and report hashes, checkedAt
- stale required current status means current INDETERMINATE; no trusted historical time rendered UNKNOWN/ABSENT separately even if current check passes
- download immutable report if allowed
- return S27 for new verification, not overwrite history

## Form validation and state guards

- No derived overall from green axes
-  null fingerprint/time display unavailable
-  missing status not valid
-  exact receipt and report TTL

## States

- **loading:** Checking report
- **empty:** No report yet; not equivalent to invalid
- **error:** Receipt expired/invalid, sanitized generic error
- **success:** Report visible, validity as reported
- **disabled:** Download unavailable pending/expired; no mutation
- **conditional:** P1 historical pack/report; P2 authoritative comparison only separate authorized workspace flow

## Responsive behavior

Mobile one signature per collapsible card; summary and reason icons; table scroll desktop

## Accessibility

Use text status and icon, readable hash with copy, region landmark, explanation for technical terms

## Security surface

- Public result derived from supplied PDF only
-  no internal evidence lookup or PII leak
-  report trust not legal advice
-  no current green for unknown required current axis; no historical or legal green from current verdict
-  no private certificate endpoints

## Review amendments / unresolved decisions

- SEC-REV-01/02 OPEN: portable signed CRL retrieval and report checked-time/expiry/coverage wire contract pending. UI cannot invent new fields or show legal/global valid; display existing axis with checkedAt/unknown, unsupported display states explicitly disabled. API-10 receipt guard applied.

## Acceptance criteria (proposed, NOT_RUN)

- UIAC-S28-01: VALID crypto with UNKNOWN trust renders both and no legal claim — NOT_RUN

- UIAC-S28-02:  stale revocation not GOOD — NOT_RUN

- UIAC-S28-03:  unsigned is distinct — NOT_RUN

- UIAC-S28-04:  claimedTime not trustedTime — NOT_RUN

- UIAC-S28-05:  receipt for one report cannot fetch another — NOT_RUN

## Source basis (static, observation, proposed)

- PROPOSED D03 verification contract + D01 Trust & Verification design
- DOC: https://www.docusign.com/products/electronic-signature/features product reference only, independent verifier axes are TrustSign
- PROPOSED: screens/S28_verification-report/spec.md + D03 operation registry, no live test

## OPEN / scope notes

- P2 timestamp upgrade and authoritative reference comparison require authorized workspace role in S29; never from public report route.
- OPEN UI scope/contract: F12-04 — Timestamp chuẩn và nâng cấp bằng chứng dài hạn (conditional); backend-only, related screen or later-phase read-only until exact UI contract approved.
- OPEN UI scope/contract: F14-06 — Authoritative internal reference và đối soát bản sao; backend-only, related screen or later-phase read-only until exact UI contract approved.

No claim actual UI rendered or tested, no Stitch call. D04 design tokens [canonical JSON](../../system/design-tokens.json).
