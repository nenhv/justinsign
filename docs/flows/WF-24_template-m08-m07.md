# WF-24 — Template / M08,M07

> D05: business workflow retained. Future physical API/table names, if shown, are historical examples; freeze contracts only at slice activation.

**Feature links:** [F07-02](../features/F07-02_dat-va-gan-truong-ky-nhap-lieu/technical-spec.md), [F07-06](../features/F07-06_truong-prefill-read-only-custom-field-library/technical-spec.md), [F07-07](../features/F07-07_vi-tri-anchor-tu-dong-theo-van-ban/technical-spec.md), [F08-01](../features/F08-01_tao-mau-danh-sach-va-quan-ly-metadata/technical-spec.md), [F08-02](../features/F08-02_thiet-ke-mau-role-slots-va-xuat-ban-phien-ban/technical-spec.md), [F08-03](../features/F08-03_dung-mau-tao-envelope-moi/technical-spec.md), [F08-04](../features/F08-04_archive-phuc-hoi-va-pham-vi-su-dung-mau/technical-spec.md), [F08-05](../features/F08-05_ghep-nhieu-template-va-tai-lieu-thanh-nhap/technical-spec.md), [F08-06](../features/F08-06_xuat-ban-mau-dung-chung-co-quan-ly-version-va-constraints/technical-spec.md), [F15-06](../features/F15-06_ai-de-xuat-field-loai-agreement-cho-editor-va-template-builder/technical-spec.md)

**Business workflow:**

| WF-24 | Template / M08,M07 | SENDER có quyền template | Tạo bản nháp → role placeholder/field → publish version → instantiate draft | Archive template không thay envelope đã tạo; policy ACL và version (BR-24,BR-03,BR-07) |

For transition/state guard, trust boundary and durable consistency see [state design](../system/states.md), [architecture](../system/architecture-detail.md), [canonical business rules](../system/business-rules.md). Do not assume physical API or enum yet.

## D04 related UI (proposed)
- [S15 New/draft step Files](../screens/S15_new-draft-step-files/spec.md) — /w/:workspaceId/envelopes/:envelopeId/edit/files
- [S17 Field editor](../screens/S17_field-editor/spec.md) — /w/:workspaceId/envelopes/:envelopeId/edit/fields
- [S20 Template list](../screens/S20_template-list/spec.md) — /w/:workspaceId/templates
- [S21 Template editor](../screens/S21_template-editor/spec.md) — /w/:workspaceId/templates/:templateId/versions/:templateVersionId/edit
- [S41 Template composition](../screens/S41_template-composition/spec.md) — /w/:workspaceId/templates/compositions
- [S42 Field rules](../screens/S42_field-rules/spec.md) — /w/:workspaceId/envelopes/:envelopeId/field-rules
Backend is authoritative; UI labels follow state guard; no direct key action or AI sensitive action.
