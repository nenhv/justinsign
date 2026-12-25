# S29 — Evidence & audit

> D05: UI pattern retained; only active S01 operation IDs in current OpenAPI are contract candidates. Future regions/endpoints are roadmap illustrations, not frozen implementation.

**Status:** D04 PROPOSED, NOT_RENDERED, not READY_FOR_IMPLEMENTATION. **Route:** /w/:workspaceId/envelopes/:envelopeId/evidence. Frontend only, not API route.

**Actor:** Sender/custodian/auditor via envelope ACL; recipient scoped evidence in S25

**Purpose:** Evidence manifest + immutable audit timeline, export, integrity/custody actions per policy.

**Phase:** - P0
- P1
- P2
- P3

**Related features:** [F09-04](../../features/F09-04_hoan-thanh-va-phan-phoi/technical-spec.md), [F12-04](../../features/F12-04_timestamp-chuan-va-nang-cap-bang-chung-dai-han-conditional/technical-spec.md), [F14-01](../../features/F14-01_audit-trail-nghiep-vu-va-an-toan/technical-spec.md), [F14-02](../../features/F14-02_signing-evidence-va-completion-manifest/technical-spec.md), [F14-03](../../features/F14-03_doi-soat-integrity-retention-va-dieu-tra/technical-spec.md), [F14-04](../../features/F14-04_goi-tai-ho-so-ky-chung-tu-va-du-lieu-form-theo-lo/technical-spec.md), [F14-05](../../features/F14-05_retention-purge-hold-noi-bo-va-export-truoc-xoa/technical-spec.md), [F14-06](../../features/F14-06_authoritative-internal-reference-va-doi-soat-ban-sao/technical-spec.md), [F18-06](../../features/F18-06_luu-tru-email-co-kiem-soat/technical-spec.md)

**Related workflows:** [WF-09](../../flows/WF-09_ky-mot-nguoi-m09m12.md), [WF-16](../../flows/WF-16_hoan-tat-envelope-m09-m12-m14-m18.md), [WF-17](../../flows/WF-17_xac-minh-pdf-m13.md), [WF-25](../../flows/WF-25_quan-tri-toi-thieu-m19.md), [WF-35](../../flows/WF-35_report-export-archive-retention.md), [WF-36](../../flows/WF-36_external-adapter.md)

## Permissions and access boundary

Authorized sender/custodian/auditor with live workspace membership, exact envelope permission and export scope. Recipient evidence remains S25 assigned-only. Append-only product audit; privileged actions need exact purpose, target, fresh proof, reason and retention/hold checks. No key/OTP/other tenant data. Manifest not trustless proof or signature.

## Layout regions / components

- AppShell
- Header completion and manifest version/hash
- AuditTimeline
- Evidence entries table
- Integrity and export status drawers
- P2 retention/hold actions

## ASCII wireframe

```text

[Evidence] [Manifest vN] [Completeness]
[Timeline] [Manifest entries] [Exports]
Event 
 actor safe label 
 time 
 result
Entry 
 artifact SHA 
 version 
 scope
[Request export] [Integrity check]

```

## Data inventory (logical, not DTO)

Frozen snapshot and exact final artifact digest, individual committed signature/revision/cert/evidence refs and explicit gaps, event actor/action/result/time/correlation. Minimal final digest/evidence binding exists S06; richer timeline/export S07. Show manifest authenticity limits, separate export status and permission.

## Browser API mapping — current S01 only
No mounted contract for this roadmap screen. Define minimal API at relevant slice; previous D04 candidates in historical snapshot.

## Interactions

- Load manifest, route and audit separately
- show completion and completeness separate with explicit gaps
- sort events by server chronology and timezone
- expand entries, safe IDs/hashes
- selected permitted export explicit includes form data only with capability
- show export ready/error/TTL
- integrity check compares trusted baseline, append-only resolution never edits log
- P2 authoritative reference compares uploaded verification scoped, timestamp upgrade not proof until completed
- retention purge preview digest + grace + hold checks and explicit approval

## Form validation and state guards

- Manifest version and entry IDs current
-  export scopes per entry
-  check trusted baseline
-  step-up on privileged mutations
-  retention hold blocks purge
-  no deleting signed artifacts outside policy

## States

- **loading:** Loading manifest/audit
- **empty:** No events or no manifest yet
- **error:** Evidence incomplete or integrity mismatch alert, permission loss clears
- **success:** Manifest and report status shown, export ready separate
- **disabled:** Export unavailable for unauthorized/incomplete selection; no purge if hold
- **conditional:** P2 authoritative/retention/timestamp; P3 archive status shows connector run but no automatic export

## Responsive behavior

Mobile timeline stacked; evidence entries cards; destructive actions separate full dialogs

## Accessibility

Timeline text chronology with timezone; table headers and copy labels; alert status not color-only; focus confirmation

## Security surface

- No audit edit
-  export minimal scoped
-  P0 immutable manifest refs not blockchain
-  privileged actions step-up and reason
-  no cross-tenant evidence export
-  timestamps only explicit trusted evidence

## Review amendments / unresolved decisions

- API-12 OPEN: per-media schemas for JSON/PDF/ZIP export; show capability and status, do not claim export format until approved. SEC-REV-09 digest is report payload hash, not signature.

## Acceptance criteria (proposed, NOT_RUN)

- UIAC-S29-01: Manifest incomplete not completed proof — NOT_RUN

- UIAC-S29-02:  audit append does not alter old event — NOT_RUN

- UIAC-S29-03:  hold denies purge — NOT_RUN

- UIAC-S29-04:  unauthorized selected entry rejected — NOT_RUN

- UIAC-S29-05:  report comparison result not legal validity — NOT_RUN

## Source basis (static, observation, proposed)

- DOC: D01 audit/certificate of completion product research
- PROPOSED D03 evidence contract
- PROPOSED: screens/S29_evidence-audit/spec.md + D03 operation registry, no live test

## OPEN / scope notes

- Workspace retention settings may link S34, P3 archive configuration at admin/connector screen, does not imply legal compliance.

No claim actual UI rendered or tested, no Stitch call. D04 design tokens [canonical JSON](../../system/design-tokens.json).
