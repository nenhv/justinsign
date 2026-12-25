# WF-35 — Report/export/archive/retention

> D05: business workflow retained. Future physical API/table names, if shown, are historical examples; freeze contracts only at slice activation.

**Feature links:** [F03-07](../features/F03-07_chuyen-chu-so-huu-quan-ly-ho-so-sau-ky/technical-spec.md), [F04-03](../features/F04-03_bao-cao-van-hanh-ky-va-xuat-du-lieu/technical-spec.md), [F05-08](../features/F05-08_thung-rac-logic-khoi-phuc-va-chinh-sach-an/technical-spec.md), [F06-07](../features/F06-07_metadata-nghiep-vu-cau-hinh-tren-envelope/technical-spec.md), [F14-04](../features/F14-04_goi-tai-ho-so-ky-chung-tu-va-du-lieu-form-theo-lo/technical-spec.md), [F14-05](../features/F14-05_retention-purge-hold-noi-bo-va-export-truoc-xoa/technical-spec.md), [F14-06](../features/F14-06_authoritative-internal-reference-va-doi-soat-ban-sao/technical-spec.md), [F18-06](../features/F18-06_luu-tru-email-co-kiem-soat/technical-spec.md)

**Business workflow:**

| WF-35 Report/export/archive/retention | authorized reporter/custodian | ACL query→pick scope/format/policy→job re-check on generate/download; archive/hold/retention notices→explicit authorized purge only if references permit→minimal event | revoke, missing artifact, hold/active workflow blocks; state partial/unknown; no silent delete | F04-03, F05-08, F14-04–F14-06 |

For transition/state guard, trust boundary and durable consistency see [state design](../system/states.md), [architecture](../system/architecture-detail.md), [canonical business rules](../system/business-rules.md). Do not assume physical API or enum yet.

## D04 related UI (proposed)
- [S06 Workspace overview](../screens/S06_workspace-overview/spec.md) — /w/:workspaceId
- [S11 Kho tài liệu](../screens/S11_kho-tai-lieu/spec.md) — /w/:workspaceId/documents
- [S12 Chi tiết Document](../screens/S12_chi-tiet-document/spec.md) — /w/:workspaceId/documents/:documentId
- [S14 Envelope list](../screens/S14_envelope-list/spec.md) — /w/:workspaceId/envelopes
- [S18 Review & send](../screens/S18_review-send/spec.md) — /w/:workspaceId/envelopes/:envelopeId/review
- [S19 Envelope detail](../screens/S19_envelope-detail/spec.md) — /w/:workspaceId/envelopes/:envelopeId
- [S25 Recipient result](../screens/S25_recipient-result/spec.md) — /sign/:assignmentId/result
- [S28 Verification report](../screens/S28_verification-report/spec.md) — /verify/:verificationId
- [S29 Evidence & audit](../screens/S29_evidence-audit/spec.md) — /w/:workspaceId/envelopes/:envelopeId/evidence
- [S34 System health & policy](../screens/S34_system-health-policy/spec.md) — /admin/ops
- [S37 Workspace policies & delegation](../screens/S37_workspace-policies-delegation/spec.md) — /w/:workspaceId/settings/access
- [S40 Reports](../screens/S40_reports/spec.md) — /w/:workspaceId/reports
- [S44 Retention, trust & workspace policy](../screens/S44_retention-trust-workspace-policy/spec.md) — /w/:workspaceId/settings/policies
Backend is authoritative; UI labels follow state guard; no direct key action or AI sensitive action.
