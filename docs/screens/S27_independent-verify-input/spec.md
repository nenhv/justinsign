# S27 — Independent verify input

> D05: UI pattern retained; only active S01 operation IDs in current OpenAPI are contract candidates. Future regions/endpoints are roadmap illustrations, not frozen implementation.

**Status:** D04 PROPOSED, NOT_RENDERED, not READY_FOR_IMPLEMENTATION. **Route:** /verify. Frontend only, not API route.

**Actor:** Public verifier, no account required

**Purpose:** Upload only user-supplied PDF to independent validation; trust pack/version display.

**Phase:** - P0
- P1

**Related features:** [F13-01](../../features/F13-01_verify-doc-lap-tu-pdf/technical-spec.md), [F13-04](../../features/F13-04_xac-minh-bang-bo-cong-cu-doc-lap-offline-va-package/technical-spec.md)

**Related workflows:** [WF-17](../../flows/WF-17_xac-minh-pdf-m13.md)

## Permissions and access boundary

Public supplied file only, bounded safe parser/storage. Curated trust pack pinned independently. No Core DB, workspace ID, PDF-hash or private metadata lookup; no URL/embedded link fetch. Result receipt secret scoped to exact request, held outside URL/log/persistent browser storage and expires.

## Layout regions / components

- Public minimal header
- FileUploader + privacy note
- Trust pack details
- Submit + job status
- Offline package info P1

## ASCII wireframe

```text

[TrustSign Verify] [Independent check]
[Drop / select PDF]
[Trust pack current 
 version]
[Verify] [Processing]
[Privacy, retention, limitations]

```

## Data inventory (logical, not DTO)

PDF input metadata/size, permitted trust pack version/root fingerprint, check progress and sanitized errors. Opaque result reference + short-lived receipt, not a public report ID. Explain retention/TTL; no unauthorized file content retained.

## Browser API mapping — current S01 only
No mounted contract for this roadmap screen. Define minimal API at relevant slice; previous D04 candidates in historical snapshot.

## Interactions

- Read published trust pack metadata (not private database)
- choose local PDF and explain upload retention/TTL
- submit bounded file and optional supported trust pack version
- receipt held scoped, not URL
- poll and route /verify/:verificationId
- show unsupported/corrupt/unsigned results as distinct outcome
- offline package only if state available

## Form validation and state guards

- PDF accept/type/magic+size server bounds
-  no URL input or hash lookup
-  receipt TTL
-  trust pack version validated

## States

- **loading:** Loading pack or verifying file
- **empty:** No upload yet
- **error:** Invalid file, unsupported, sandbox timeout or rate limit
- **success:** Report available, navigate scoped S28
- **disabled:** No submit during same job; unavailable trust data shown
- **conditional:** P1 offline package info and historical version

## Responsive behavior

Mobile drag drop fallback Choose file; single-column public no sidebar

## Accessibility

Input label and keyboard file chooser, progress announced; accept no drag requirement

## Security surface

- No app DB lookup, no workspace ID/photo/token in URL
-  no fetch embedded links
-  receipts header-only, TTL, no persistent logging
-  privacy upload explicit

## Review amendments / unresolved decisions

- Submission issues scoped receipt accessible only to current request; exact header/transport selected at S06, not frozen. No URL/localStorage/log; no-store.

## Acceptance criteria (proposed, NOT_RUN)

- UIAC-S27-01: Unsigned file not valid — NOT_RUN

- UIAC-S27-02:  malformed file handled bounded — NOT_RUN

- UIAC-S27-03:  naked verification ID cannot read report — NOT_RUN

- UIAC-S27-04:  no hash search for tenant metadata — NOT_RUN

- UIAC-S27-05:  receipt expiry requires new upload — NOT_RUN

## Source basis (static, observation, proposed)

- DOC: D01 product research sources eSignature verification concept
- PROPOSED independent verifier D03 public receipt contract
- PROPOSED: screens/S27_independent-verify-input/spec.md + D03 operation registry, no live test

## OPEN / scope notes

- Offline candidate not claimed working; actual max file size from schema/server deployment gate, no invented limit.

No claim actual UI rendered or tested, no Stitch call. D04 design tokens [canonical JSON](../../system/design-tokens.json).
