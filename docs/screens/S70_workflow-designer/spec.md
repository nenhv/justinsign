# S70 — Workflow designer

> D05: UI pattern retained; only active S01 operation IDs in current OpenAPI are contract candidates. Future regions/endpoints are roadmap illustrations, not frozen implementation.

**Status:** D04 PROPOSED, NOT_RENDERED, not READY_FOR_IMPLEMENTATION. **Route:** /w/:workspaceId/workflows/designer. Frontend only, not API route.

**Actor:** Explicit workflow curator/publisher, authorized initiator

**Purpose:** Define typed deterministic workflow graph with simulation and publication gates; advanced agent proposal nodes remain separate and P3 restricted.

**Phase:** - P2
- P3

**Related features:** [F20-03](../../features/F20-03_no-code-designer-agent-thao-tac-tu-dong/technical-spec.md), [F20-05](../../features/F20-05_workflow-trigger-va-step-data-mapping-allowlist/technical-spec.md)

**Related workflows:** [WF-27](../../flows/WF-27_automation-tuong-lai-m20.md), [WF-58](../../flows/WF-58_automation-definition-runs.md)

## Permissions and access boundary

- automation.author | automation author
- automation.publish | workflow publisher
- automation.read | automation operator/author
- automation.trigger | automation operator

## Layout regions / components

AppShell > WorkflowCanvas, node palette, properties, simulation result and version drawer.

## ASCII wireframe

```text

+ Workflows / Designer                      [Simulate]
| Node palette | Graph / selected node | Properties   |
| Trigger      | [Start] -> [Review]   | Node type    |
| Approval     |               |       | Inputs       |
| Wait         |             [End]     | Guard/status |
+ Validation issues / dry run traces      [Publish]      

```

## Data inventory

- {"field/DTO": "items, nextCursor", "origin": "listWorkflowDefinitions documented output; query state derived client-side only"}
- {"field/DTO": "id, draftVersionId, state", "origin": "createWorkflowDefinition documented output; query state derived client-side only"}
- {"field/DTO": "id, revision, state", "origin": "createWorkflowDefinitionVersion documented output; query state derived client-side only"}
- {"field/DTO": "valid, graphDigest, issues, possibleActions", "origin": "simulateWorkflowDefinition documented output; query state derived client-side only"}
- {"field/DTO": "id, state, contentDigest", "origin": "publishWorkflowDefinitionVersion documented output; query state derived client-side only"}
- {"field/DTO": "id, state, stateVersion", "origin": "startWorkflowInstance documented output; query state derived client-side only"}

## Browser API mapping — current S01 only
No mounted contract for this roadmap screen. Define minimal API at relevant slice; previous D04 candidates in historical snapshot.

## Interactions

- Create workflow definition and version; choose only supported typed nodes/edges and permitted params.
- Simulate pinned draft; show actual trace/issues; simulation cannot trigger real effects.
- Publish exact validated version explicitly; start instance only separately with exact capability and published version.
- P3 agent configuration links to S73; no arbitrary tool builder or signing execution node.

## Form validation and state guards

- Graph structure / node parameters and loops as server allowed; valid version/digest; preview stale if edited.
- No arbitrary code, external URL, credential, auto-sign or irreversible command.

## States

- **loading:** Definitions/graph placeholder, simulation pending.
- **empty:** No workflow; create draft if permitted.
- **error:** Graph validation/simulation issues shown per node; stale version conflicts require refresh.
- **success:** Simulation receipt or published version; instance start separate.
- **disabled:** Publish disabled if invalid/stale or permission missing; P3 features hidden off.
- **conditional:** P2 deterministic workflows and P3 advanced designer features as registry phase; exact operation phase guard.

## Responsive behavior

Desktop canvas and sidebars; tablet stacked inspector; mobile read-only ordered node/edge list.

## Accessibility

Graph alternative semantic ordered list, keyboard selection, explicit add/connect controls (not drag-only), error list focus.

## Security surface

Simulation dry-run only, server graph allowlist, exact publication/version/membership; AI agent cannot execute actions autonomously; no keys.

## Review amendments / unresolved decisions

No screen-specific review override; shared D03 review/gates apply.

## Acceptance criteria (proposed, NOT_RUN)

- UIAC-S70-01: Simulation returns issue state without creating real workflow instance. — NOT_RUN

- UIAC-S70-02: Editing after simulation invalidates publish preview. — NOT_RUN

- UIAC-S70-03: No arbitrary tools or signing node available. — NOT_RUN

## Source basis (static, observation, proposed)

- DocuSign Workflow Builder static product description — https://www.docusign.com/products/platform/workflow-builder
- DocuSign IAM static official product page — https://www.docusign.com/intelligent-agreement-management
- DocuSign developer center, static — https://developers.docusign.com/
- D01 prior pinned KMAEdu screen specification (static, not re-tested): https://github.com/tgiap04/kmaedu/blob/4132ccb9266582526f23dfe48679f6f101e0c497/docs/screens/SCR008_LoginPage/spec.md ; methodology for per-screen contract only.
- D01–D03 static registry and screen spec, no live vendor UI or acceptance test; all layout proposals are independent TrustSign design.
- DOC 24 Dec 2026 verified official Workflow Builder product excerpt: no-code intake, routing, document generation, management and integration. Vendor agent autonomy is explicitly not copied. https://www.docusign.com/products/platform/workflow-builder

## OPEN / scope notes

- P3 F20-03 feature may add advanced designer; actual graph operations phase as registry. Verify node types with established D03 schema before authoring.

No claim actual UI rendered or tested, no Stitch call. D04 design tokens [canonical JSON](../../system/design-tokens.json).
