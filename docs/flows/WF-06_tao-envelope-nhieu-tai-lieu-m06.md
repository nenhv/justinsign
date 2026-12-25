# WF-06 — Tạo envelope nhiều tài liệu / M06

> D05: business workflow retained. Future physical API/table names, if shown, are historical examples; freeze contracts only at slice activation.

**Feature links:** [F05-01](../features/F05-01_tai-len-pdf-va-tao-documentversion-dau-tien/technical-spec.md), [F05-09](../features/F05-09_watermark-ban-nhap-va-xem-kiem-soat/technical-spec.md), [F06-01](../features/F06-01_khoi-tao-nhap-chon-tai-lieu-va-thu-tu-hien-thi/technical-spec.md), [F06-03](../features/F06-03_cau-hinh-yeu-cau-ky-va-luu-nhap/technical-spec.md), [F06-05](../features/F06-05_danh-sach-va-chi-tiet-envelope/technical-spec.md), [F08-03](../features/F08-03_dung-mau-tao-envelope-moi/technical-spec.md)

**Business workflow:**

| WF-06 | Tạo envelope nhiều tài liệu / M06 | SENDER có read đúng versions | Draft → chọn doc/version và thứ tự → settings/email → save | Tài liệu thiếu quyền/unsupported → không cho gửi. Frozen snapshot sau send. (BR-06) |

## Execution sequence and verification (logical)

P0 one PDF, two sequential signers; multiple items later. 1. Sender creates editable DRAFT from exact permitted DocumentVersion. Select ordered recipient assignments and fields; no actionable token yet. 2. Preflight current draft revision, actor permission to each pinned source, safe available bytes, field geometry/assignments, expiry; cert issuance pathway allowed but no cert required to SEND. 3. Stage independent per-item R0 with predeclared AcroForm fields and manifest. Freeze snapshot+source version/hash+R0 hash+route in transaction with initial assignment and scoped invite/outbox. CAS stale draft or changed source permission denies publication. 4. Worker delivers scoped committed invite only; known-no-send retry separately; never duplicate SEND or fake email success. Source document v2 never changes sent R0; same source in two envelopes independent. P04 proof with synthetic mailbox + stale/replay/scope checks. NOT_RUN.

For transition/state guard, trust boundary and durable consistency see [state design](../system/states.md), [architecture](../system/architecture-detail.md), [canonical business rules](../system/business-rules.md). Do not assume physical API or enum yet.

## D04 related UI (proposed)
- [S11 Kho tài liệu](../screens/S11_kho-tai-lieu/spec.md) — /w/:workspaceId/documents
- [S12 Chi tiết Document](../screens/S12_chi-tiet-document/spec.md) — /w/:workspaceId/documents/:documentId
- [S14 Envelope list](../screens/S14_envelope-list/spec.md) — /w/:workspaceId/envelopes
- [S15 New/draft step Files](../screens/S15_new-draft-step-files/spec.md) — /w/:workspaceId/envelopes/:envelopeId/edit/files
- [S16 Draft step recipients](../screens/S16_draft-step-recipients/spec.md) — /w/:workspaceId/envelopes/:envelopeId/edit/recipients
- [S17 Field editor](../screens/S17_field-editor/spec.md) — /w/:workspaceId/envelopes/:envelopeId/edit/fields
- [S18 Review & send](../screens/S18_review-send/spec.md) — /w/:workspaceId/envelopes/:envelopeId/review
- [S19 Envelope detail](../screens/S19_envelope-detail/spec.md) — /w/:workspaceId/envelopes/:envelopeId
- [S20 Template list](../screens/S20_template-list/spec.md) — /w/:workspaceId/templates
- [S21 Template editor](../screens/S21_template-editor/spec.md) — /w/:workspaceId/templates/:templateId/versions/:templateVersionId/edit
- [S23 Signing/approval portal](../screens/S23_signing-approval-portal/spec.md) — /sign/:assignmentId/review
Backend is authoritative; UI labels follow state guard; no direct key action or AI sensitive action.

**AC-F06-01-01 scope:** P0 one item and pinned version only; two-item distinct ordering is later P1/S09. A successful P0 observation does not close full multi-item AC.
