# WF-50 — AI extraction/field suggestions & playbook review

> D05: business workflow retained. Future physical API/table names, if shown, are historical examples; freeze contracts only at slice activation.

**Feature links:** [F15-05](../features/F15-05_schema-trich-xuat-truong-tuy-chinh-va-batch-reprocess/technical-spec.md), [F15-06](../features/F15-06_ai-de-xuat-field-loai-agreement-cho-editor-va-template-builder/technical-spec.md), [F15-07](../features/F15-07_ai-review-contract-theo-playbook-phien-ban-hoa/technical-spec.md), [F15-08](../features/F15-08_goi-y-sua-clause-redline-co-nguon-va-duyet-tung-thay-doi/technical-spec.md)

**Business workflow:**

| WF-50 AI extraction/field suggestions & playbook review | authorized reader + reviewer on exact version | select version/schema/rule → job/parser → candidates/citations → user review → metadata/draft only; stale/unknown/deny, no AI workflow action |

For transition/state guard, trust boundary and durable consistency see [state design](../system/states.md), [architecture](../system/architecture-detail.md), [canonical business rules](../system/business-rules.md). Do not assume physical API or enum yet.

## D04 related UI (proposed)
- [S17 Field editor](../screens/S17_field-editor/spec.md) — /w/:workspaceId/envelopes/:envelopeId/edit/fields
- [S21 Template editor](../screens/S21_template-editor/spec.md) — /w/:workspaceId/templates/:templateId/versions/:templateVersionId/edit
- [S60 Extraction schemas & review](../screens/S60_extraction-schemas-review/spec.md) — /w/:workspaceId/intelligence/extraction-schemas
- [S61 Playbook review & suggested redlines](../screens/S61_playbook-review-suggested-redlines/spec.md) — /w/:workspaceId/intelligence/review/:documentVersionId
- [S65 Request detail/negotiation](../screens/S65_request-detail-negotiation/spec.md) — /w/:workspaceId/agreement-requests/:requestId
Backend is authoritative; UI labels follow state guard; no direct key action or AI sensitive action.
