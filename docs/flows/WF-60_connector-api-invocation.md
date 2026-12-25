# WF-60 — Connector/API invocation

> D05: business workflow retained. Future physical API/table names, if shown, are historical examples; freeze contracts only at slice activation.

**Feature links:** [F20-02](../features/F20-02_tu-dong-hoa-hau-ky-tich-hop-webhook/technical-spec.md), [F22-05](../features/F22-05_connector-connected-fields-extension-adapter-source-data-snaps/technical-spec.md), [F22-06](../features/F22-06_scoped-agreement-apis-mcp-compatible-read-proposal-adapter/technical-spec.md)

**Business workflow:**

| WF-60 Connector/API invocation | connector manager, permitted actor | register allowlist/credentials/scopes → test → typed input/read/proposal or explicit export with consent → event/audit/revoke; SSRF/token misuse blocked |

For transition/state guard, trust boundary and durable consistency see [state design](../system/states.md), [architecture](../system/architecture-detail.md), [canonical business rules](../system/business-rules.md). Do not assume physical API or enum yet.

## D04 related UI (proposed)
- [S35 Workflow automation](../screens/S35_workflow-automation/spec.md) — /w/:workspaceId/workflows
- [S72 Integration/API client & connector config](../screens/S72_integration-api-client-connector-config/spec.md) — /w/:workspaceId/settings/integrations
- [S73 Agent proposal builder](../screens/S73_agent-proposal-builder/spec.md) — /w/:workspaceId/settings/agent-proposals
Backend is authoritative; UI labels follow state guard; no direct key action or AI sensitive action.
