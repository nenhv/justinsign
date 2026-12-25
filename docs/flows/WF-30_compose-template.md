# WF-30 — Compose template

> D05: business workflow retained. Future physical API/table names, if shown, are historical examples; freeze contracts only at slice activation.

**Feature links:** [F08-05](../features/F08-05_ghep-nhieu-template-va-tai-lieu-thanh-nhap/technical-spec.md), [F08-06](../features/F08-06_xuat-ban-mau-dung-chung-co-quan-ly-version-va-constraints/technical-spec.md)

**Business workflow:**

| WF-30 Compose template | template use authorized | select pinned revisions→resolve roles/docs/fields conflict→preview→draft clone | inaccessible/archived/geometry conflict explicit, no send until preflight | F08-05, F08-06 |

For transition/state guard, trust boundary and durable consistency see [state design](../system/states.md), [architecture](../system/architecture-detail.md), [canonical business rules](../system/business-rules.md). Do not assume physical API or enum yet.

## D04 related UI (proposed)
- [S15 New/draft step Files](../screens/S15_new-draft-step-files/spec.md) — /w/:workspaceId/envelopes/:envelopeId/edit/files
- [S20 Template list](../screens/S20_template-list/spec.md) — /w/:workspaceId/templates
- [S21 Template editor](../screens/S21_template-editor/spec.md) — /w/:workspaceId/templates/:templateId/versions/:templateVersionId/edit
- [S41 Template composition](../screens/S41_template-composition/spec.md) — /w/:workspaceId/templates/compositions
Backend is authoritative; UI labels follow state guard; no direct key action or AI sensitive action.
