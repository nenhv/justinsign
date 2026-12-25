# F01-03 — Khôi phục mật khẩu / quản lý credential

<!-- BEGIN FEATURE CONTEXT -->
Rank 44 · M01 Authentication · P1 · Slice S09 · [LOGICAL](../../system/implementation-status.md#design-readiness)

- Phụ thuộc F01-01, F01-02, F01-04 · [gate](../../system/vertical-slices.md) P09 · [support](../../system/dependency-graph.md) —
- [BR](../../system/business-rules.md) BR-01, BR-02, BR01-06, BR01-07 · [Security](../../system/security-invariants.md) SEC-01, SEC-02, SEC-10, SEC-13, SEC-11 · [quyền](../../system/permissions.md) · [WF-02](../../flows/WF-02_dang-nhap-mfa-m01-m02.md), [WF-23](../../flows/WF-23_tai-khoan-phien-m01-m02.md)
- [Mô hình logic](../../system/domain-model.md#logical-erd) · BE dự kiến apps/api/src/modules/iam/. Chưa mở DDL, HTTP mới hoặc code cho toàn feature.
<!-- END FEATURE CONTEXT -->

## Quyết định nghiệp vụ

- Chủ thể và quyền: Chủ account ACTIVE có email verified. Public recovery không được xác nhận có account. Đổi mật khẩu trong phiên cần reauth.
- Lệnh và dữ liệu: M01 · requestReset(email) trả ACK chung, completeReset(proof, mật khẩu mới) xử lý ResetChallenge riêng và PasswordCredential, qua delivery M18.
- Chuyển trạng thái: Thay proof cũ, chỉ một consume. Cùng commit cập nhật verifier, tăng epoch, revoke phiên và audit. Đăng nhập lại vẫn yêu cầu MFA hiện hành.
- Từ chối: Sai purpose, browser, timeout hay proof dùng rồi không đổi verifier. Không khôi phục factor hoặc key bằng email.
- Cần chốt: Chốt TTL, ngân sách thử và liên kết browser cho reset. Khôi phục factor độc lập, không coi AC04 F01-02 đã có.

## Kịch bản nghiệp vụ

**Phạm vi** · Recovery UI SHOULD; if reset/disable occurs, mandatory secure invalidation/no bypass.

- Giá trị: tránh khóa tài khoản do mất mật khẩu mà không bỏ qua MFA. Actor GUEST yêu cầu khôi phục, MEMBER đổi mật khẩu sau login. Pre: tài khoản đăng ký; đổi cần fresh auth. Màn hình Forgot password, Reset password, Security.
- Main: nhập email; phản hồi chung; gửi liên kết/mã khôi phục one-time cho account đủ điều kiện; nhận token, đặt mật khẩu mới theo chính sách; điều kiện ghi thay mật khẩu atomically cùng consume token; thu hồi phiên hiện có, thông báo đổi mật khẩu; login lại, MFA vẫn bắt buộc.
- Alternative: đổi mật khẩu khi đang login, xác thực password hiện tại và MFA/fresh auth; resend sau cooldown.
- Exception: token sai/hết hạn/replay, mail lỗi; mật khẩu yếu; tài khoản disabled, không tạo đường vòng.
- Post: credential mới; phiên cũ revoked; chứng thư không tự cấp/thu hồi chỉ vì đổi mật khẩu.
- Rules: BR01-06 reset token riêng mục đích, một lần, ngắn hạn; BR01-07 khôi phục password không phục hồi key/MFA. Permission auth.password.recover, account.password.change. Security: không tiết lộ user tồn tại, CSRF, không log token, password hash; thông báo giao dịch ngoài UI. Dependencies F01-01, F01-02, F01-04, M18, audit.

## Stable acceptance criteria
| AC ID | Kết quả cần quan sát | Phạm vi |
|---|---|---|
| AC-F01-03-01 | link hợp lệ dùng đúng một lần; link hết hạn không đổi; mật khẩu cũ thất bại và session cũ bị vô hiệu sau reset; MFA vẫn yêu cầu. | P1 proposed |

## Backend logical implementation (activation-gated)

1. **Request recovery.** GUEST submits canonical email, strict Origin and rate/abuse controls. Use existing IAM account challenge lifecycle with a distinct PASSWORD_RESET purpose, single active proof, expiry and one-use; account must be ACTIVE and verified. Generic acknowledgment and same-shaped browser binding for unknown/ineligible accounts, never activate or create an account. Rotate older pending reset proof and cancel its queued delivery. Issue and queue purpose-specific email atomically; worker rechecks account epoch/current proof before sending. Explicit attempt quotas/expiry/generation; no raw credential or proof in logs/events.
2. **Complete reset or change.** Reset token and current browser proof bind exact account/purpose/epoch; missing/wrong binding cannot consume legitimate proof; wrong bound attempt increments durably. Authenticated change requires live session, current password and fresh MFA per policy; recheck after locks and hashing. Validate chosen password against credential policy. Lock user then credential/challenge/session; atomically consume reset proof where applicable, replace Argon2id verifier, increment authVersion, revoke old sessions and outstanding preauth/recovery proofs, append audit and optional security notification intent. Do not hold transaction over SMTP or secret retrieval. Reset returns no authenticated session; login path enforces existing MFA; certificates and factor seeds unaffected.
3. **Data/edge.** Reuse users, credentials, sessions, typed challenges, audit/outbox/intent; design only additional challenge purpose and required constraint adjustment at activation. Coarse rate limits and exact proof failures separated; concurrent reset/change serialized user-first, stale epoch/conflicting transition denied, dependency/rollback means no credential replacement. No account-enumeration response; no bypass for disabled user.
4. **AC-F01-03-01 fixture (NOT_RUN).** Verified account has MFA and 2 sessions; concurrent same reset proof one change; old password and sessions fail, new password demands TOTP. Unknown/disabled account response indistinguishable; stale resend/cookie/expired/consumed proof, failed audit insert roll back; existing cert hash unchanged.
Scope reference (capability, not TrustSign protocol): [DocuSign password reset](https://support.docusign.com/s/document-item?bundleId=jux1643235969954&language=en_US&topicId=umx1578456454023.html).

## Giao diện

<!-- BEGIN SCREEN CONTEXT -->
| Màn hình | Route | Operation thuộc vùng | Thiết kế |
| --- | --- | --- | --- |
| [Screen S05 · Khôi phục mật khẩu](../../screens/S05_khoi-phuc-mat-khau/spec.md) | /recover | Chưa mở | NOT_DESIGNED |
| [Screen S09 · Tài khoản & bảo mật](../../screens/S09_tai-khoan-bao-mat/spec.md) | /settings/security | Chưa mở | NOT_DESIGNED |
<!-- END SCREEN CONTEXT -->

## Ca kiểm thử

### Kiểm chứng với dữ liệu giả lập · NOT_RUN

- TC-F01-03-01 → AC-F01-03-01. Hai request cùng proof reset hợp lệ với hai verifier khác nhau. Qua API và DB xác nhận chỉ một phiên bản mới, mọi phiên cũ bị chặn, login còn MFA.
