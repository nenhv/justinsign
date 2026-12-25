# F10-01 — Truy cập invite và xác thực recipient

<!-- BEGIN FEATURE CONTEXT -->
Rank 23 · M10 Signing Portal · P0 · Slice S04 · [DETAILED](../../system/implementation-status.md#design-readiness)

- Phụ thuộc F01-02, F01-04, F09-01 · [gate](../../system/vertical-slices.md) P04 · [support](../../system/dependency-graph.md) sequential_route_guard
- [BR](../../system/business-rules.md) BR-09, BR-11, BR-41, BR10-01 · [Security](../../system/security-invariants.md) SEC-01, SEC-02, SEC-04, SEC-05, SEC-10, SEC-11 · [quyền](../../system/permissions.md) · [WF-12](../../flows/WF-12_nguoi-nhan-ben-ngoai-m10-m11.md)
- [Mô hình logic](../../system/domain-model.md#logical-erd) · BE dự kiến apps/api/src/modules/signing/portal/. Chưa mở DDL, HTTP mới hoặc code cho toàn feature.
<!-- END FEATURE CONTEXT -->

## Quyết định nghiệp vụ

- Chủ thể và quyền: Chính tài khoản verified trùng email đích và đúng lượt. GET scanner không được thấy dữ liệu.
- Lệnh và dữ liệu: M10 · redeemInvite(token, session) → quyền portal ràng buộc assignment và phiên.
- Chuyển trạng thái: POST có Origin/CSRF khóa invite và kiểm scope, expiry, epoch trước consume một lần. Không tạo membership.
- Từ chối: Sai account giữ invite chưa dùng. Kết quả đã redeem không cấp cho phiên khác.
- Cần chốt: TTL grant và chính sách xin lại khi mất phiên.

## Kịch bản nghiệp vụ

**Phạm vi** · P0 external signer own account, invitation scope exchanged into session/assignment, email verified; no org membership; read assigned only, no sign before active cert.

M10. Value: external recipient hành động mà không lộ kho. Actor RECIPIENT/APPROVER; pre invite pending. Main: open gate via inert GET, authenticate own verified account then redeem opaque scoped token once via CSRF-protected POST, verify recipient/session/email ownership, nếu muốn sign phải identity/cert enrollment F11-01/02, hiển thị state/quyền. Alt: login đúng account hoặc yêu cầu cấp lại invite rate-limited; approver must also use verified own account + scoped assignment; no signer certificate required for approve/view. Exception token sai/expired/revoked, email mismatch/prior step => block, without consuming token on wrong account. Post session scoped không membership. Rules BR10-01/11-01. Perm recipient.access. Security hash token, không log secret, safe redirect. Dep M01/M06 và assignment M09. F11-01 chỉ cần khi chuyển sang ký. Screen Recipient access/Identity onboarding.

## Stable acceptance criteria
| AC ID | Kết quả cần quan sát | Phạm vi |
|---|---|---|
| AC-F10-01-01 | đổi email/recipient B không dùng invite A; OTP đúng không tự approve identity; external B không đọc kho org. | P0 slice; phase expanded AC review |

## Logical implementation context

### Intent and acceptance linkage
- Capability: Redeem an invitation into exact recipient access.

### Decision logic and guard
Validate one-use opaque token hash, target envelope/snapshot/assignment, role, expiry/turn and exact verified account email. If external user, create/use own account through F01-01, never assign organization membership. Cert/identity separately needed only before signing.

### Request, state and data flow
1. Resolve actor, authoritative resource version/state, permission and scope from server; validate inputs and relevant current policy (not UI authority).
2. GET scanner/preview is inert and reveals no assignment metadata. Match verified account and live assignment/expiry in CSRF-protected authenticated POST; only then consume token and issue scoped session-bound portal authorization. Wrong account does not consume token; scrub raw token from history/referrer/logs; repeated same successful request can return same authorization for same live session only; preserve independent resend/revoke behavior. No email token reused as identity or signing authority; completion reauthorization is a separate readonly result capability (F10-04), never revives this consumed invitation; safe deep link continuation only.
3. Portal shows correct assigned documents/status and identity enrollment requirement for signing; mismatch asks correct login, expired/revoked safe denial. No repository browsing or arbitrary other recipient document.
4. Failure path must not publish a transition or expose forbidden resource facts; show bounded safe result. Evaluate stale inputs explicitly. Verify exact state/effect inside relevant owner boundary.

### Failure/edge verification and user story
Forward A invitation to B/B email cannot redeem; reused or revoked token denied; independent A verified account not org member; no cert from email proof; waiting signer cannot act.


## Slice S04 activation and implementation sequence (proposed, NOT_RUN)
**Gate:** P04; **AC:** AC-F10-01-01. No implementation until prerequisite minimum capabilities and mandatory PoC evidence.

| Task | Target / observable result | Verification |
|---|---|---|
| F10-01-A | Inspect actual source, current scope/permissions, compare dependencies; record P04 proof and selected logical design. | Reconciled plan/paths, no future physical contracts. |
| F10-01-B | Redeem an invitation into exact recipient access. Freeze only needed current-slice contracts and add owner guard/command. | Real positive and denial/validation test per technical spec. |
| F10-01-C | Implement transaction/state transitions and relevant integrations; validate fault/retry/revocation behavior without speculative infrastructure. | Forward A invitation to B/B email cannot redeem; reused or revoked token denied; independent A verified account not org member; no cert from email proof; waiting signer cannot act. |
| F10-01-D | Wire only applicable approved UI/real API or worker boundary; demonstrate expected state/errors and update docs from actual code. | AC-F10-01-01; actual integration and browser/technical evidence, no mock completion. |

## Giao diện

<!-- BEGIN SCREEN CONTEXT -->
| Màn hình | Route | Operation thuộc vùng | Thiết kế |
| --- | --- | --- | --- |
| [Screen S22 · Invitation/access gate](../../screens/S22_invitation-access-gate/spec.md) | /sign/invite | Chưa mở | NOT_DESIGNED |
<!-- END SCREEN CONTEXT -->

## Ca kiểm thử

### Kiểm thử theo quyết định · NOT_RUN

TC-F10-01-01 → AC-F10-01-01 · fixture tổng hợp. C mở link A bằng GET rồi POST dưới phiên C. Kiểm token chưa consume. A redeem thành công, thử đọc kho tổ chức và kiểm DB không có membership mới.
