# S35 — Workflow automation

> D05: UI pattern retained; only active S01 operation IDs in current OpenAPI are contract candidates. Future regions/endpoints are roadmap illustrations, not frozen implementation.

**Status:** D04 PROPOSED, NOT_RENDERED, not READY_FOR_IMPLEMENTATION. **Route:** /w/:workspaceId/workflows. Frontend only, not API route.

**Actor:** Workflow designer / approved publisher / connector operator in workspace

**Purpose:** Thiết kế version workflow điều kiện, simulation và publication; automation không ký thay.

**Phase:** - P2
- P3

**Related features:** [F09-06](../../features/F09-06_dieu-kien-lich-gui-delay-va-pause-resume-buoc/technical-spec.md), [F20-01](../../features/F20-01_quy-tac-chuyen-buoc-nghiep-vu-co-cau-hinh/technical-spec.md), [F20-02](../../features/F20-02_tu-dong-hoa-hau-ky-tich-hop-webhook/technical-spec.md), [F20-03](../../features/F20-03_no-code-designer-agent-thao-tac-tu-dong/technical-spec.md)

**Related workflows:** [WF-27](../../flows/WF-27_automation-tuong-lai-m20.md), [WF-33](../../flows/WF-33_advanced-route.md), [WF-58](../../flows/WF-58_automation-definition-runs.md), [WF-60](../../flows/WF-60_connector-api-invocation.md)

## Permissions and access boundary

- {"operation": "listWorkflowDefinitions", "capability": "automation.read", "scope": "Server derives workspace and active membership or explicit resource grant; check current actor capability, resource ACL, expected version/state; deny otherwise."}
- {"operation": "createWorkflowDefinition", "capability": "automation.author", "scope": "Server derives workspace and active membership or explicit resource grant; check current actor capability, resource ACL, expected version/state; deny otherwise."}
- {"operation": "createWorkflowDefinitionVersion", "capability": "automation.author", "scope": "Server derives workspace and active membership or explicit resource grant; check current actor capability, resource ACL, expected version/state; deny otherwise. Source version belongs to definition and actor can read."}
- {"operation": "simulateWorkflowDefinition", "capability": "automation.author", "scope": "Server derives workspace and active membership or explicit resource grant; check current actor capability, resource ACL, expected version/state; deny otherwise. draft or readable published version; simulation inert, no effects."}
- {"operation": "publishWorkflowDefinitionVersion", "capability": "automation.publish", "scope": "Server derives workspace and active membership or explicit resource grant; check current actor capability, resource ACL, expected version/state; deny otherwise. human approval, lint/rule allowlist, matching digest and current base version."}
- {"operation": "startWorkflowInstance", "capability": "automation.trigger", "scope": "Server derives workspace and active membership or explicit resource grant; check current actor capability, resource ACL, expected version/state; deny otherwise. underlying resources ACL and typed trigger schema; amounts/dates confirmed; no AI estimate."}
- {"operation": "getEnvelopeRouteProgress", "capability": "envelope.manage or envelope.read", "scope": "Authenticated account with active membership; server derives workspace, confirms envelope ACL and current snapshot, capability and current state; no editable sent snapshot."}
- {"operation": "pauseEnvelopeRoute", "capability": "envelope.route.manage", "scope": "Authenticated account with active membership; server derives workspace, confirms envelope ACL and current snapshot, capability and current state; no editable sent snapshot. SENT/IN_PROGRESS and authorized policy; block/reconcile active unknown crypto."}
- {"operation": "resumeEnvelopeRoute", "capability": "envelope.route.manage", "scope": "Authenticated account with active membership; server derives workspace, confirms envelope ACL and current snapshot, capability and current state; no editable sent snapshot. Current route pause, no terminal/expiry, resume not before permitted UTC."}
- {"operation": "createAgentDefinition", "capability": "automation.author", "scope": "Server derives workspace and active membership or explicit resource grant; check current actor capability, resource ACL, expected version/state; deny otherwise. allowlist read/compute/propose only, no tool credentials."}
- {"operation": "registerConnectorConfig", "capability": "connector.manage", "scope": "Server derives workspace and active membership or explicit resource grant; check current actor capability, resource ACL, expected version/state; deny otherwise. choose verified adapter catalog and destination allowlisted; no raw endpoint free-text or credentials in body; vault setup is separate authorized operator action."}
- {"operation": "createWebhookSubscription", "capability": "connector.webhook.manage", "scope": "Server derives workspace and active membership or explicit resource grant; check current actor capability, resource ACL, expected version/state; deny otherwise. verified destination route ref via registry, event and minimal payload approved; no arbitrary URL/no private doc by default."}
- {"operation": "disableWebhookSubscription", "capability": "connector.webhook.manage", "scope": "Server derives workspace and active membership or explicit resource grant; check current actor capability, resource ACL, expected version/state; deny otherwise."}
- {"operation": "getConnectorRun", "capability": "connector.read", "scope": "Server derives workspace and active membership or explicit resource grant; check current actor capability, resource ACL, expected version/state; deny otherwise. actor underlying resource read."}

