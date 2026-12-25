# S63 — Worksheets, portfolio reports & calendar

> D05: UI pattern retained; only active S01 operation IDs in current OpenAPI are contract candidates. Future regions/endpoints are roadmap illustrations, not frozen implementation.

**Status:** D04 PROPOSED, NOT_RENDERED, not READY_FOR_IMPLEMENTATION. **Route:** /w/:workspaceId/agreements/insights. Frontend only, not API route.

**Actor:** Explicit agreement worksheet/report/calendar manager and scoped viewers

**Purpose:** Review obligations, operate versioned worksheets/portfolio reports, and manage confirmed milestones and subscriptions.

**Phase:** - P2

**Related features:** [F17-07](../../features/F17-07_worksheets-phan-tich-danh-muc-hop-dong-ai-generated-columns/technical-spec.md), [F17-08](../../features/F17-08_portfolio-dashboards-saved-reports-va-csv-export-co-quyen/technical-spec.md), [F17-09](../../features/F17-09_calendar-milestone-view-va-reminder-subscriptions/technical-spec.md)

**Related workflows:** [WF-22](../../flows/WF-22_nghia-vu-thoi-han-m15-m17-m18.md), [WF-54](../../flows/WF-54_worksheet-report-portfolio.md)

## Permissions and access boundary

- agreement.manage | Active MEMBER/SENDER granted explicit operation; ORG_ADMIN not implicit content read
- agreement.read and source ACL | Active MEMBER/SENDER granted explicit operation; ORG_ADMIN not implicit content read
- agreement.read or assigned task read, with source ACL | Active MEMBER/SENDER granted explicit operation; ORG_ADMIN not implicit content read
- agreement.report.export or worksheet.export and each record ACL | Active MEMBER/SENDER granted explicit operation; ORG_ADMIN not implicit content read
- agreement.report.export or worksheet.export plus all source ACL | Active MEMBER/SENDER granted explicit operation; ORG_ADMIN not implicit content read
- agreement.report.read + agreement.read | Active MEMBER/SENDER granted explicit operation; ORG_ADMIN not implicit content read
- agreement.report.read/manage | Active MEMBER/SENDER granted explicit operation; ORG_ADMIN not implicit content read
- agreement.worksheet.create + agreement.read all selected | Active MEMBER/SENDER granted explicit operation; ORG_ADMIN not implicit content read
- agreement.worksheet.manage + ai.analyze all inputs | Active MEMBER/SENDER granted explicit operation; ORG_ADMIN not implicit content read
- agreement.worksheet.share/manage + explicit share scope | Active MEMBER/SENDER granted explicit operation; ORG_ADMIN not implicit content read
- agreement.worksheet.share/manage | Active MEMBER/SENDER granted explicit operation; ORG_ADMIN not implicit content read
- ai.analyze + job.cancel | Active MEMBER/SENDER granted explicit operation; ORG_ADMIN not implicit content read
- ai.analyze + job.read | Active MEMBER/SENDER granted explicit operation; ORG_ADMIN not implicit content read
- ai.analyze + job.retry | Active MEMBER/SENDER granted explicit operation; ORG_ADMIN not implicit content read
- same export permission + all row/cell current source ACL | Active MEMBER/SENDER granted explicit operation; ORG_ADMIN not implicit content read
- subscription.manage self + agreement.read | Active MEMBER/SENDER granted explicit operation; ORG_ADMIN not implicit content read
- subscription.manage self | Active MEMBER/SENDER granted explicit operation; ORG_ADMIN not implicit content read
- worksheet.manage + ai.analyze + source ACL | Active MEMBER/SENDER granted explicit operation; ORG_ADMIN not implicit content read
- worksheet.read + source ACL | Active MEMBER/SENDER granted explicit operation; ORG_ADMIN not implicit content read

## Layout regions / components

AppShell > tabs Worksheets, Reports, Calendar, Exports; data table, timeline, review drawer.

## ASCII wireframe

```text

+ Agreements / Insights          [New worksheet]
| Worksheet | Report | Calendar | Export         |
| Agreement | Field | Value | Review/status      |
| A v1      | Renewal date | candidate | Review   |
| Calendar: [Month/list]  confirmed vs candidate  |
| Report definition/version | Run / export status |

```

## Data inventory

