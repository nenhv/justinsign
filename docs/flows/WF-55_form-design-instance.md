# WF-55 — Form design & instance

> D05: business workflow retained. Future physical API/table names, if shown, are historical examples; freeze contracts only at slice activation.

**Feature links:** [F21-01](../features/F21-01_web-forms-builder-schema-nhieu-trang-va-dieu-kien-hien-thi/technical-spec.md), [F21-02](../features/F21-02_tao-form-tu-template-native-pdf-va-ai-schema-proposal/technical-spec.md), [F21-03](../features/F21-03_form-instances-link-email-prefill-va-standalone-submissions/technical-spec.md), [F21-04](../features/F21-04_map-du-lieu-form-sang-envelope-template-draft-va-handoff-signi/technical-spec.md)

**Business workflow:**

| WF-55 Form design & instance | form author/publisher and invited or authorized public filler | schema DRAFT→validate/publish→instance token/prefill→fill/server validate/submit once; no signing rights from form, expired or unauthorized block |

For transition/state guard, trust boundary and durable consistency see [state design](../system/states.md), [architecture](../system/architecture-detail.md), [canonical business rules](../system/business-rules.md). Do not assume physical API or enum yet.

## D04 related UI (proposed)
- [S15 New/draft step Files](../screens/S15_new-draft-step-files/spec.md) — /w/:workspaceId/envelopes/:envelopeId/edit/files
- [S16 Draft step recipients](../screens/S16_draft-step-recipients/spec.md) — /w/:workspaceId/envelopes/:envelopeId/edit/recipients
- [S18 Review & send](../screens/S18_review-send/spec.md) — /w/:workspaceId/envelopes/:envelopeId/review
- [S67 Web Form builder/library](../screens/S67_web-form-builder-library/spec.md) — /w/:workspaceId/forms/builder
- [S68 Form instance](../screens/S68_form-instance/spec.md) — /forms/:instanceId
Backend is authoritative; UI labels follow state guard; no direct key action or AI sensitive action.