## Layout regions / components

- AppShell
- Workflow list
- WorkflowCanvas role/action palette
- Node inspector
- Simulation panel and publish dialog
- Connector status P3

## ASCII wireframe

```text

[Workflow Builder] [Draft vN]
[Nodes] [Start → condition → review → human sign]
[Inspector] [Simulation] [Issues]
[Publish] [Start instance]

```

## Data inventory

- {"field": "items/nextCursor", "origin": "listWorkflowDefinitions"}
- {"field": "id/draftVersionId/state", "origin": "createWorkflowDefinition"}
- {"field": "id/revision/state", "origin": "createWorkflowDefinitionVersion"}
- {"field": "valid/graphDigest/issues/possibleActions", "origin": "simulateWorkflowDefinition"}
- {"field": "id/state/contentDigest", "origin": "publishWorkflowDefinitionVersion"}
- {"field": "id/state/stateVersion", "origin": "startWorkflowInstance"}
- {"field": "envelopeId/snapshotId/state/stateVersion/activeSteps/remainingRequiredActions/completionReady", "origin": "getEnvelopeRouteProgress"}
- {"field": "envelopeId/snapshotId/state/stateVersion/activeSteps/remainingRequiredActions/completionReady", "origin": "pauseEnvelopeRoute"}
- {"field": "envelopeId/snapshotId/state/stateVersion/activeSteps/remainingRequiredActions/completionReady", "origin": "resumeEnvelopeRoute"}
- {"field": "id/draftVersionId/promptDigest", "origin": "createAgentDefinition"}
- {"field": "id/state", "origin": "registerConnectorConfig"}
- {"field": "id/state/stateVersion", "origin": "createWebhookSubscription"}
- {"field": "id/state/stateVersion", "origin": "disableWebhookSubscription"}
- {"field": "id/state/operationKind/resultSnapshotId/errorCode", "origin": "getConnectorRun"}

## Browser API mapping — current S01 only
No mounted contract for this roadmap screen. Define minimal API at relevant slice; previous D04 candidates in historical snapshot.

## Interactions

- Create draft graph with only allowed node types and explicit parameters
- validate cycle/condition/error path server
- simulate on approved sample data without side effects
- publish immutable version with impact review
- start explicit instance from published version
- route pause/resume still obey authorized state
- P3 connector grants scoped, webhook subscription validated destination
- AI agent proposals require human handoff

## Form validation and state guards

- Graph constraints as contract
-  no self signing node
-  no live secret display
-  version/digest simulation match
-  connector origin approved

## States

- **loading:** Loading workflow versions
- **empty:** No workflows; create
- **error:** Invalid graph/simulation issue or stale version
- **success:** Published version/instance status displayed
- **disabled:** No publish invalid simulation; no arbitrary action nodes
- **conditional:** P2 designer and routing; P3 connector/agent only policy-enabled

## Responsive behavior

Author desktop/tablet; mobile list/simulation text and read-only graph

## Accessibility

Keyboard list alternative to drag nodes; labels successors/conditions; focus error node; simulation readable

## Security surface

- Automation cannot authorize signature or issue keys
-  no secret/export without grant
-  no external webhook arbitrary destination
-  no simulation side effect
-  tenant ACL

## Review amendments / unresolved decisions

No screen-specific review override; shared D03 review/gates apply.

## Acceptance criteria (proposed, NOT_RUN)

- UIAC-S35-01: Simulation no actual send — NOT_RUN

- UIAC-S35-02:  invalid graph cannot publish — NOT_RUN

- UIAC-S35-03:  starting draft denied — NOT_RUN

- UIAC-S35-04:  no node signs without human review and MFA — NOT_RUN

- UIAC-S35-05:  paused workflow no implicit bypass — NOT_RUN

## Source basis (static, observation, proposed)

- DOC: https://www.docusign.com/products/platform/workflow-builder
- PROPOSED D03 Workflow API
- PROPOSED: screens/S35_workflow-automation/spec.md + D03 operation registry, no live test
- DOC official excerpt 24/12/2026: https://developers.docusign.com/get-started/agreement-automation-workflow-builder/ — version workflow/trigger/status concepts; TrustSign no AI signing.

## OPEN / scope notes

- P2 limited supported node types; P3 adapters/agents untested and no UI runner claim.

No claim actual UI rendered or tested, no Stitch call. D04 design tokens [canonical JSON](../../system/design-tokens.json).
