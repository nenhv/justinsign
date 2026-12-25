# WF-56 — DocGen & envelope draft

> D05: business workflow retained. Future physical API/table names, if shown, are historical examples; freeze contracts only at slice activation.

**Feature links:** [F21-04](../features/F21-04_map-du-lieu-form-sang-envelope-template-draft-va-handoff-signi/technical-spec.md), [F21-05](../features/F21-05_dynamic-document-generation-template-typed-placeholders-va-tab/technical-spec.md), [F21-06](../features/F21-06_docgen-render-jobs-preview-to-immutable-version/technical-spec.md)

**Business workflow:**

| WF-56 DocGen & envelope draft | generation.run / sender | select approved template + typed source snapshot → sandbox render → output version/hash + preview → explicit F06 draft/send; errors/replay no auto send/approve |

For transition/state guard, trust boundary and durable consistency see [state design](../system/states.md), [architecture](../system/architecture-detail.md), [canonical business rules](../system/business-rules.md). Do not assume physical API or enum yet.

## D04 related UI (proposed)
- [S15 New/draft step Files](../screens/S15_new-draft-step-files/spec.md) — /w/:workspaceId/envelopes/:envelopeId/edit/files
- [S16 Draft step recipients](../screens/S16_draft-step-recipients/spec.md) — /w/:workspaceId/envelopes/:envelopeId/edit/recipients
- [S17 Field editor](../screens/S17_field-editor/spec.md) — /w/:workspaceId/envelopes/:envelopeId/edit/fields
- [S18 Review & send](../screens/S18_review-send/spec.md) — /w/:workspaceId/envelopes/:envelopeId/review
- [S68 Form instance](../screens/S68_form-instance/spec.md) — /forms/:instanceId
- [S69 DocGeneration designer/preview](../screens/S69_docgeneration-designer-preview/spec.md) — /w/:workspaceId/document-generation
Backend is authoritative; UI labels follow state guard; no direct key action or AI sensitive action.
