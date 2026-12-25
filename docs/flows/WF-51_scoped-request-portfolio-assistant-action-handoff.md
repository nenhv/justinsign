# WF-51 — Scoped request/portfolio assistant & action handoff

> D05: business workflow retained. Future physical API/table names, if shown, are historical examples; freeze contracts only at slice activation.

**Feature links:** [F16-05](../features/F16-05_in-context-assistant-cho-request-related-agreements-va-brief/technical-spec.md), [F16-06](../features/F16-06_action-proposal-va-handoff-cho-human-follow-up/technical-spec.md)

**Business workflow:**

| WF-51 Scoped request/portfolio assistant & action handoff | authorized MEMBER chooses request/doc scope | manifest ACL check → grounded answer/proposal → review/open relevant task UI; no guest global lookup, no auto-SEND/ký |

For transition/state guard, trust boundary and durable consistency see [state design](../system/states.md), [architecture](../system/architecture-detail.md), [canonical business rules](../system/business-rules.md). Do not assume physical API or enum yet.

## D04 related UI (proposed)
- [S30 AI assistant](../screens/S30_ai-assistant/spec.md) — /w/:workspaceId/ai
- [S65 Request detail/negotiation](../screens/S65_request-detail-negotiation/spec.md) — /w/:workspaceId/agreement-requests/:requestId
Backend is authoritative; UI labels follow state guard; no direct key action or AI sensitive action.
