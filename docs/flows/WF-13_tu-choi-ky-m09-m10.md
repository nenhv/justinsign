# WF-13 — Từ chối ký / M09,M10

> D05: business workflow retained. Future physical API/table names, if shown, are historical examples; freeze contracts only at slice activation.

**Feature links:** [F09-02](../features/F09-02_phe-duyet-hoac-tu-choi/technical-spec.md)

**Business workflow:**

| WF-13 | Từ chối ký / M09,M10 | READY recipient chưa signed | Chọn decline, xác nhận, reason optional → terminal DECLINED → notify owner | Nếu signing pending cần reconcile; giữ PDF revisions và evidence theo policy. (BR-15,BR-18) |

For transition/state guard, trust boundary and durable consistency see [state design](../system/states.md), [architecture](../system/architecture-detail.md), [canonical business rules](../system/business-rules.md). Do not assume physical API or enum yet.

## D04 related UI (proposed)
- [S19 Envelope detail](../screens/S19_envelope-detail/spec.md) — /w/:workspaceId/envelopes/:envelopeId
- [S23 Signing/approval portal](../screens/S23_signing-approval-portal/spec.md) — /sign/:assignmentId/review
Backend is authoritative; UI labels follow state guard; no direct key action or AI sensitive action.
