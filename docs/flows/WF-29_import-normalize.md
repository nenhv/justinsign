# WF-29 — Import/normalize

> D05: business workflow retained. Future physical API/table names, if shown, are historical examples; freeze contracts only at slice activation.

**Feature links:** [F05-06](../features/F05-06_import-nhieu-dinh-dang-va-chuyen-sang-pdf/technical-spec.md), [F05-07](../features/F05-07_import-tai-lieu-tu-kho-ngoai-co-quyen/technical-spec.md), [F07-08](../features/F07-08_phat-hien-truong-acroform-va-de-xuat-chuyen-doi/technical-spec.md)

**Business workflow:**

| WF-29 Import/normalize | SENDER chooses file(s) or scoped connector | sniff/scan/limit→native immutable source→sandbox conversion if needed→preview confirms normalized version→READY | invalid/encrypted/malicious/timeout quarantine/reject, no send | F05-06, F05-07, F07-08 |

For transition/state guard, trust boundary and durable consistency see [state design](../system/states.md), [architecture](../system/architecture-detail.md), [canonical business rules](../system/business-rules.md). Do not assume physical API or enum yet.

## D04 related UI (proposed)
- [S11 Kho tài liệu](../screens/S11_kho-tai-lieu/spec.md) — /w/:workspaceId/documents
- [S12 Chi tiết Document](../screens/S12_chi-tiet-document/spec.md) — /w/:workspaceId/documents/:documentId
- [S15 New/draft step Files](../screens/S15_new-draft-step-files/spec.md) — /w/:workspaceId/envelopes/:envelopeId/edit/files
- [S17 Field editor](../screens/S17_field-editor/spec.md) — /w/:workspaceId/envelopes/:envelopeId/edit/fields
- [S42 Field rules](../screens/S42_field-rules/spec.md) — /w/:workspaceId/envelopes/:envelopeId/field-rules
Backend is authoritative; UI labels follow state guard; no direct key action or AI sensitive action.
