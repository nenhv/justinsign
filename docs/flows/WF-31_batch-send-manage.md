# WF-31 — Batch send/manage

> D05: business workflow retained. Future physical API/table names, if shown, are historical examples; freeze contracts only at slice activation.

**Feature links:** [F06-06](../features/F06-06_bulk-send-va-quan-ly-batch/technical-spec.md)

**Business workflow:**

| WF-31 Batch send/manage | authorized bulk sender | CSV mapping→test/validate template snapshot/recipients→confirm exact batch→idempotent create/send per row→per-row results→authorized retry/action | partial, uncertain, invalid rows not resent, isolation | F06-06, F18-04 |

For transition/state guard, trust boundary and durable consistency see [state design](../system/states.md), [architecture](../system/architecture-detail.md), [canonical business rules](../system/business-rules.md). Do not assume physical API or enum yet.

## D04 related UI (proposed)
- [S14 Envelope list](../screens/S14_envelope-list/spec.md) — /w/:workspaceId/envelopes
- [S19 Envelope detail](../screens/S19_envelope-detail/spec.md) — /w/:workspaceId/envelopes/:envelopeId
- [S38 Bulk send](../screens/S38_bulk-send/spec.md) — /w/:workspaceId/envelopes/batches/:batchId
Backend is authoritative; UI labels follow state guard; no direct key action or AI sensitive action.
