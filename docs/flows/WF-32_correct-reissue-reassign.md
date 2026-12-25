# WF-32 — Correct/reissue/reassign

> D05: business workflow retained. Future physical API/table names, if shown, are historical examples; freeze contracts only at slice activation.

**Feature links:** [F06-08](../features/F06-08_correct-reissue-ho-so-dang-gui-theo-revision-an-toan/technical-spec.md), [F06-10](../features/F06-10_khoa-chinh-sua-va-kiem-soat-cong-tac/technical-spec.md), [F07-10](../features/F07-10_field-document-markup-co-kiem-soat-va-phe-duyet-sua/technical-spec.md), [F09-08](../features/F09-08_doi-nguoi-chiu-trach-nhiem-delegated-signer-co-bang-chung/technical-spec.md), [F18-04](../features/F18-04_theo-doi-delivery-bounce-va-xu-ly-gui-lai-an-toan/technical-spec.md)

**Business workflow:**

| WF-32 Correct/reissue/reassign | SENDER/delegate or recipient proposes correction | lock/pause new work→reconcile in-flight→compare proposed vs committed snapshot→if unsigned create successor+invalidate old grants; if signed retire remaining workflow/reissue new envelope→reconsent/notifications | pending crypto/unknown block; no historic byte mutation or signature inheritance | F06-08, F06-10, F07-10, F09-08, F18-04 |

For transition/state guard, trust boundary and durable consistency see [state design](../system/states.md), [architecture](../system/architecture-detail.md), [canonical business rules](../system/business-rules.md). Do not assume physical API or enum yet.

## D04 related UI (proposed)
- [S15 New/draft step Files](../screens/S15_new-draft-step-files/spec.md) — /w/:workspaceId/envelopes/:envelopeId/edit/files
- [S17 Field editor](../screens/S17_field-editor/spec.md) — /w/:workspaceId/envelopes/:envelopeId/edit/fields
- [S18 Review & send](../screens/S18_review-send/spec.md) — /w/:workspaceId/envelopes/:envelopeId/review
- [S19 Envelope detail](../screens/S19_envelope-detail/spec.md) — /w/:workspaceId/envelopes/:envelopeId
- [S23 Signing/approval portal](../screens/S23_signing-approval-portal/spec.md) — /sign/:assignmentId/review
- [S32 Notifications](../screens/S32_notifications/spec.md) — /w/:workspaceId/notifications
- [S34 System health & policy](../screens/S34_system-health-policy/spec.md) — /admin/ops
- [S39 Correct](../screens/S39_correct/spec.md) — /w/:workspaceId/envelopes/:envelopeId/correct
- [S43 Advanced routing](../screens/S43_advanced-routing/spec.md) — /w/:workspaceId/envelopes/:envelopeId/routing
Backend is authoritative; UI labels follow state guard; no direct key action or AI sensitive action.
