# S40 — Reports

> D05: UI pattern retained; only active S01 operation IDs in current OpenAPI are contract candidates. Future regions/endpoints are roadmap illustrations, not frozen implementation.

**Status:** D04 PROPOSED, NOT_RENDERED, not READY_FOR_IMPLEMENTATION. **Route:** /w/:workspaceId/reports. Frontend only, not API route.

**Actor:** Workspace reporting role with specific data/export rights

**Purpose:** Báo cáo vận hành, metadata filters, schedules and evidence exports distinct; không lấy dữ liệu trái ACL.

**Phase:** - P1

**Related features:** [F04-03](../../features/F04-03_bao-cao-van-hanh-ky-va-xuat-du-lieu/technical-spec.md), [F06-07](../../features/F06-07_metadata-nghiep-vu-cau-hinh-tren-envelope/technical-spec.md), [F14-04](../../features/F14-04_goi-tai-ho-so-ky-chung-tu-va-du-lieu-form-theo-lo/technical-spec.md)

**Related workflows:** [WF-07](../../flows/WF-07_recipient-field-m06-m07.md), [WF-16](../../flows/WF-16_hoan-tat-envelope-m09-m12-m14-m18.md), [WF-35](../../flows/WF-35_report-export-archive-retention.md)

## Permissions and access boundary

- {"operation": "createOperationalReport", "capability": "workspace.reports.create", "scope": "ACTIVE actor membership for workspaceId or scope-specific valid delegation; recompute effective permission & resource ACL, never trust client tenant; unavailable cross tenant generic NOT_FOUND. report filters allowlisted, actor still separate doc/envelope ACL, explicit export confirmation where sensitive."}
- {"operation": "getOperationalReport", "capability": "workspace.reports.read", "scope": "ACTIVE actor membership for workspaceId or scope-specific valid delegation; recompute effective permission & resource ACL, never trust client tenant; unavailable cross tenant generic NOT_FOUND. report owner/authorized scope, if access lost REVOKED."}
- {"operation": "downloadOperationalReport", "capability": "workspace.reports.download", "scope": "ACTIVE actor membership for workspaceId or scope-specific valid delegation; recompute effective permission & resource ACL, never trust client tenant; unavailable cross tenant generic NOT_FOUND. re-evaluate all report rows and actor current permissions; revoked scope invalidates artifact rather than serve stale."}
- {"operation": "createReportSchedule", "capability": "workspace.reports.schedule", "scope": "ACTIVE actor membership for workspaceId or scope-specific valid delegation; recompute effective permission & resource ACL, never trust client tenant; unavailable cross tenant generic NOT_FOUND. no privileged external recipient; filters/cadence/timezone bounded."}
- {"operation": "changeReportSchedule", "capability": "workspace.reports.schedule", "scope": "ACTIVE actor membership for workspaceId or scope-specific valid delegation; recompute effective permission & resource ACL, never trust client tenant; unavailable cross tenant generic NOT_FOUND. own schedule or scoped manager and recheck filters."}
- {"operation": "createEnvelopeEvidenceExport", "capability": "evidence.export", "scope": "Active account with workspace membership + access to specific envelope/artifact and capability; infer scope server-side; unauthorized ids indistinguishable from missing. No blanket ORG_ADMIN content access. exact selected manifest and allowed entries, scope hash bound; service validates current ACL at selection, assembly & delivery."}
- {"operation": "getEvidenceExportStatus", "capability": "evidence.export.read", "scope": "Active account with workspace membership + access to specific envelope/artifact and capability; infer scope server-side; unauthorized ids indistinguishable from missing. No blanket ORG_ADMIN content access. exact requester/permission and originating selection renewed ACL; after expiry deny."}
- {"operation": "downloadEvidenceExport", "capability": "evidence.export.download", "scope": "Active account with workspace membership + access to specific envelope/artifact and capability; infer scope server-side; unauthorized ids indistinguishable from missing. No blanket ORG_ADMIN content access. live scope check all included entries, TTL and expected verified digest; deny if revoked, no redirect to public bucket."}

## Layout regions / components

- AppShell
- Report type and filters
- Job state table
- Preview summary
- Schedule drawer
- Evidence export link

## ASCII wireframe

```text

[Reports] [New report]
[Type / time / authorized filters]
[Generate] [Job status]
[Ready] [Download]
[Schedules P1] [Evidence exports]

```

## Data inventory

- {"field": "jobId/status", "origin": "createOperationalReport"}
- {"field": "jobId/status/errorCode", "origin": "getOperationalReport"}
- {"field": "downloadUrl/expiresAt", "origin": "downloadOperationalReport"}
- {"field": "scheduleId/status/nextRunAt", "origin": "createReportSchedule"}
- {"field": "scheduleId/status/revision", "origin": "changeReportSchedule"}
- {"field": "exportId/state/packageSha256/expiresAt", "origin": "createEnvelopeEvidenceExport"}
- {"field": "exportId/state/packageSha256/expiresAt", "origin": "getEvidenceExportStatus"}
- {"field": "Stream/contract response (không tự suy diễn payload)", "origin": "downloadEvidenceExport"}

## Browser API mapping — current S01 only
No mounted contract for this roadmap screen. Define minimal API at relevant slice; previous D04 candidates in historical snapshot.

## Interactions

- Choose report type and filters within capability
- submit job and show normalized selection metadata, poll status
- download only READY and current grant
- schedule explicit frequency/scope per validated contract, pause/change with reason if provided
- separate evidence manifest export, not CSV substitute
- metadata fields follow approved schema

## Form validation and state guards

- Server filter ACL and bounds
-  output expiration
-  schedule targets authorized, no arbitrary recipient
-  exact export selection

## States

- **loading:** Loading jobs
- **empty:** No report jobs, choose type
- **error:** Failed/expired; safe retry job not duplicate delivery
- **success:** Report available with exact generation scope/time
- **disabled:** No download if pending/revoked
- **conditional:** P1 reports/schedules; evidence export depends separate grant

## Responsive behavior

Mobile cards and filter drawer, file download clear label

## Accessibility

Accessible date inputs, role-label report type, job statuses live region

## Security surface

- No aggregate tenant leak
-  report generated with fresh ACL and minimized output
-  no schedule sends outside approved destination
-  signed PDF unchanged

## Review amendments / unresolved decisions

No screen-specific review override; shared D03 review/gates apply.

## Acceptance criteria (proposed, NOT_RUN)

- UIAC-S40-01: Revoked ACL download fails — NOT_RUN

- UIAC-S40-02:  jobs pending not ready — NOT_RUN

- UIAC-S40-03:  evidence package not report substitute — NOT_RUN

- UIAC-S40-04:  filter other tenant rejected — NOT_RUN

## Source basis (static, observation, proposed)

- DOC: D01 eSign feature inventory + report concept
- PROPOSED D03 report contract
- PROPOSED: screens/S40_reports/spec.md + D03 operation registry, no live test

## OPEN / scope notes

- F06-07 metadata schema management via S18/admin; report filters only approved metadata. Report schedule delivery/recipients may require D03 explicit policy, no assumed email.
- OPEN UI scope/contract: F06-07 — Metadata nghiệp vụ cấu hình trên envelope; backend-only, related screen or later-phase read-only until exact UI contract approved.

No claim actual UI rendered or tested, no Stitch call. D04 design tokens [canonical JSON](../../system/design-tokens.json).
