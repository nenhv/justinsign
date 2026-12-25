# F03-02 — Mời và chấp nhận thành viên

<!-- BEGIN FEATURE CONTEXT -->
Rank 5 · M03 Organization & Workspace · P1 · Slice S02 · [DETAILED](../../system/implementation-status.md#design-readiness)

- Phụ thuộc F01-01, F01-02, F03-01 · [gate](../../system/vertical-slices.md) P02 · [support](../../system/dependency-graph.md) owner_membership_policy
- [BR](../../system/business-rules.md) BR-03, BR-04, BR03-04, BR03-05, BR03-06 · [Security](../../system/security-invariants.md) SEC-01, SEC-02, SEC-10, SEC-15, SEC-11 · [quyền](../../system/permissions.md) · [WF-03](../../flows/WF-03_to-chuc-moi-thanh-vien-m03.md)
- [Mô hình logic](../../system/domain-model.md#logical-erd) · BE dự kiến apps/api/src/modules/workspace/invitations/. Chưa mở DDL, HTTP mới hoặc code cho toàn feature.
<!-- END FEATURE CONTEXT -->

## Quyết định nghiệp vụ

- Chủ thể và quyền: OWNER hoặc ORG_ADMIN đúng trần cấp quyền, MFA và step-up đúng hành động. Redeem chỉ tài khoản verified đúng email đang được mời.
- Lệnh và dữ liệu: M03 · issueInvite(org, email, role), rotateInvite, revokeInvite và acceptInvite(proof). Invitation có generation, expiry và issuer. M18 giao mail theo scope.
- Chuyển trạng thái: Serialize generation, khóa và kiểm lại issuer, target và membership. Consume một lần cùng membership mới và audit. Reissue hủy intent cũ còn an toàn.
- Từ chối: Token ký, tenant khác, issuer mất quyền, role vượt trần, membership revoked/suspended đều không kích hoạt. SMTP bất định giữ fence.
- Cần chốt: P02b chốt TTL, quota, scope step-up và reconcile invitation. Không tự cấp VIEWER mới hay OWNER.

## Canonical scope amendment
P1 (SHOULD), phần tối thiểu invite/redeem/resend/revoke và UI thật được kéo vào S02b sau P02; fixture chỉ dùng kiểm thử, không thay thế S02 exit. Phần quản trị nâng cao theo nhu cầu sau.

## Kịch bản nghiệp vụ

**Phạm vi** · Invite quản thành viên tự phục vụ SHOULD; P0 có fixture membership và kiểm quyền backend.

- Giá trị: cộng tác thành viên có phân quyền rõ, không nhầm recipient bên ngoài với membership. Actor OWNER hoặc ORG_ADMIN có quyền invite bên mời, GUEST/MEMBER người nhận.
- Pre: workspace tổ chức còn hoạt động; người mời có org.member.manage. Main: nhập email người mời và role cho phép; tạo Invite(PENDING, tenant, role, expiry, intended normalized email); gửi liên kết; người nhận xác thực tài khoản và email khớp, xem tên tổ chức + quyền dự kiến; chấp nhận/ từ chối; nếu chấp nhận, hệ thống kiểm tra token, status, expiry, tổ chức, email, role; tạo membership & consume invite atomically; báo kết quả.
- Alternative: người chưa có account đăng ký, xác minh email rồi quay lại; admin resend (token cũ vô hiệu), hủy trước accept; mời lại khi declined/expired.
- Exception: token sửa/hết hạn, role thay đổi ngoài grant, email khác, đã là member, workspace disabled, gửi mail lỗi; không grant quyền và trả trạng thái phù hợp/idempotent.
- Post: ACCEPTED→ACTIVE membership; DECLINED/REVOKED/EXPIRED không có membership. Rule BR03-04 invite token tách recipient token, một lần, ràng buộc email/tenant/role; BR03-05 chỉ accept khi verified email khớp; BR03-06 không cấp role cao hơn quyền inviter, không tạo SYSTEM_ADMIN.
- Permission org.member.invite, invite.respond. Security: token random, hash/expiry/one-time, CSRF, chống forwarded link, restriction theo tenant. Dependencies F01-01, F01-02, F03-01, F03-03, M18. Screen Members & Invitations, Accept invitation.

## Stable acceptance criteria
| AC ID | Kết quả cần quan sát | Phạm vi |
|---|---|---|
| AC-F03-02-01 | accept đúng account tạo một membership; resend/hủy vô hiệu token cũ; logged-in email khác không accept; token recipient không dùng cho membership; 2 accept song song không tạo bản ghi trùng. | P1 proposed |

## Logical implementation context

### Intent and acceptance linkage
- Capability: Create a membership invite; redeem after verified account authentication.

### Decision logic and guard
Require active organization and inviter grant for intended role. Bind hashed high-entropy invitation token to organization, normalized target email, role, expiry and current state. Accept only exact verified email/account with matching invite purpose. Recipient signing invite is never membership token.

### Request, state and data flow
1. Resolve actor, authoritative resource version/state, permission and scope from server; validate inputs and relevant current policy (not UI authority).
2. Lock invitation and target membership; check expiry and role before atomic one-use consume + active membership (or safe read of own previously consumed invitation only if exact same account/invite; never reactivate REVOKED/SUSPENDED membership or revive prior ACL). Resend/revoke invalidates prior proof; delivery independent, no permissions granted on SMTP ACK.
3. Invite preview exposes only intended organization and role after scoped proof; wrong account/expired/revoked yields safe denial with switch/retry guidance, never grants SYSTEM_ADMIN or higher role. S02b là product-delivery tối thiểu của P1, fixture chỉ là PoC. Trước membership, dùng account-shell invite mode (S10) với proof purpose-bound; không yêu cầu context tổ chức hoặc cho phép list thành viên.
4. Failure path must not publish a transition or expose forbidden resource facts; show bounded safe result. Evaluate stale inputs explicitly. Verify exact state/effect inside relevant owner boundary.

### Failure/edge verification and user story
Parallel accept twice yields one membership; wrong account and swapped recipient token denied; resend old token rejected; canceled invite cannot be consumed; mail outage creates no membership.


## Hợp đồng logic cần kiểm ở P02

Issue nhận org, role và email chuẩn hóa cùng step-up đúng action nếu là thao tác quản trị. Chỉ trả trạng thái, expiry và định danh an toàn. Binding proof không được trả từ API quản trị. M18 nhận intent trong transaction, SMTP sau commit. Serialize accept với rotate/revoke theo org, actor, membership và generation. Kiểm lại quyền issuer và email của người nhận sau chờ khóa. Không tự phục hồi membership đã thu hồi. Khi mất ACK chỉ đối soát kết quả đã commit cho đúng subject. Kiểm P02b với Mailpit và lỗi audit.

## Slice S02 activation and implementation sequence (proposed, NOT_RUN)
**Gate:** P02; **AC:** AC-F03-02-01. No implementation until prerequisite minimum capabilities and mandatory PoC evidence.

| Task | Target / observable result | Verification |
|---|---|---|
| F03-02-A | Inspect actual source, current scope/permissions, compare dependencies; record P02 proof and selected logical design. | Reconciled plan/paths, no future physical contracts. |
| F03-02-B | Create a membership invite; redeem after verified account authentication. Freeze only needed current-slice contracts and add owner guard/command. | Real positive and denial/validation test per technical spec. |
| F03-02-C | Implement transaction/state transitions and relevant integrations; validate fault/retry/revocation behavior without speculative infrastructure. | Parallel accept twice yields one membership; wrong account and swapped recipient token denied; resend old token rejected; canceled invite cannot be consumed; mail outage creates no membership. |
| F03-02-D | Wire only applicable approved UI/real API or worker boundary; demonstrate expected state/errors and update docs from actual code. | AC-F03-02-01; actual integration and browser/technical evidence, no mock completion. |

## Slice S02b — hai mode S10 và invitation gate
- Admin mode yêu cầu live org membership/capability. Gửi invite chỉ role dưới hoặc bằng ceiling được phép và không OWNER/SYSTEM_ADMIN/PKI_OPERATOR; resend/hủy invalidate token cũ ngay, SMTP ACK không tạo membership.
- Invitee mode dùng account-shell, không yêu cầu đã là member tổ chức. Đăng ký/xác minh/đăng nhập nếu cần, tiếp tục bằng server-validated purpose-bound invitation proof; không tin arbitrary return URL. Không để token gốc trong localStorage, analytics/log/referrer/history sau exchange. Trước proof đúng account không hiện organization name/role. Sau validation chỉ hiện org label + proposed role; không truy cập member list hoặc workspace data.
- Accept explicit → trong transaction revalidate account/email, current invitation expiry/status, intended organization và role ceiling, consume once + membership atomically; stale resend/revoke đua nhau chỉ một transition thắng. Không cấp membership từ link recipient ký hay tự elevate quyền. Chỉ chuyển sang workspace route sau khi server xác nhận quyền context; nếu canceled/expired, giữ account shell/generic unavailable.
- Exact URL/DTO/token mechanism chưa freeze, thiết kế tại S02b/P02. AC-F03-02-01 bao gồm signup continuation, wrong account/purpose, expired/revoked, resend old token, concurrent accept, real local mail delivery + minimal UI. Không đánh dấu feature done bằng fixture membership.

## Giao diện

<!-- BEGIN SCREEN CONTEXT -->
| Màn hình | Route | Operation thuộc vùng | Thiết kế |
| --- | --- | --- | --- |
| [Screen S10 · Tổ chức & thành viên](../../screens/S10_to-chuc-thanh-vien/spec.md) | /w/:workspaceId/settings/org | Chưa mở | NOT_DESIGNED |
<!-- END SCREEN CONTEXT -->

## Ca kiểm thử

### Upcoming verification · NOT_RUN

P02b · AC-F03-02-01. Requires verified S02a. Owner invites one synthetic verified address. A different account, a forwarded link, expired proof or old generation grants nothing. Race acceptance against replacement, revocation and loss of inviter authority. Under locks recheck authority before commit. At most one membership plus its consumption and audit. Preserve suspended/revoked membership, do not restore old grants. F03-03 policy guard is shared support, no dependency on its full UI. See [workspace activation](../../system/vertical-slices.md) before freezing any table or endpoint.

### Kiểm chứng với dữ liệu giả lập · NOT_RUN

- TC-F03-02-01 → AC-F03-02-01. Mời account A, song song reissue và redeem proof cũ. API và DB phải có một tuyến thắng hợp lệ, không có hai membership. Thu hồi issuer trước redeem mới phải bị chặn.
