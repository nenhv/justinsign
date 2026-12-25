# WF-07 — Recipient & field / M06,M07

> D05: business workflow retained. Future physical API/table names, if shown, are historical examples; freeze contracts only at slice activation.

**Feature links:** [F02-04](../features/F02-04_so-dia-chi-va-nhom-lien-he/technical-spec.md), [F03-06](../features/F03-06_shared-access-quan-ly-gui-envelope-thay-owner-khong-ky-thay/technical-spec.md), [F03-08](../features/F03-08_branding-workspace-va-ho-so-gui-ky/technical-spec.md), [F06-02](../features/F06-02_nguoi-nhan-vai-tro-tai-lieu-va-signing-order/technical-spec.md), [F06-03](../features/F06-03_cau-hinh-yeu-cau-ky-va-luu-nhap/technical-spec.md), [F06-04](../features/F06-04_preflight-khoa-snapshot-va-gui-yeu-cau/technical-spec.md), [F06-07](../features/F06-07_metadata-nghiep-vu-cau-hinh-tren-envelope/technical-spec.md), [F06-09](../features/F06-09_tai-lieu-bo-sung-per-document-visibility-va-acknowledgement/technical-spec.md), [F06-10](../features/F06-10_khoa-chinh-sua-va-kiem-soat-cong-tac/technical-spec.md), [F07-01](../features/F07-01_pdf-canvas-dieu-huong-va-chon-recipient-item/technical-spec.md), [F07-02](../features/F07-02_dat-va-gan-truong-ky-nhap-lieu/technical-spec.md), [F07-03](../features/F07-03_field-properties-required-va-constraints/technical-spec.md), [F07-04](../features/F07-04_luu-nhap-va-preview-truoc-gui/technical-spec.md), [F07-05](../features/F07-05_thu-vien-truong-esign-va-nhap-lieu-mo-rong/technical-spec.md), [F07-06](../features/F07-06_truong-prefill-read-only-custom-field-library/technical-spec.md), [F07-07](../features/F07-07_vi-tri-anchor-tu-dong-theo-van-ban/technical-spec.md), [F07-08](../features/F07-08_phat-hien-truong-acroform-va-de-xuat-chuyen-doi/technical-spec.md), [F07-09](../features/F07-09_conditional-calculated-linked-field-rules/technical-spec.md)

**Business workflow:**

| WF-07 | Recipient & field / M06,M07 | SENDER draft | Thêm signer/approver/viewer, group → chọn doc và actor → gán field validate → review → SEND | Thiếu signer/required field/invalid role → preflight fail; kéo thả có phương thức thay thế. (BR-06,BR-07) |

## Execution sequence and verification (logical)

1. Sender with ENV_EDIT and exact current DRAFT selects pinned source item and recipient role. Backend checks role compatibility, one-based physical page, canonical normalized CropBox rectangle and finite bounds. Rotation/zoom conversion must round-trip; no screen-pixel persistence.
2. Save field definitions and draft revision together; recipient changes/deletes require explicit handling of assigned fields. Stale tab rejects, no optimistic persisted state. Preview only field setup; not digital signature.
3. SEND locks template/roles/fields/version into item-specific R0, no post-SEND editing. Recipient edits only own permitted fields, server validates required values; signed bytes changed only by authorized signing increment. P04 geometry/access/CAS tests on rotated/cropped pages. NOT_RUN.

For transition/state guard, trust boundary and durable consistency see [state design](../system/states.md), [architecture](../system/architecture-detail.md), [canonical business rules](../system/business-rules.md). Do not assume physical API or enum yet.

## D04 related UI (proposed)
- [S14 Envelope list](../screens/S14_envelope-list/spec.md) — /w/:workspaceId/envelopes
- [S15 New/draft step Files](../screens/S15_new-draft-step-files/spec.md) — /w/:workspaceId/envelopes/:envelopeId/edit/files
- [S16 Draft step recipients](../screens/S16_draft-step-recipients/spec.md) — /w/:workspaceId/envelopes/:envelopeId/edit/recipients
- [S17 Field editor](../screens/S17_field-editor/spec.md) — /w/:workspaceId/envelopes/:envelopeId/edit/fields
- [S18 Review & send](../screens/S18_review-send/spec.md) — /w/:workspaceId/envelopes/:envelopeId/review
- [S19 Envelope detail](../screens/S19_envelope-detail/spec.md) — /w/:workspaceId/envelopes/:envelopeId
- [S21 Template editor](../screens/S21_template-editor/spec.md) — /w/:workspaceId/templates/:templateId/versions/:templateVersionId/edit
- [S23 Signing/approval portal](../screens/S23_signing-approval-portal/spec.md) — /sign/:assignmentId/review
- [S36 Contacts](../screens/S36_contacts/spec.md) — /w/:workspaceId/contacts
- [S37 Workspace policies & delegation](../screens/S37_workspace-policies-delegation/spec.md) — /w/:workspaceId/settings/access
- [S39 Correct](../screens/S39_correct/spec.md) — /w/:workspaceId/envelopes/:envelopeId/correct
- [S40 Reports](../screens/S40_reports/spec.md) — /w/:workspaceId/reports
- [S42 Field rules](../screens/S42_field-rules/spec.md) — /w/:workspaceId/envelopes/:envelopeId/field-rules
Backend is authoritative; UI labels follow state guard; no direct key action or AI sensitive action.
