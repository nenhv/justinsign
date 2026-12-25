# WF-54 — Worksheet/report/portfolio

> D05: business workflow retained. Future physical API/table names, if shown, are historical examples; freeze contracts only at slice activation.

**Feature links:** [F17-07](../features/F17-07_worksheets-phan-tich-danh-muc-hop-dong-ai-generated-columns/technical-spec.md), [F17-08](../features/F17-08_portfolio-dashboards-saved-reports-va-csv-export-co-quyen/technical-spec.md)

**Business workflow:**

| WF-54 Worksheet/report/portfolio | scoped analyst chooses set/columns | bounded extraction/aggregate → review → controlled export; ACL before row computation and export, stale/currency UNKNOWN |

For transition/state guard, trust boundary and durable consistency see [state design](../system/states.md), [architecture](../system/architecture-detail.md), [canonical business rules](../system/business-rules.md). Do not assume physical API or enum yet.

## D04 related UI (proposed)
- [S63 Worksheets, portfolio reports & calendar](../screens/S63_worksheets-portfolio-reports-calendar/spec.md) — /w/:workspaceId/agreements/insights
Backend is authoritative; UI labels follow state guard; no direct key action or AI sensitive action.
