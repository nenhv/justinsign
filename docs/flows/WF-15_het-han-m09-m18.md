# WF-15 — Hết hạn / M09,M18

> D05: business workflow retained. Future physical API/table names, if shown, are historical examples; freeze contracts only at slice activation.

**Feature links:** [F09-03](../features/F09-03_huy-het-han-yeu-cau/technical-spec.md), [F18-02](../features/F18-02_nhac-ky-va-canh-bao-het-han/technical-spec.md)

**Business workflow:**

| WF-15 | Hết hạn / M09,M18 | Scheduler xét deadline UTC | Deadline reached → transition EXPIRED nếu đủ điều kiện → invalidate future signing → notify | Retry scheduler idempotent; reconcile job pending. Không reset silently. (BR-15,BR-18) |

For transition/state guard, trust boundary and durable consistency see [state design](../system/states.md), [architecture](../system/architecture-detail.md), [canonical business rules](../system/business-rules.md). Do not assume physical API or enum yet.

## D04 related UI (proposed)
- [S19 Envelope detail](../screens/S19_envelope-detail/spec.md) — /w/:workspaceId/envelopes/:envelopeId
- [S25 Recipient result](../screens/S25_recipient-result/spec.md) — /sign/:assignmentId/result
- [S32 Notifications](../screens/S32_notifications/spec.md) — /w/:workspaceId/notifications
Backend is authoritative; UI labels follow state guard; no direct key action or AI sensitive action.
