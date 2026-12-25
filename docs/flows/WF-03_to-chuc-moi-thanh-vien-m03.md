# WF-03 — Tổ chức/mời thành viên / M03

> D05: business workflow retained. Future physical API/table names, if shown, are historical examples; freeze contracts only at slice activation.

**Feature links:** [F03-01](../features/F03-01_workspace-ca-nhan-tao-to-chuc-va-chuyen-ngu-canh/technical-spec.md), [F03-02](../features/F03-02_moi-va-chap-nhan-thanh-vien/technical-spec.md), [F03-03](../features/F03-03_quan-ly-membership-rbac-va-lifecycle/technical-spec.md), [F03-05](../features/F03-05_nhom-nguoi-dung-permission-profile-va-phan-quyen-linh-hoat/technical-spec.md)

**Business workflow:**

| WF-03 | Tổ chức/mời thành viên / M03 | MEMBER tạo workspace hoặc ORG_ADMIN mời | Tạo workspace, owner membership → invite pending → accept → membership active, cấp role tối thiểu | Invite expired/revoked; role mismatch; OWNER hiệu lực cuối không bị xóa. (BR-03,BR-04) |

For transition/state guard, trust boundary and durable consistency see [state design](../system/states.md), [architecture](../system/architecture-detail.md), [canonical business rules](../system/business-rules.md). Do not assume physical API or enum yet.

## D04 related UI (proposed)
- [S06 Workspace overview](../screens/S06_workspace-overview/spec.md) — /w/:workspaceId
- [S10 Tổ chức & thành viên](../screens/S10_to-chuc-thanh-vien/spec.md) — /w/:workspaceId/settings/org
- [S37 Workspace policies & delegation](../screens/S37_workspace-policies-delegation/spec.md) — /w/:workspaceId/settings/access
Backend is authoritative; UI labels follow state guard; no direct key action or AI sensitive action.

## Delivery flow (logical, S02)
S02a: live account → create organization + OWNER in same transaction → list authorized context → switch, clear stale cache. S02b: active organization OWNER/authorized admin → issue bounded invitation proof for allowed role → invitee uses account-shell verified account + purpose-bound proof independently of org membership → see minimal proposed label/role → accept explicitly → revalidate invite/account/role/expiry and atomically consume+create membership → check context before entering. Wrong account, expired/revoked, recipient-proof substitution or duplicate consume denied/idempotent as applicable. Role change/revoke checks live actor/target/workspace and protects effective OWNER; no transfer OWNER in S02b, no org membership via signing invite. Real minimal UI/invite/revoke required to pass S02 exit; fixture-only remains PoC. No exact future API frozen.
