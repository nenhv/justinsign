# WF-59 — Agent proposal

> D05: business workflow retained. Future physical API/table names, if shown, are historical examples; freeze contracts only at slice activation.

**Feature links:** [F16-06](../features/F16-06_action-proposal-va-handoff-cho-human-follow-up/technical-spec.md), [F20-06](../features/F20-06_agent-studio-mo-phong-cau-hinh-playbook-multi-step-proposal-hu/technical-spec.md)

**Business workflow:**

| WF-59 Agent proposal | scoped owner/evaluator + reviewer | version prompt+policy → synthetic evaluation → read/propose run with evidence → human review through UI; prompt injection denied tool, no state change from LLM |

For transition/state guard, trust boundary and durable consistency see [state design](../system/states.md), [architecture](../system/architecture-detail.md), [canonical business rules](../system/business-rules.md). Do not assume physical API or enum yet.

## D04 related UI (proposed)
- [S30 AI assistant](../screens/S30_ai-assistant/spec.md) — /w/:workspaceId/ai
- [S65 Request detail/negotiation](../screens/S65_request-detail-negotiation/spec.md) — /w/:workspaceId/agreement-requests/:requestId
- [S73 Agent proposal builder](../screens/S73_agent-proposal-builder/spec.md) — /w/:workspaceId/settings/agent-proposals
Backend is authoritative; UI labels follow state guard; no direct key action or AI sensitive action.
