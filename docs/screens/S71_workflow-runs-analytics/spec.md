# S71 — Workflow runs & analytics

> D05: UI pattern retained; only active S01 operation IDs in current OpenAPI are contract candidates. Future regions/endpoints are roadmap illustrations, not frozen implementation.

**Status:** D04 PROPOSED, NOT_RENDERED, not READY_FOR_IMPLEMENTATION. **Route:** /w/:workspaceId/workflows/runs. Frontend only, not API route.

**Actor:** Scoped workflow operator/initiator, authorized analytics viewer

**Purpose:** Monitor workflow instance state, inspect authorized traces, issue explicit permitted lifecycle commands and view scoped metrics.

**Phase:** - P2

**Related features:** [F20-04](../../features/F20-04_workflow-instance-monitoring-pause-resume-cancel-reconcile/technical-spec.md), [F20-05](../../features/F20-05_workflow-trigger-va-step-data-mapping-allowlist/technical-spec.md), [F20-07](../../features/F20-07_automation-execution-analytics-va-audit-reliability-views/technical-spec.md)

**Related workflows:** [WF-58](../../flows/WF-58_automation-definition-runs.md)

## Permissions and access boundary

- automation.insights | operations viewer / scoped owner
- automation.operate | automation operator
- automation.read | automation operator
- automation.read | automation operator/author
- automation.trigger | automation operator

## Layout regions / components

AppShell > run selector, status tiles, run timeline, node details, analytics tab and command confirmation.

## ASCII wireframe

```text

+ Workflows / Runs                   [Refresh]
| Run ID / version | Status | Started | Updated |
| Selected instance timeline                     |
| Start -> Review -> Wait -> End                 |
| Node details / safe error | [Allowed command]  |
| Analytics: scoped counts / actual time range    |

```

## Data inventory

- {"field/DTO": "items, nextCursor", "origin": "listWorkflowDefinitions documented output; query state derived client-side only"}
- {"field/DTO": "id, state, stateVersion", "origin": "startWorkflowInstance documented output; query state derived client-side only"}
- {"field/DTO": "id, state, stateVersion, steps", "origin": "getWorkflowInstance documented output; query state derived client-side only"}
- {"field/DTO": "id, state, stateVersion", "origin": "applyWorkflowInstanceCommand documented output; query state derived client-side only"}
- {"field/DTO": "waiting, completed, failed, reconciliationRequired, stepMetrics", "origin": "getWorkflowAnalytics documented output; query state derived client-side only"}

## Browser API mapping — current S01 only
No mounted contract for this roadmap screen. Define minimal API at relevant slice; previous D04 candidates in historical snapshot.

## Interactions

- Select known allowed run or newly created instance id; read current node/status and server timestamps.
- Show allowed command from contract/state and explicit actor permission; confirm then refresh instance, never local force-complete.
- View analytics based on actual returned aggregation and period; show no invented metrics.

## Form validation and state guards

- Commands exact state/version, actor and idempotency; no unknown mutation retry.
- Metrics workspace/scope bounded, no cross-tenant aggregate.

## States

- **loading:** Run skeleton / polling with pause while hidden; pending command.
- **empty:** No known run selected, no analytics available; avoid claiming empty tenant without list operation.
- **error:** Failed node or unavailable instance safe error; stale state requires refresh.
- **success:** Command receipt and refreshed instance status; analytics as of available result.
- **disabled:** Disable commands if terminal or actor lacks capability.
- **conditional:** P2 only, run history library read pending if absent.

## Responsive behavior

Desktop timeline/table; mobile status cards and vertical timeline, commands full-width.

## Accessibility

Live updates polite text, accessible progress status, no color-only states; command dialog focus.

## Security surface

Scope each run/version/analytics; no raw payloads or secrets; workflow operator cannot sign as recipient.

## Review amendments / unresolved decisions

No screen-specific review override; shared D03 review/gates apply.

## Acceptance criteria (proposed, NOT_RUN)

- UIAC-S71-01: Unknown/failed run not marked successful. — NOT_RUN

- UIAC-S71-02: Terminal instance command disabled and server denies invalid transition. — NOT_RUN

- UIAC-S71-03: Analytics labels only returned fields and applicable scope. — NOT_RUN

## Source basis (static, observation, proposed)

- DocuSign Workflow Builder static product description — https://www.docusign.com/products/platform/workflow-builder
- DocuSign IAM static official product page — https://www.docusign.com/intelligent-agreement-management
- D01 prior pinned KMAEdu screen specification (static, not re-tested): https://github.com/tgiap04/kmaedu/blob/4132ccb9266582526f23dfe48679f6f101e0c497/docs/screens/SCR008_LoginPage/spec.md ; methodology for per-screen contract only.
- D01–D03 static registry and screen spec, no live vendor UI or acceptance test; all layout proposals are independent TrustSign design.
- DOC 24 Dec 2026 verified official Workflow Builder product excerpt: no-code intake, routing, document generation, management and integration. Vendor agent autonomy is explicitly not copied. https://www.docusign.com/products/platform/workflow-builder

## OPEN / scope notes

- No dedicated list workflow instances contract confirmed; use known instance links and mark run inbox/list OPEN.

No claim actual UI rendered or tested, no Stitch call. D04 design tokens [canonical JSON](../../system/design-tokens.json).
