# WF-58 — Automation definition & runs

> D05: business workflow retained. Future physical API/table names, if shown, are historical examples; freeze contracts only at slice activation.

**Feature links:** [F20-03](../features/F20-03_no-code-designer-agent-thao-tac-tu-dong/technical-spec.md), [F20-04](../features/F20-04_workflow-instance-monitoring-pause-resume-cancel-reconcile/technical-spec.md), [F20-05](../features/F20-05_workflow-trigger-va-step-data-mapping-allowlist/technical-spec.md), [F20-07](../features/F20-07_automation-execution-analytics-va-audit-reliability-views/technical-spec.md)

**Business workflow:**

| WF-58 Automation definition & runs | authorized author/operator | versioned typed graph draft→validate/simulate/publish→allowed trigger→durable step transitions → pause/resume/cancel/reconcile, no blind retries/direct sign |

For transition/state guard, trust boundary and durable consistency see [state design](../system/states.md), [architecture](../system/architecture-detail.md), [canonical business rules](../system/business-rules.md). Do not assume physical API or enum yet.

## D04 related UI (proposed)
- [S35 Workflow automation](../screens/S35_workflow-automation/spec.md) — /w/:workspaceId/workflows
- [S70 Workflow designer](../screens/S70_workflow-designer/spec.md) — /w/:workspaceId/workflows/designer
- [S71 Workflow runs & analytics](../screens/S71_workflow-runs-analytics/spec.md) — /w/:workspaceId/workflows/runs
Backend is authoritative; UI labels follow state guard; no direct key action or AI sensitive action.
