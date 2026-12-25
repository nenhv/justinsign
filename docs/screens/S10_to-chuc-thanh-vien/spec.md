# S10 — Tổ chức & thành viên

> D05: UI pattern retained; only active S01 operation IDs in current OpenAPI are contract candidates. Future regions/endpoints are roadmap illustrations, not frozen implementation.

**Status:** D04 PROPOSED, NOT_RENDERED, not READY_FOR_IMPLEMENTATION. **Route:** /w/:workspaceId/settings/org. Frontend only, not API route.

**Actor:** Mode A: account self / active workspace OWNER or org admin, limited member view. Mode B: intended verified invitee, pre-membership account shell

**Purpose:** Quản lý tổ chức, invitations, memberships; roles do backend.

**Phase:** - **P0:** ["F03-01"]
- **P1:** ["F03-02", "F03-03"]
- **P2:** ["F03-05"]

**Related features:** [F03-01](../../features/F03-01_workspace-ca-nhan-tao-to-chuc-va-chuyen-ngu-canh/technical-spec.md), [F03-02](../../features/F03-02_moi-va-chap-nhan-thanh-vien/technical-spec.md), [F03-03](../../features/F03-03_quan-ly-membership-rbac-va-lifecycle/technical-spec.md), [F03-05](../../features/F03-05_nhom-nguoi-dung-permission-profile-va-phan-quyen-linh-hoat/technical-spec.md)

**Related workflows:** [WF-03](../../flows/WF-03_to-chuc-moi-thanh-vien-m03.md), [WF-28](../../flows/WF-28_dashboard-quyen-truy-cap-va-tim-kiem-m03-m04-m05-m17.md), [WF-34](../../flows/WF-34_manage-delegate-permission.md)

## Permissions and access boundary

- listWorkspaces: workspace.list; Account self
- createWorkspace: workspace.create; Account self
- checkWorkspaceContext: workspace.enter; Member
- inviteWorkspaceMember: workspace.membership.invite; Workspace admin
- acceptMembershipInvitation: workspace.membership.accept; Verified account
- manageMembershipInvitation: workspace.membership.invite; Workspace admin
- listMemberships: workspace.membership.read; Workspace member
- changeMembership: workspace.membership.manage; Workspace admin
- listMembershipInvitations: workspace.membership.read; Workspace admin
- beginStepUp: self.stepUp; Authenticated account
- verifyStepUp: self.stepUp; Authenticated account

## Layout regions / components

- AppShell settings
- Workspace context card kind/name/role/state
- S02a list/create workspace (F03-01/P0)
- S02b minimum real member list + invitations and allowed-role change/revoke (F03-02/03 product P1); invitee mode separate account-shell confirmation before membership
- P2 profiles/groups link S37

## ASCII wireframe

```text

[Org settings] [Members] [Invitations]
[Workspace context] [Create org]
[Name | Role | State | Menu]
[Invite member]

```

## Data inventory

- {"field": "items/nextCursor", "origin": "listWorkspaces; chỉ projection DTO được phép"}
- {"field": "workspaceId/displayName/kind/role/state", "origin": "createWorkspace; chỉ projection DTO được phép"}
- {"field": "workspace/membershipRevision/capabilities", "origin": "checkWorkspaceContext; chỉ projection DTO được phép"}
- {"field": "invitationId/status/expiresAt", "origin": "inviteWorkspaceMember; chỉ projection DTO được phép"}
- {"field": "workspaceId/displayName/kind/role/state", "origin": "acceptMembershipInvitation; chỉ projection DTO được phép"}
- {"field": "invitationId/status", "origin": "manageMembershipInvitation; chỉ projection DTO được phép"}
- {"field": "items/nextCursor", "origin": "listMemberships; chỉ projection DTO được phép"}
- {"field": "membershipId/userId/displayName/role/state/revision", "origin": "changeMembership; chỉ projection DTO được phép"}
- {"field": "items/nextCursor", "origin": "listMembershipInvitations; chỉ projection DTO được phép"}
- {"field": "challengeId/expiresAt/status", "origin": "beginStepUp; chỉ projection DTO được phép"}
- {"field": "proofId/purpose/contextId/expiresAt", "origin": "verifyStepUp; chỉ projection DTO được phép"}
- {"field": "screen state, focus, pending action, validation, filters; không thay domain state", "origin": "UI transient"}

