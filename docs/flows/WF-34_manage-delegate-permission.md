# WF-34 — Manage/delegate permission

> D05: business workflow retained. Future physical API/table names, if shown, are historical examples; freeze contracts only at slice activation.

**Feature links:** [F01-05](../features/F01-05_dang-nhap-federated-sso-to-chuc/technical-spec.md), [F03-05](../features/F03-05_nhom-nguoi-dung-permission-profile-va-phan-quyen-linh-hoat/technical-spec.md), [F03-06](../features/F03-06_shared-access-quan-ly-gui-envelope-thay-owner-khong-ky-thay/technical-spec.md), [F03-07](../features/F03-07_chuyen-chu-so-huu-quan-ly-ho-so-sau-ky/technical-spec.md), [F03-08](../features/F03-08_branding-workspace-va-ho-so-gui-ky/technical-spec.md), [F09-08](../features/F09-08_doi-nguoi-chiu-trach-nhiem-delegated-signer-co-bang-chung/technical-spec.md), [F19-04](../features/F19-04_phan-cap-quan-tri-va-feature-access-policy/technical-spec.md), [F19-05](../features/F19-05_quan-ly-nhieu-workspace-account-duoc-uy-quyen-va-thao-tac-quan/technical-spec.md)

**Business workflow:**

| WF-34 Manage/delegate permission | owner/admin grants scoped privilege | preview actual resource scope and target→step-up→grant/delegate/custody/policy revision (or revoke)→recheck access/token→audit actual actor+represented | last active OWNER/no ACL/cross tenant/expired blocked; signed evidence stays | F03-05–F03-08, F19-04, F19-05 |

For transition/state guard, trust boundary and durable consistency see [state design](../system/states.md), [architecture](../system/architecture-detail.md), [canonical business rules](../system/business-rules.md). Do not assume physical API or enum yet.

## D04 related UI (proposed)
- [S03 Đăng nhập](../screens/S03_dang-nhap/spec.md) — /login
- [S09 Tài khoản & bảo mật](../screens/S09_tai-khoan-bao-mat/spec.md) — /settings/security
- [S10 Tổ chức & thành viên](../screens/S10_to-chuc-thanh-vien/spec.md) — /w/:workspaceId/settings/org
- [S12 Chi tiết Document](../screens/S12_chi-tiet-document/spec.md) — /w/:workspaceId/documents/:documentId
- [S14 Envelope list](../screens/S14_envelope-list/spec.md) — /w/:workspaceId/envelopes
- [S18 Review & send](../screens/S18_review-send/spec.md) — /w/:workspaceId/envelopes/:envelopeId/review
- [S19 Envelope detail](../screens/S19_envelope-detail/spec.md) — /w/:workspaceId/envelopes/:envelopeId
- [S23 Signing/approval portal](../screens/S23_signing-approval-portal/spec.md) — /sign/:assignmentId/review
- [S33 System administration](../screens/S33_system-administration/spec.md) — /admin/accounts
- [S34 System health & policy](../screens/S34_system-health-policy/spec.md) — /admin/ops
- [S37 Workspace policies & delegation](../screens/S37_workspace-policies-delegation/spec.md) — /w/:workspaceId/settings/access
- [S39 Correct](../screens/S39_correct/spec.md) — /w/:workspaceId/envelopes/:envelopeId/correct
- [S43 Advanced routing](../screens/S43_advanced-routing/spec.md) — /w/:workspaceId/envelopes/:envelopeId/routing
- [S44 Retention, trust & workspace policy](../screens/S44_retention-trust-workspace-policy/spec.md) — /w/:workspaceId/settings/policies
Backend is authoritative; UI labels follow state guard; no direct key action or AI sensitive action.
