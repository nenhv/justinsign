# WF-33 — Advanced route

> D05: business workflow retained. Future physical API/table names, if shown, are historical examples; freeze contracts only at slice activation.

**Feature links:** [F07-09](../features/F07-09_conditional-calculated-linked-field-rules/technical-spec.md), [F09-05](../features/F09-05_vai-tro-recipient-mo-rong-cc-can-xem-dien-dieu-phoi/technical-spec.md), [F09-06](../features/F09-06_dieu-kien-lich-gui-delay-va-pause-resume-buoc/technical-spec.md), [F09-07](../features/F09-07_nhom-nguoi-ky-any-one-of-group/technical-spec.md)

**Business workflow:**

| WF-33 Advanced route | sender publishes route; workers/eligible recipients act | validate graph/assignments/ACL, conditional evaluation frozen refs→activate due stage, group claim atomic→actual actor review/auth/sign or ack→all required done→next | stale inputs/expired/branch unknown/no access block or explicit action; parallel stage serialized PDF commits | F07-09, F09-05–F09-07 |

For transition/state guard, trust boundary and durable consistency see [state design](../system/states.md), [architecture](../system/architecture-detail.md), [canonical business rules](../system/business-rules.md). Do not assume physical API or enum yet.

## D04 related UI (proposed)
- [S16 Draft step recipients](../screens/S16_draft-step-recipients/spec.md) — /w/:workspaceId/envelopes/:envelopeId/edit/recipients
- [S17 Field editor](../screens/S17_field-editor/spec.md) — /w/:workspaceId/envelopes/:envelopeId/edit/fields
- [S19 Envelope detail](../screens/S19_envelope-detail/spec.md) — /w/:workspaceId/envelopes/:envelopeId
- [S21 Template editor](../screens/S21_template-editor/spec.md) — /w/:workspaceId/templates/:templateId/versions/:templateVersionId/edit
- [S23 Signing/approval portal](../screens/S23_signing-approval-portal/spec.md) — /sign/:assignmentId/review
- [S35 Workflow automation](../screens/S35_workflow-automation/spec.md) — /w/:workspaceId/workflows
- [S42 Field rules](../screens/S42_field-rules/spec.md) — /w/:workspaceId/envelopes/:envelopeId/field-rules
- [S43 Advanced routing](../screens/S43_advanced-routing/spec.md) — /w/:workspaceId/envelopes/:envelopeId/routing
Backend is authoritative; UI labels follow state guard; no direct key action or AI sensitive action.
