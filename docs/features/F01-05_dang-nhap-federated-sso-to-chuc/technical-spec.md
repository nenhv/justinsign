# F01-05 — Đăng nhập federated/SSO tổ chức

<!-- BEGIN FEATURE CONTEXT -->
Rank 138 · M01 Authentication · P3 · Slice S09 · [LOGICAL](../../system/implementation-status.md#design-readiness)

- Phụ thuộc F01-01, F01-02, F01-04, F03-03, F14-01 · [gate](../../system/vertical-slices.md) P09 · [support](../../system/dependency-graph.md) —
- [BR](../../system/business-rules.md) BR-01, BR-02, BR-41 · [Security](../../system/security-invariants.md) SEC-01, SEC-02, SEC-10, SEC-13 · [quyền](../../system/permissions.md) · [WF-02](../../flows/WF-02_dang-nhap-mfa-m01-m02.md), [WF-34](../../flows/WF-34_manage-delegate-permission.md)
- [Mô hình logic](../../system/domain-model.md#logical-erd) · BE dự kiến apps/api/src/modules/iam/. Chưa mở DDL, HTTP mới hoặc code cho toàn feature.
<!-- END FEATURE CONTEXT -->

## Quyết định nghiệp vụ

- Chủ thể và quyền: Quản trị có quyền cấu hình federation của tổ chức. Người đăng nhập phải khớp liên kết issuer và subject đã xác minh.
- Lệnh và dữ liệu: M01 · beginFederatedLogin(org) và finishFederatedLogin(callback) đọc FederationConfig và AccountBinding, sau đó dùng policy session hiện tại.
- Chuyển trạng thái: Ràng buộc state và nonce vào browser, kiểm audience và cấu hình hiện hành rồi dùng giao dịch một lần trước khi tiếp tục MFA.
- Từ chối: Không tự link bằng email, cấp membership hay bỏ qua MFA khi IdP lỗi.
- Cần chốt: Ghim loại provider, metadata, rotation và quy trình link/unlink có proof. JIT chưa kích hoạt.

## Kịch bản nghiệp vụ

- Phase: P3 (adapter identity federation thử nghiệm, không phụ thuộc dịch vụ IdP ở P0/P1). Actors: ORG_ADMIN cấu hình domain/IdP được kiểm tra; MEMBER đăng nhập.
- Value/main: redirect theo cấu hình tenant đã duyệt, validate issuer/audience/state/nonce và identity subject, liên kết account đã verified hoặc JIT theo quy tắc membership; login vào user scope. Alt: password/TOTP nội bộ khi policy cho phép. Exc: IdP mất kết nối, domain chưa verify, assertion sai tenant hoặc account link conflict → deny, không tạo user trùng.
- Perm/security: identity.federation.manage, user.auth; không tin email claim đơn độc khi link; bắt buộc reauth/MFA ký theo F10-03 bất kể SSO.
- Dependencies: F01-01, F01-02, F01-04, F03-03, F14-01. Screen: S03, S09, S37. Workflow: WF-02, WF-34.


- Source: DS-E (signer auth/federated and SSO), DS-PERM.

## Stable acceptance criteria
| AC ID | Kết quả cần quan sát | Phạm vi |
|---|---|---|
| AC-F01-05-01 | issuer đúng nhưng audience sai bị từ chối; mapping tenant A không tạo membership B; SSO thành công không tự cấp chứng thư/intent ký; provider down không bật bypass. | P3 proposed |

## Backend logical implementation (activation-gated)

1. **Configure/bind.** Authorized org manager with fresh purpose-bound MFA proposes one federation issuer/client/audience for a verified org, redirect allowlist and secret references; activate only after actual provider/test metadata check. Account binding by issuer+subject, not email claim alone; existing active account links only through its own authenticated proof. JIT membership remains OFF until explicit policy and duplicate/tenant-bound proof; do not auto-transfer identity/workspace.
2. **Login.** Begin only from selected active configured org, issue short-lived cryptographic state, nonce and PKCE bound to browser; callback validates issuer (pinned metadata), audience, time, signature, nonce+state and single-use exchange before opening account lookup. Do external exchange outside DB lock; consume callback under user/config binding and recheck active local user+org membership, prevent concurrent duplicate session or account. Resolve current MFA policy before issuing session; provider claims not equivalent to signing consent or certificate enrollment.
3. **Data/edge.** Existing account/session and audit own local state. One scoped provider configuration, external subject binding and bounded one-use exchange state sufficient logically; no cross-tenant user mirror or provider-specific service before proof. Failure, expired grant, mismatched redirect/audience or identity conflict denies safely. Native password/TOTP route available only when org policy permits, never automatic downgrade on outage.
4. **AC-F01-05-01 fixture (NOT_RUN).** Mock IdP signed token with right issuer but wrong audience, replay/cross-browser state, changed org config, duplicate subject and tenant A vs B mapping fail closed. Provider timeout no fallback bypass; valid SSO returns normal scoped session only and requires distinct signing authorization. Actual provider activation separate gate.

## Giao diện

<!-- BEGIN SCREEN CONTEXT -->
| Màn hình | Route | Operation thuộc vùng | Thiết kế |
| --- | --- | --- | --- |
| [Screen S03 · Đăng nhập](../../screens/S03_dang-nhap/spec.md) | /login | Chưa mở | NOT_DESIGNED |
| [Screen S09 · Tài khoản & bảo mật](../../screens/S09_tai-khoan-bao-mat/spec.md) | /settings/security | Chưa mở | NOT_DESIGNED |
| [Screen S37 · Workspace policies & delegation](../../screens/S37_workspace-policies-delegation/spec.md) | /w/:workspaceId/settings/access | Chưa mở | NOT_DESIGNED |
<!-- END SCREEN CONTEXT -->

## Ca kiểm thử

### Kiểm chứng với dữ liệu giả lập · NOT_RUN

- TC-F01-05-01 → AC-F01-05-01. Dùng IdP synthetic trả đúng issuer nhưng sai audience rồi replay callback. Quan sát API deny, không có Session, AccountBinding hay Membership mới.