- {"field/DTO": "jobId, state, scopeId, errorCode, retryable", "origin": "readIntelJob documented output; query state derived client-side only"}
- {"field/DTO": "jobId, state, scopeId, errorCode, retryable", "origin": "retryIntelJob documented output; query state derived client-side only"}
- {"field/DTO": "jobId, state, scopeId, errorCode, retryable", "origin": "cancelIntelJob documented output; query state derived client-side only"}
- {"field/DTO": "items, nextCursor", "origin": "listAgreementObligations documented output; query state derived client-side only"}
- {"field/DTO": "milestoneVersionId, milestoneKey, revision, status", "origin": "createAgreementMilestoneRevision documented output; query state derived client-side only"}
- {"field/DTO": "milestoneVersionId, status", "origin": "confirmAgreementMilestone documented output; query state derived client-side only"}
- {"field/DTO": "items, nextCursor", "origin": "listAgreementCalendar documented output; query state derived client-side only"}
- {"field/DTO": "subscriptionId, state", "origin": "subscribeAgreementMilestone documented output; query state derived client-side only"}
- {"field/DTO": "(no JSON response defined; render documented status only)", "origin": "cancelAgreementSubscription documented output; query state derived client-side only"}
- {"field/DTO": "worksheetVersionId, worksheetKey, revision, state", "origin": "createAgreementWorksheetVersion documented output; query state derived client-side only"}
- {"field/DTO": "jobId, state, scopeId, errorCode, retryable", "origin": "runAgreementWorksheet documented output; query state derived client-side only"}
- {"field/DTO": "items, nextCursor", "origin": "getAgreementWorksheetCells documented output; query state derived client-side only"}
- {"field/DTO": "jobId, state, scopeId, errorCode, retryable", "origin": "retryAgreementWorksheetCell documented output; query state derived client-side only"}
- {"field/DTO": "reportSpecId, reportKey, revision, state", "origin": "createAgreementReportVersion documented output; query state derived client-side only"}
- {"field/DTO": "buckets, unknownDateCount, asOf", "origin": "runAgreementPortfolioReport documented output; query state derived client-side only"}
- {"field/DTO": "exportJobId, status", "origin": "enqueueAgreementExport documented output; query state derived client-side only"}
- {"field/DTO": "exportJobId, status, expiresAt, canDownload", "origin": "getAgreementExport documented output; query state derived client-side only"}
- {"field/DTO": "downloadHandle, expiresAt", "origin": "downloadAgreementExport documented output; query state derived client-side only"}
- {"field/DTO": "milestoneVersionId, status", "origin": "cancelAgreementMilestone documented output; query state derived client-side only"}
- {"field/DTO": "grantId, scope", "origin": "grantAgreementWorksheetView documented output; query state derived client-side only"}
- {"field/DTO": "(no JSON response defined; render documented status only)", "origin": "revokeAgreementWorksheetView documented output; query state derived client-side only"}

## Browser API mapping — current S01 only
No mounted contract for this roadmap screen. Define minimal API at relevant slice; previous D04 candidates in historical snapshot.

## Interactions

- Choose versioned worksheet definition and accessible documents; run, poll, inspect individual cell result and retry allowed failed cell.
- Create report version and run; exports separate async operation with status before download.
- Create milestone candidate, confirm only after human review of date/evidence; edit by revision or cancel; subscribe separately for permitted user.
- Grant worksheet view explicitly; reread filtered results after revoke.

## Form validation and state guards

- No confirmed milestone before review; timezone/date clearly shown; unknown extraction remains unknown.
- Cell/report/external download scoped to authorized records; no spreadsheet formula execution or unrestricted query.

## States

- **loading:** Grid skeleton + partial job status; retain authorized result only as permitted.
- **empty:** No worksheet/report/confirmed dates; show empty calendar without invented events.
- **error:** Cell failure distinct from whole job; stale version or denied export safe errors.
- **success:** Server-reviewed milestone / completed report with verified download state.
- **disabled:** Cannot export pending/failed report or subscribe to unconfirmed/inaccessible milestone.
- **conditional:** P2 only; job read/retry primitives P0 reuse.

## Responsive behavior

Desktop horizontal grid with column headers; mobile records as cards and calendar agenda list.

## Accessibility

Keyboard cell navigation and normal table alternative; milestone status text; calendar list equivalent.

## Security surface

Record-level ACL on aggregate/report/export, approval provenance, export injection-safe formatting, no automatic renewal or legal conclusion.

## Review amendments / unresolved decisions

No screen-specific review override; shared D03 review/gates apply.

## Acceptance criteria (proposed, NOT_RUN)

- UIAC-S63-01: Candidate date never presented as confirmed calendar event. — NOT_RUN

- UIAC-S63-02: Worksheet failed cell can be retried independently only where permitted. — NOT_RUN

- UIAC-S63-03: A revoked viewer cannot download prior export through stale link. — NOT_RUN

## Source basis (static, observation, proposed)

- DocuSign Agreement Manager static product description — https://www.docusign.com/products/platform/agreement-manager
- DocuSign IAM static official product page — https://www.docusign.com/intelligent-agreement-management
- DocuSign CLM official static product description — https://www.docusign.com/products/clm
- D01 prior pinned KMAEdu screen specification (static, not re-tested): https://github.com/tgiap04/kmaedu/blob/4132ccb9266582526f23dfe48679f6f101e0c497/docs/screens/SCR008_LoginPage/spec.md ; methodology for per-screen contract only.
- D01–D03 static registry and screen spec, no live vendor UI or acceptance test; all layout proposals are independent TrustSign design.
- DOC 24 Dec 2026 official Iris product excerpt: extraction, review and AI governance capabilities; not a screenshot/live test. https://www.docusign.com/products/platform/ai
- DOC 24 Dec 2026 official Worksheets support excerpt: table-based AI analysis across accessible completed agreements; eligible plans only. https://support.docusign.com/s/document-item?_LANG=enus&bundleId=map2682ec9e-5c2d-467b-ab4a-aace25e0d24b&language=en_US&topicId=con0114bdd3-186b-4f48-8198-2bad87774b7e.html
- DOC 24 Dec 2026 verified official Agreement Manager excerpt: repository search by party/type/date, extracted obligations and due dates, dashboard; TrustSign record relationship/ACL semantics are proposed. https://www.docusign.com/products/platform/agreement-manager

## OPEN / scope notes

- Do not promise renewal notifications beyond configured subscription and actual service status.

No claim actual UI rendered or tested, no Stitch call. D04 design tokens [canonical JSON](../../system/design-tokens.json).
