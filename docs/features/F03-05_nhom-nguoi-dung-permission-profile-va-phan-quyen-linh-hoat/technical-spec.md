# F03-05 — Nhóm người dùng, permission profile và phân quyền linh hoạt

<!-- BEGIN FEATURE CONTEXT -->
Rank 85 · M03 Organization & Workspace · P2 · Slice S09 · [LOGICAL](../../system/implementation-status.md#design-readiness)

- Phụ thuộc F03-02, F03-03, F03-04, F14-01 · [gate](../../system/vertical-slices.md) P09 · [support](../../system/dependency-graph.md) —
- [BR](../../system/business-rules.md) BR-03, BR-04, BR-34, BR-38 · [Security](../../system/security-invariants.md) SEC-01, SEC-02, SEC-10, SEC-15 · [quyền](../../system/permissions.md) · [WF-03](../../flows/WF-03_to-chuc-moi-thanh-vien-m03.md), [WF-34](../../flows/WF-34_manage-delegate-permission.md)
- [Mô hình logic](../../system/domain-model.md#logical-erd) · BE dự kiến apps/api/src/modules/workspace/. Chưa mở DDL, HTTP mới hoặc code cho toàn feature.
<!-- END FEATURE CONTEXT -->

## Quyết định nghiệp vụ

- Chủ thể và quyền: Người quản policy trong trần được ủy quyền, không tự tăng quyền.
- Lệnh và dữ liệu: M03 · previewPolicy và publishProfile trên Group, PermissionProfile và binding với Membership.
- Chuyển trạng thái: Preview hiển thị quyền hiệu lực. Kiểm lại phiên bản policy và membership trước publish kèm audit. ACL file độc lập.
- Từ chối: Không sản sinh OWNER hay quyền ký từ group. Stale revision phải preview lại.
- Cần chốt: Chốt cách hợp nhất nhiều profile và thứ tự deny.

## Kịch bản nghiệp vụ

- Phase: P2. Actor: ORG_ADMIN. Main: CRUD group, profile quyền hữu hạn (read/send/template/share/report), gán member/group, preview effective scope, publish revision; alt dùng profile mặc định; exc privilege escalation, revoke OWNER hiệu lực cuối, conflict.
- Perm/security: org.role.manage với fresh MFA, least privilege, backend ABAC/RBAC deny mặc định, rule precedence rõ; không có quyền ký thay/PKI operator mặc định. Thu hồi làm cache/query/AI request mới bị chặn.
- Dependencies: F03-02, F03-03, F03-04, F14-01. Screen: S10, S37. Workflow: WF-03, WF-34.


- Source: DS-PERM, DS-E.

## Stable acceptance criteria
| AC ID | Kết quả cần quan sát | Phạm vi |
|---|---|---|
| AC-F03-05-01 | một profile thay quyền cho các user đang gán nhưng không ngầm mở ACL file khác; member tự escalates bị từ chối; change profile audit old/new/version. | P2 proposed |

ROADMAP / S09 (workspace expansion; không phải S02 hiện tại). Physical schema, exact API, tasks not frozen. Read requirements, [system domain model](../../system/domain-model.md), [vertical slice plan](../../system/vertical-slices.md). Design only when selected using the [active feature template](../../system/engineering.md) and [current delivery roadmap](../../development-roadmap.md); previous D03/D04 guesses archived in baseline ZIP, not implementation requirements.

## Backend logical implementation (activation-gated)

1. **Policy draft.** Active ORG_ADMIN/OWNER with management grant and fresh purpose-bound MFA creates/edits finite profile from approved capability allowlist and groups of active members. Validate workspace, unique names, bounded memberships, no nested/inherited arbitrary ABAC expression. Compute preview effective actions from current static role ceiling + proposed profile/group sets; highest role, OWNER, signing/PKI rights cannot be manufactured by group. Explicit document ACL remains separate.
2. **Publish/assign/remove.** Require expected policy/group/membership revision and live actor permissions under established workspace/owner lock order; actor cannot raise own or others above delegation ceiling or self-promote. Atomically apply membership/profile assignments and policy revision with audit before→after effective permission; ambiguous/stale preview forces reread. Revoke or archive profiles/groups removes effective grants immediately, preserves history and last-owner rule. Every subsequent access/AI request derives live capability and object ACL; no UI or cache as authority.
3. **Data/edge.** Logical group membership and reusable versioned finite permission sets only when feature activated; reuse same IAM memberships/grants, no per-user duplicated permissions or policy engine service. Inactive/cross-tenant members, escalation, protected roles, orphan references and stale revisions fail safely.
4. **AC-F03-05-01 fixture (NOT_RUN).** Group profile enables send for A but cannot read B's private doc; member cannot escalate through group; revoke disables new send/AI immediately; stale concurrent edits 409 and audit old/new policy revision. Last OWNER remains unchanged.
Product references: [DocuSign permission profiles](https://developers.docusign.com/docs/esign-rest-api/reference/accounts/accountpermissionprofiles), [groups](https://developers.docusign.com/docs/esign-rest-api/reference/usergroups/groups).

## Giao diện

<!-- BEGIN SCREEN CONTEXT -->
| Màn hình | Route | Operation thuộc vùng | Thiết kế |
| --- | --- | --- | --- |
| [Screen S10 · Tổ chức & thành viên](../../screens/S10_to-chuc-thanh-vien/spec.md) | /w/:workspaceId/settings/org | Chưa mở | NOT_DESIGNED |
| [Screen S37 · Workspace policies & delegation](../../screens/S37_workspace-policies-delegation/spec.md) | /w/:workspaceId/settings/access | Chưa mở | NOT_DESIGNED |
<!-- END SCREEN CONTEXT -->

## Ca kiểm thử

### Kiểm chứng với dữ liệu giả lập · NOT_RUN

- TC-F03-05-01 → AC-F03-05-01. Đổi profile của nhóm A khi một thành viên vừa rời nhóm. Kiểm API và DB người đó không được cấp grant, admin không đọc được file riêng.
