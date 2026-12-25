# WF-08 — Phê duyệt / M09,M10

> D05: business workflow retained. Future physical API/table names, if shown, are historical examples; freeze contracts only at slice activation.

**Feature links:** [F06-02](../features/F06-02_nguoi-nhan-vai-tro-tai-lieu-va-signing-order/technical-spec.md), [F09-02](../features/F09-02_phe-duyet-hoac-tu-choi/technical-spec.md), [F09-05](../features/F09-05_vai-tro-recipient-mo-rong-cc-can-xem-dien-dieu-phoi/technical-spec.md)

**Business workflow:**

| WF-08 | Phê duyệt / M09,M10 | APPROVER được READY | Mở assignment → review → approve → bước tiếp theo | Reject → DECLINED; không ghi chữ ký mật mã cho approval. (BR-08,BR-09,BR-15) |

For transition/state guard, trust boundary and durable consistency see [state design](../system/states.md), [architecture](../system/architecture-detail.md), [canonical business rules](../system/business-rules.md). Do not assume physical API or enum yet.

## D04 related UI (proposed)
- [S16 Draft step recipients](../screens/S16_draft-step-recipients/spec.md) — /w/:workspaceId/envelopes/:envelopeId/edit/recipients
- [S19 Envelope detail](../screens/S19_envelope-detail/spec.md) — /w/:workspaceId/envelopes/:envelopeId
- [S23 Signing/approval portal](../screens/S23_signing-approval-portal/spec.md) — /sign/:assignmentId/review
- [S43 Advanced routing](../screens/S43_advanced-routing/spec.md) — /w/:workspaceId/envelopes/:envelopeId/routing
Backend is authoritative; UI labels follow state guard; no direct key action or AI sensitive action.