## Browser API mapping — current S01 only
No mounted contract for this roadmap screen. Define minimal API at relevant slice; previous D04 candidates in historical snapshot.

## Interactions

- Create workspace from account self; after result check context
- S02b invite by email + allowed role (not OWNER/SYSTEM_ADMIN/PKI); list pending invitations, manage only allowed state
- accept in pre-membership account-shell scoped proof mode; no existing org membership required. Recheck live context after explicit accept before workspace landing
- changeMembership role/status after step-up exact target + explicit confirmation; denied last effective OWNER change/removal show message

## Form validation and state guards

- Organization role and member revision checked server-side; valid invite only; cannot self-escalate
- Member without manage/list capability only context view; no admin content implication

## States

- **loading:** Skeleton members/invites
- **empty:** No members besides owner, no pending invites
- **error:** Expired invite/conflict/last-owner/revoked permission
- **success:** Membership confirmed/updated with fresh role
- **disabled:** Role/invite disabled under permission or pending
- **conditional:** S02a create/context; S02b invitations/roles (P1 pulled forward); P2 custom profiles elsewhere

## Responsive behavior

Tabs scroll; member rows turn cards with role/status; confirmation drawer.

## Accessibility

Labels and table headers; role changes described with effect; focus confirmation, status feedback.

## Security surface

- Current membership grant ceiling, last effective OWNER transactional guard; no raw proof token in logs/storage/history/referrer; exact verified invitee and purpose before showing org label/role. Organization admin does not imply document read.

## Review amendments / unresolved decisions

No screen-specific review override; shared D03 review/gates apply.

## Acceptance criteria (proposed, NOT_RUN)

- UIAC-S10-01: Member denied admin action; workspace scope verified after switch — NOT_RUN

- UIAC-S10-02: Last admin removal rejected (tên tiêu chí lịch sử). Quy tắc S02b hiện hành bảo vệ OWNER hiệu lực cuối cùng. Không suy ra lệnh cấm riêng cho ORG_ADMIN cuối cùng. — NOT_RUN

- UIAC-S10-03: Invite acceptance never exposes unrelated organization/member data. — NOT_RUN

## Source basis (static, observation, proposed)

- Tài liệu chính thức DocuSign eSignature: https://www.docusign.com/products/electronic-signature/features (khảo sát tính năng, không xác nhận UI live).
- D03 screens/S10_to-chuc-thanh-vien/spec.md và registry API/feature; wireframe đề xuất TrustSign, chưa triển khai/test.

## OPEN / scope notes

- OPEN exact redemption URL/transport at S02b. Required logical mode: account-shell invitee gate independent of workspace route/membership; no member listing or data access before accept, no raw proof in browser persistent state. P2 group/profile management in S37.
- F03-01 → listWorkspaces, createWorkspace, checkWorkspaceContext
- F03-02 → inviteWorkspaceMember, acceptMembershipInvitation, manageMembershipInvitation, listMembershipInvitations
- F03-03 → checkWorkspaceContext, listMemberships, changeMembership
- F03-05 OPEN: chưa có browser operation phù hợp vai trò màn hình; read/navigate hoặc chờ đặc tả.

No claim actual UI rendered or tested, no Stitch call. D04 design tokens [canonical JSON](../../system/design-tokens.json).

## Mode B — nhận lời mời trước khi thuộc workspace (S02b, NOT_RUN)
Tận dụng S10 UI variants; không tăng screen ID. Email→purpose-bound invitation proof→login/signup S01–S04 nếu cần→verified account đúng intended email→minimal org label + invited role→explicit Accept/Decline. Wrong/expired/revoked/token purpose mismatch trả cùng unavailable, không tiết lộ member list. S02b accept chỉ khi server consume proof + create membership thành công trong một transaction; khi đó resolve live context mới vào workspace. UIAC-S10-03 bao gồm signed-in khác email, signup continuation, expired/revoked, wrong-purpose và concurrent consume. Không giả định exact route/HTTP contract trước P02.

## User-provided AdminView reference (visual only, NOT_EXECUTED)
[Exact TSX source and adaptation map](admin-reference.md). Vùng Team Members, row/list/avatar, role/status và Invite form là reference S02b; tách admin mode và pre-membership account-shell. Không dùng source role constants hay tm-1 guard; server validates invite/role/revoke, display persisted state. No billing/reset.
