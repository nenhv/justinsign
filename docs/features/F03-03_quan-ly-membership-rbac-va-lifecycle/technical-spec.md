# F03-03 — Quản lý membership, RBAC và lifecycle

<!-- BEGIN FEATURE CONTEXT -->
Rank 6 · M03 Organization & Workspace · P1 · Slice S02 · [DETAILED](../../system/implementation-status.md#design-readiness)

- Phụ thuộc F03-01, F03-02 · [gate](../../system/vertical-slices.md) P02 · [support](../../system/dependency-graph.md) owner_membership_policy
- [BR](../../system/business-rules.md) BR-03, BR-04, BR-26, BR03-07, BR03-08, BR03-09 · [Security](../../system/security-invariants.md) SEC-01, SEC-02, SEC-10, SEC-15 · [quyền](../../system/permissions.md) · [WF-03](../../flows/WF-03_to-chuc-moi-thanh-vien-m03.md), [WF-28](../../flows/WF-28_dashboard-quyen-truy-cap-va-tim-kiem-m03-m04-m05-m17.md)
- [Mô hình logic](../../system/domain-model.md#logical-erd) · BE dự kiến apps/api/src/modules/workspace/membership/. Chưa mở DDL, HTTP mới hoặc code cho toàn feature.
<!-- END FEATURE CONTEXT -->

## Quyết định nghiệp vụ

- Chủ thể và quyền: OWNER và ORG_ADMIN chỉ quản non-owner trong trần đã duyệt. Admin không quản peer, tự thăng quyền hoặc sửa OWNER.
- Lệnh và dữ liệu: M03 · listMembers, changeMemberRole và revokeMember theo workspace, target và revision. M01 xác minh action proof đúng purpose.
- Chuyển trạng thái: Khóa workspace và tập membership theo ID, đọc lại quyền, bảo toàn OWNER ACTIVE. Ghi transition, phiên bản và audit cùng commit. Request sau mất quyền ngay.
- Từ chối: Sai tenant, stale proof, target OWNER hay thiếu MFA giữ nguyên quyền. Không sửa evidence cũ.
- Cần chốt: P02b chốt ma trận role đích, scope step-up và invalidation. Emergency disable OWNER cần quyết định riêng.

## Canonical scope amendment
P1; kéo trước S02b phần tối thiểu list membership, quản role MEMBER/ORG_ADMIN và revoke; backend tenant/membership/last effective OWNER bắt buộc trước access. Không biến thành permission engine hoặc owner-transfer UI.

## Kịch bản nghiệp vụ

**Phạm vi** · Backend RBAC/membership lifecycle/last-admin invariant required P0; full role management and self-service membership P1.

- Giá trị: phân quyền tổ chức thực dụng, loại bỏ truy cập khi nghỉ việc. Actor OWNER hoặc ORG_ADMIN với explicit member-management capability.
- Pre: live account + active membership của OWNER/authorized admin trong workspace, MFA và step-up mới đúng mục đích cho mọi ghi được bảo vệ. Main: tìm/xem member theo tenant; thay role MEMBER↔ORG_ADMIN theo policy; xác nhận khi thu hồi member; server cập nhật membership trạng thái, ghi audit; quyết định quyền tiếp theo phản ánh thay đổi; dữ liệu lịch sử/envelope không bị xóa; báo admin cần xử lý yêu cầu ký đang mở nếu có.
- Alternative: owner chuyển trách nhiệm quản trị cho thành viên đủ điều kiện (SHOULD), trước khi rời phải còn OWNER hiệu lực khác; chuyển quyền OWNER là OPEN ngoài S02b; tạm ngừng membership.
- Exception: user/tenant không tồn tại, actor không có quyền, thao tác xóa OWNER hiệu lực cuối, thao tác nâng trực tiếp thành SYSTEM_ADMIN, concurrency; từ chối và hiện lý do.
- Post: membership ACTIVE/REVOKED (hoặc SUSPENDED tùy D02); audit actor old/new roles; quyền tài liệu theo ACL bị chặn khi membership mất, ngoại lệ invitation recipient tách riêng nếu vẫn còn hiệu lực.
- Rules BR03-07 RBAC tenant-scoped; BR03-08 tổ chức bình thường phải có >=1 OWNER hiệu lực (workspace, user và membership ACTIVE); BR03-09 thu hồi quyền truy cập công việc không làm mất bằng chứng đã ký; workflow recipient vẫn có scope độc lập. Permission org.member.read/manage. Security: authorization backend, fresh step-up, atomic change và concurrency, invalidation cache. Dependencies F03-01, F03-02, F03-04, M14/M19. Screens Members & Invitations, Member detail/Role.

## Stable acceptance criteria
| AC ID | Kết quả cần quan sát | Phạm vi |
|---|---|---|
| AC-F03-03-01 | member thường bị chặn đổi role; admin A không quản B; thu hồi membership làm API A từ chối ngay; không loại bỏ OWNER hiệu lực cuối; evidence cũ nguyên vẹn. | P1 proposed |

## Logical implementation context

### Intent and acceptance linkage
- Capability: List active members and change permitted role or revoke membership.

### Decision logic and guard
Require live tenant membership and explicit role-management permission; re-authentication targeted to protected action if required. Actor cannot alter another tenant, self-elevate or grant system/PKI privilege. PERSONAL OWNER immutable; preserve last active OWNER under concurrent modification.

### Request, state and data flow
1. Resolve actor, authoritative resource version/state, permission and scope from server; validate inputs and relevant current policy (not UI authority).
2. Serialize membership mutation by relevant workspace/owner invariant and recheck actor authority inside transaction. Record actor/object/old-new role/action; next resource query must read live membership/version, not stale client cache. Existing evidence retained; assignment-scoped recipient access is separate.
3. Member table only current organization, approved role choices; stale conflict refresh, deny unauthorized; no auto-deletion of docs or signatures. Define exact owner-transfer policy only if feature later approved.
4. Failure path must not publish a transition or expose forbidden resource facts; show bounded safe result. Evaluate stale inputs explicitly. Verify exact state/effect inside relevant owner boundary.

### Failure/edge verification and user story
Ordinary member denied, admin A cannot mutate B, racing last-owner downgrade/revoke never leaves no OWNER; removed member next API call denied; historical artifact unchanged (deferred S06/S07 check, not P02).


## Hợp đồng logic cần kiểm ở P02

List theo org đang có quyền, trả role và revision cần cho mutation. Kiểm trần role trước và sau lock cùng proof M01 gắn action, actor, org, target và revision. OWNER chỉ quản lý non-owner theo policy. ORG_ADMIN không được ghi lên OWNER hay peer admin. Chặn self-elevation và chuyển chủ trong increment. Stale revision yêu cầu tải lại, proof đã dùng không đổi role lần hai. Khi revoke, guard của mọi request tiếp theo kiểm membership live, kể cả người còn phiên ở org khác. Bổ sung regression ACL tài liệu khi đến P03.

## Slice S02 activation and implementation sequence (proposed, NOT_RUN)
**Gate:** P02; **AC:** AC-F03-03-01. No implementation until prerequisite minimum capabilities and mandatory PoC evidence.

| Task | Target / observable result | Verification |
|---|---|---|
| F03-03-A | Inspect actual source, current scope/permissions, compare dependencies; record P02 proof and selected logical design. | Reconciled plan/paths, no future physical contracts. |
| F03-03-B | List active members and change permitted role or revoke membership. Freeze only needed current-slice contracts and add owner guard/command. | Real positive and denial/validation test per technical spec. |
| F03-03-C | Implement transaction/state transitions and relevant integrations; validate fault/retry/revocation behavior without speculative infrastructure. | Ordinary member denied, admin A cannot mutate B, racing last-owner downgrade/revoke never leaves no OWNER; removed member next API call denied; historical artifact unchanged (deferred S06/S07 check, not P02). |
| F03-03-D | Wire only applicable approved UI/real API or worker boundary; demonstrate expected state/errors and update docs from actual code. | AC-F03-03-01 S02b subset; actual integration/browser proof, later signed evidence regression pending. |

## OWNER invariant và AC-F03-03-01 theo slice
- S02b role management chỉ phép thao tác MEMBER/ORG_ADMIN trong quyền được cấp; OWNER là membership controlling khác ORG_ADMIN, không cấp qua invite thường. Không đổi/xóa PERSONAL OWNER; không triển khai transfer OWNER cho đến khi REV-DEC-08 được giải quyết. Serialize việc chạm owner/role bằng workspace lock và recheck actor capability + target state trong transaction. Account/workspace/membership phải ACTIVE thì OWNER mới hiệu lực. Nếu tài khoản OWNER cuối bị compromise cần global admin disable, ưu tiên revoke an toàn; không tự elevate ORG_ADMIN; chặn mutation quản trị ownership và chuyển sang recovery policy riêng (OPEN trước F19-01/ownership implementation).
- S02b/P02: member thường bị chặn manage, admin A không mutate B, revoke membership khiến context API/deep link mới deny; OWNER không bị xóa/chuyển ở slice này (race không để organization bình thường mất OWNER hiệu lực), audit scoped old/new.
- S03/P03: rerun access/list/download sau revoke. S04/P04: recipient grant chỉ còn hiệu lực nếu policy riêng cho assignment cho phép, không library membership từ assignment. S06/S07: signed artifact/evidence trước đó không đổi sau revoke, kiểm tra exact digest và verification.
- AC-F03-03-01 remains one stable ID; các phần sau NOT_RUN đến đúng slice. Minimum outcome ở S02b không đồng nghĩa tất cả signed-evidence regression đã PASS.

## Giao diện

<!-- BEGIN SCREEN CONTEXT -->
| Màn hình | Route | Operation thuộc vùng | Thiết kế |
| --- | --- | --- | --- |
| [Screen S10 · Tổ chức & thành viên](../../screens/S10_to-chuc-thanh-vien/spec.md) | /w/:workspaceId/settings/org | Chưa mở | NOT_DESIGNED |
<!-- END SCREEN CONTEXT -->

## Ca kiểm thử

### Upcoming verification · NOT_RUN

P02b · AC-F03-03-01. Requires F03-01 and F03-02. OWNER and ORG_ADMIN fixtures from different organizations must not cross tenants. Deny admin self-elevation, peer management, wrong-purpose step-up and concurrent last-owner removal. Personal OWNER immutable. Revocation affects the next protected call. Ownership recovery stays open under REV-DEC-08. Repeat resource-specific ACL regressions when those resources exist. See [workspace activation](../../system/vertical-slices.md) before freezing any table or endpoint.

### Kiểm chứng với dữ liệu giả lập · NOT_RUN

- TC-F03-03-01 → AC-F03-03-01. Đồng thời demote OWNER và revoke member bằng admin. Qua API và PostgreSQL kiểm OWNER còn ACTIVE, member đã revoke mất quyền ở request kế tiếp, audit không có demotion thành công.
