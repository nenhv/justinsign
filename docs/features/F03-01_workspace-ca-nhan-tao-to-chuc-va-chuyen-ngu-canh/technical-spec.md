# F03-01 — Workspace cá nhân, tạo tổ chức và chuyển ngữ cảnh

<!-- BEGIN FEATURE CONTEXT -->
Rank 4 · M03 Organization & Workspace · P0 · Slice S02 · [DETAILED](../../system/implementation-status.md#design-readiness)

- Phụ thuộc F01-01, F01-02, F01-04 · [gate](../../system/vertical-slices.md) P01a, P01b, P01c, P02 (full later feature) · [support](../../system/dependency-graph.md) personal_workspace_activation, owner_membership_policy
- [BR](../../system/business-rules.md) BR-03, BR-04, BR03-01, BR03-02, BR03-03 · [Security](../../system/security-invariants.md) SEC-01, SEC-02, SEC-10, SEC-15 · [quyền](../../system/permissions.md) · [WF-03](../../flows/WF-03_to-chuc-moi-thanh-vien-m03.md), [WF-28](../../flows/WF-28_dashboard-quyen-truy-cap-va-tim-kiem-m03-m04-m05-m17.md)
- Slice S01 chỉ hỗ trợ F01-01 · [iam.users](../../system/database-schema.md#iamusers), [iam.workspaces](../../system/database-schema.md#iamworkspaces), [iam.memberships](../../system/database-schema.md#iammemberships), [ops.audit_events](../../system/database-schema.md#opsaudit_events) · [HTTP](../../system/api-contract.md#s01-operation-behavior) verifyEmailProof
- [Mô hình logic](../../system/domain-model.md#logical-erd) · BE dự kiến apps/api/src/modules/workspace/context/. Chưa mở DDL, HTTP mới hoặc code cho toàn feature.
<!-- END FEATURE CONTEXT -->

## Quyết định nghiệp vụ

- Chủ thể và quyền: Chủ tài khoản verified với phiên sống xem membership của mình. Context chọn không tạo quyền tài liệu.
- Lệnh và dữ liệu: M03 · listWorkspaces, createOrganization(name, requestRef) và resolveContext(workspaceId) trả workspace, membership và quyền hiệu lực. M03 sở hữu createPersonalOwner được M01 gọi khi verify.
- Chuyển trạng thái: Tạo tổ chức và đúng một OWNER ban đầu cùng audit. Khi chuyển context chỉ đọc membership live, hủy kết quả A đến muộn khi đã sang B.
- Từ chối: Không có membership thì deny trước cả count. Lỗi insert OWNER rollback cả organization. Không tạo PERSONAL từ thao tác list.
- Cần chốt: P02a xác nhận guard MFA, khóa và dedup tạo tổ chức, nguồn audit theo tenant. Chuyển chủ và recovery ngoài phạm vi.

## Hỗ trợ riêng trong Slice S01

- Specification: PARTIAL_S01_SUPPORT; full S02 PLANNED; full verification NOT_RUN. [S01 subset](../../journals/2026-12-25-s01-registration.md).
- Outcome: S01 verified account gains exactly one PERSONAL + OWNER atomically; organization and switching later.
- Dependencies: F01-01 owns transaction and P01a/P01b; full F03-01 later requires S02/P02.
- Source S01 dưới `apps/api/src/modules/` · `workspace/membership/membership.service.ts` được `verifyEmailProof` gọi trong cùng transaction. [Mapping](../../system/engineering.md#mapping-refactor).
- UI/design reference: S01 activation only, S06/S10 deferred..
- [Test](../../system/engineering.md#kiểm-thử) trong `apps/api/test/` · `p01b.test.mjs` cho PERSONAL/OWNER và rollback.
- DoD: S01 support proves exactly one owner or rollback; full AC-F03-01-01 and org/switch/deep-link/ACL future NOT_RUN; do not mark feature completed.

See [execution entry point](../../../AGENTS.md); no claim of runtime readiness until gates and evidence are recorded.

## Canonical scope amendment
P0; S01 chỉ hỗ trợ bootstrap PERSONAL+OWNER, S02a tạo/list/switch tổ chức thật; S02b kéo trước phần tối thiểu F03-02/F03-03 dù product phase là P1. Giữ OWNER độc lập ORG_ADMIN; fixture chỉ dùng PoC.

## Kịch bản nghiệp vụ

**Phạm vi** · P0 personal workspace + org fixture, backend membership/tenant/ACL and last-admin; F03-03 admin membership/role UX P1.

- Giá trị: hỗ trợ cá nhân và tổ chức trên một nền tảng với cách ly tenant. Actor MEMBER/SENDER. Pre: user ACTIVE.
- Main: khởi tạo đúng một PERSONAL workspace khi kích hoạt account; truy cập workspace selector; tạo workspace ORGANIZATION với tên; server tạo workspace và membership OWNER của người tạo atomically (ORG_ADMIN không thay vai trò OWNER); chuyển sang workspace được cấp, cập nhật URL/query/cache ngữ cảnh, dashboard và document list; server tái kiểm tra membership khi request.
- Alternative: tiếp tục dùng cá nhân; truy cập deep link nếu có quyền đúng tenant; nếu đổi workspace khi có unsaved draft, hỏi xác nhận/lưu.
- Exception: tên/input lỗi, transaction thất bại, membership bị thu hồi giữa phiên; quay về workspace cá nhân hoặc trang từ chối, xóa cache cũ; không tự chuyển tài liệu.
- Post: workspace/membership nhất quán; tenant context hợp lệ. Rules BR03-01 đúng một personal workspace/user; BR03-02 tenant_id xác định server-side, không tin selector; BR03-03 không chia sẻ/tái sử dụng document index xuyên tenant; ORG_ADMIN gắn tenant.
- Permission workspace.personal.access, workspace.create, workspace.switch. Security: tenant-bound query/cache/jobs/index; chặn IDOR; không hiển thị tenant không thuộc. Dependencies F01-01, F03-03, M04/M05/M16. Screens Workspace selector, Create organization, App Shell.

## Stable acceptance criteria
| AC ID | Kết quả cần quan sát | Phạm vi |
|---|---|---|
| AC-F03-01-01 | replay verified activation/read personal luôn đúng một workspace; tạo tổ chức cho đúng OWNER, lỗi không để workspace vô chủ; đổi A→B không xem được document/count/index A qua UI/API; revoke membership A làm deep link A bị từ chối. | P0; áp dụng theo slice và các phần regression ghi bên dưới |

Before code: reviewer confirms exact sub-scope/AC phase, dependency closure, D02 proof and D03/D04 specs.

## F03-01 — Slice S01 bounded workspace bootstrap (full S02 not active)
PARTIAL_S01_SUPPORT. See scope above. Read [schema](../../system/database-schema.md), [account-delivery contract](../../system/iam-account-delivery.md), [F01-01 technical spec](../F01-01_dang-ky-va-xac-minh-email-bang-otp/technical-spec.md). Active support only: iam.users, iam.workspaces, iam.memberships, ops.audit_events. No organization or context HTTP route now. Workspace module apps/api/src/modules/workspace/ provides a narrow operation accepting caller transaction and locked pending subject, not another network service.

During F01-01's successful OTP proof transaction, after checking cookie+OTP and writing password verifier/final user state, insert exactly one PERSONAL workspace with owner same user and role OWNER/ACTIVE membership. Resolve unique constraints with caller's lock/state, no orphan owner; fail rollback all including proof consumption, credential and audit. Scope guard server-side; no caller-supplied tenant ID required for signup. No personal workspace before verified proof, or from a login/email worker; no organization membership granted merely by external recipient account. UI workspace routes remain future; verified signup ends at login, later auth accesses account-only S09.
Full F03-01 clarify when S02 activates: creation/list/switch and organization OWNER (not ORG_ADMIN substitute), no last-owner removal, P02 live membership ACL checks; don't freeze future physical/API. Entire AC-F03-01-01 remains NOT_RUN.

**Boundary:** The above S01 enabling subset remains current; the following full-feature behavior applies only on S02 activation.

## Later-slice logical implementation context

### Intent and acceptance linkage
- Capability: Open current accessible workspace list; create organization; switch active context.

### Decision logic and guard
Resolve current live user from session. Personal workspace is already provisioned atomically during F01-01; do not create another on every page load. Organization name and authenticated account required; only ACTIVE memberships populate chooser; selector ID is a locator, not authority.

### Request, state and data flow
1. Resolve actor, authoritative resource version/state, permission and scope from server; validate inputs and relevant current policy (not UI authority).
2. Create organization and OWNER membership in one transaction using current owner uniqueness constraints; failed member insert rolls back org. Switch selects an authorized context but never copies grants or documents. UI clears former workspace cache/request results; every server read rechecks member and tenant scope.
3. Render personal/organization cards with actual memberships. Unauthorized deep link returns generic denial, revoked context -> clear stale view and offer personal workspace. No implicit login, external recipient membership or admin ownership substitution.
4. Failure path must not publish a transition or expose forbidden resource facts; show bounded safe result. Evaluate stale inputs explicitly. Verify exact state/effect inside relevant owner boundary.

### Failure/edge verification and user story
Create org and inspect exactly one owner; simulate failed owner insert (no orphan); switch two tenants while first context response is delayed, no old context shown; S02b revoke membership and retry deep link. S03 document/count and S08 index leakage regression deferred.

## F03-01 — Slice S01 supporting tasks
- T-F03-01-S01-01: After P01a inspect/reuse bounded personal bootstrap code with correct schema/unique membership. Call only within F01-01 activation transaction using transaction client. Verify zero before proof, exactly one on success.
- T-F03-01-S01-02: Fault and concurrent activation cases in F01-01 integration; verify entire rollback, no orphan or duplicate owner. Report support evidence, full feature remains planned.
- S02 activation only after S01 completion and P02; read [slices](../../system/vertical-slices.md) and future requirements for organization/membership/ACL. No physical freeze today.

## Hợp đồng logic cần kiểm ở P02

Đầu vào tạo tổ chức gồm phiên self, tên hợp lệ và requestRef. Trả context mới và membership OWNER sau commit. Trùng request cùng nội dung phải đối soát kết quả cũ, đổi payload thì báo xung đột. List chỉ trả membership live. Khi mở context cũ đã bị revoke, xóa cache liên quan và yêu cầu chọn lại, không lộ tên hay count. Dùng lại cấu trúc workspace và membership đã có. Kiểm nhu cầu bổ sung thông tin dedup và scope audit trong P02a, không mặc định thêm bảng.

## Slice S02 activation and implementation sequence (proposed, NOT_RUN)
**Gate:** P02; **AC:** AC-F03-01-01. No implementation until prerequisite minimum capabilities and mandatory PoC evidence.

| Task | Target / observable result | Verification |
|---|---|---|
| F03-01-A | Inspect actual source, current scope/permissions, compare dependencies; record P02 proof and selected logical design. | Reconciled plan/paths, no future physical contracts. |
| F03-01-B | Open current accessible workspace list; create organization; switch active context. Freeze only needed current-slice contracts and add owner guard/command. | Real positive and denial/validation test per technical spec. |
| F03-01-C | Implement transaction/state transitions and relevant integrations; validate fault/retry/revocation behavior without speculative infrastructure. | Create org and inspect exactly one owner; simulate failed owner insert (no orphan); switch two tenants while first context response is delayed, no old context shown; S02b revoke membership and retry deep link. S03 document/count and S08 index leakage regression deferred. |
| F03-01-D | Wire only applicable approved UI/real API or worker boundary; demonstrate expected state/errors and update docs from actual code. | AC-F03-01-01 S02 minimum; actual integration/browser proof; S03/S08 portions deferred, no mock completion. |

## Kiểm thử theo increment — AC-F03-01-01 giữ nguyên
| Slice | Phần bắt buộc và bằng chứng |
|---|---|
| S01/P01b | PERSONAL tạo đúng một lần ở verified-activation, rollback toàn bộ khi lỗi. Không tạo route "create personal". |
| S02a/P02 | Create/list/switch thật; organization + đúng OWNER cùng transaction; hai workspace synthetic, membership scope và response cũ không flash; S02b revoke rồi deep link bị từ chối. |
| S03/P03 | Rerun switching/revocation với document list/count/preview API thật, không lộ dữ liệu tenant cũ. |
| S08/P08 | Rerun với index/chat/citation của hai tenant; deny stale ACL và presentation. |
Tất cả NOT_RUN. S02a/b có thể chứng minh minimum outcome cho hard dependency trước S03 nhưng không báo PASS cho phần regression tương lai. Mỗi lần nhận phần sau phải lưu evidence cùng AC-ID.

## Giao diện

<!-- BEGIN SCREEN CONTEXT -->
| Màn hình | Route | Operation thuộc vùng | Thiết kế |
| --- | --- | --- | --- |
| [Screen S06 · Workspace overview](../../screens/S06_workspace-overview/spec.md) | /w/:workspaceId | Chưa mở | NOT_DESIGNED |
| [Screen S10 · Tổ chức & thành viên](../../screens/S10_to-chuc-thanh-vien/spec.md) | /w/:workspaceId/settings/org | Chưa mở | NOT_DESIGNED |
<!-- END SCREEN CONTEXT -->

## Ca kiểm thử

Feature đầy đủ chưa chạy. Xét riêng phần hỗ trợ Slice S01. [AC](#stable-acceptance-criteria), [kịch bản](#kịch-bản-nghiệp-vụ) and [security invariants](../../system/security-invariants.md).

### F03-01 — Slice S01 support · [phạm vi đã chạy](../../journals/2026-12-25-s01-registration.md#f01-01-be)
| Test | Expected | AC/gate |
|---|---|---|
| TC-F03-01-S01-01 | F01-01 pending account no workspace; successful exact proof creates one PERSONAL+ACTIVE OWNER; replay/concurrent verify never duplicates. | AC-F03-01-01 subset; G-IAM-02/P01b |
| TC-F03-01-S01-02 | Inject failure at membership write: workspace/credential/activation/consume all roll back; no orphan or extra grant. | AC-F03-01-01 subset, P01a/b; TC-F01-01-06 |
| S02 future | Real organization create + OWNER, switch and tenant ACL/revocation, P02. | AC-F03-01-01 full NOT_RUN |
Use actual F01-01 tests, avoid a redundant service or standalone test harness.

### Upcoming verification · NOT_RUN

P02a · AC-F03-01-01. Verify A and B independently. A creates an organization, becomes its only initial active OWNER and can switch back to PERSONAL. Force audit failure before commit, no orphan workspace. B cannot discover or switch into A by locator. Discard late responses after switching scope. Retest with live revocation in P02b and actual document reads at P03. See [workspace activation](../../system/vertical-slices.md) before freezing any table or endpoint.

### Kiểm chứng với dữ liệu giả lập · NOT_RUN

- TC-F03-01-01 → AC-F03-01-01. Hai account đã verified. Gây lỗi ghi OWNER của A khi tạo org, kiểm DB không có workspace mồ côi. Tạo lại hợp lệ, gọi deep link của A bằng phiên B và kiểm deny cả count.
