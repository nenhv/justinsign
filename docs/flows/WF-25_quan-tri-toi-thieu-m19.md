# WF-25 — Quản trị tối thiểu / M19

> D05: business workflow retained. Future physical API/table names, if shown, are historical examples; freeze contracts only at slice activation.

**Feature links:** [F14-03](../features/F14-03_doi-soat-integrity-retention-va-dieu-tra/technical-spec.md), [F19-01](../features/F19-01_quan-tri-trang-thai-tai-khoan/technical-spec.md), [F19-02](../features/F19-02_theo-doi-van-hanh-va-xu-ly-su-co-toi-thieu/technical-spec.md), [F19-03](../features/F19-03_thiet-lap-chinh-sach-an-toan-toan-he-thong/technical-spec.md), [F19-04](../features/F19-04_phan-cap-quan-tri-va-feature-access-policy/technical-spec.md), [F19-05](../features/F19-05_quan-ly-nhieu-workspace-account-duoc-uy-quyen-va-thao-tac-quan/technical-spec.md), [F19-06](../features/F19-06_trang-trang-thai-cong-khai-va-thong-bao-su-co/technical-spec.md)

**Business workflow:**

| WF-25 | Quản trị tối thiểu / M19 | SYSTEM_ADMIN theo privilege | Kiểm tra health, khóa tài khoản/đổi policy đã được duyệt, audit | Reauth/confirm; không browse doc/keys; job và signing safety nếu khóa account (BR-26,BR-17,BR-02) |

For transition/state guard, trust boundary and durable consistency see [state design](../system/states.md), [architecture](../system/architecture-detail.md), [canonical business rules](../system/business-rules.md). Do not assume physical API or enum yet.

## D04 related UI (proposed)
- [S29 Evidence & audit](../screens/S29_evidence-audit/spec.md) — /w/:workspaceId/envelopes/:envelopeId/evidence
- [S33 System administration](../screens/S33_system-administration/spec.md) — /admin/accounts
- [S34 System health & policy](../screens/S34_system-health-policy/spec.md) — /admin/ops
- [S37 Workspace policies & delegation](../screens/S37_workspace-policies-delegation/spec.md) — /w/:workspaceId/settings/access
- [S44 Retention, trust & workspace policy](../screens/S44_retention-trust-workspace-policy/spec.md) — /w/:workspaceId/settings/policies
- [S45 Service status](../screens/S45_service-status/spec.md) — /status
Backend is authoritative; UI labels follow state guard; no direct key action or AI sensitive action.
