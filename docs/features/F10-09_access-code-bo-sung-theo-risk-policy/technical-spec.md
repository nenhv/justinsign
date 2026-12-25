# F10-09 — Access-code bổ sung theo risk policy

<!-- BEGIN FEATURE CONTEXT -->
Rank 100 · M10 Signing Portal · P2 · Slice S09 · [LOGICAL](../../system/implementation-status.md#design-readiness)

- Phụ thuộc F01-02, F10-01, F10-03, F11-01, F14-01 · [gate](../../system/vertical-slices.md) P09 · [support](../../system/dependency-graph.md) —
- [BR](../../system/business-rules.md) BR-09, BR-10, BR-41 · [Security](../../system/security-invariants.md) SEC-01, SEC-02, SEC-04, SEC-05, SEC-10, SEC-11 · [quyền](../../system/permissions.md) · [WF-12](../../flows/WF-12_nguoi-nhan-ben-ngoai-m10-m11.md), [WF-09](../../flows/WF-09_ky-mot-nguoi-m09m12.md)
- [Mô hình logic](../../system/domain-model.md#logical-erd) · BE dự kiến apps/api/src/modules/signing/portal/. Chưa mở DDL, HTTP mới hoặc code cho toàn feature.
<!-- END FEATURE CONTEXT -->

## Quyết định nghiệp vụ

- Chủ thể và quyền: Recipient đã xác thực phải qua mã bổ sung nếu sender bật chính sách.
- Lệnh và dữ liệu: M10 · verifyAccessCode(assignment, challenge, code) → kết quả gate giới hạn scope.
- Chuyển trạng thái: Khóa challenge, ghi lỗi hợp lệ vào ngân sách. Cấp lại vô hiệu mã cũ.
- Từ chối: Mã đúng không thay thế consent hay MFA ký. Không gửi cùng link mời.
- Cần chốt: Ngưỡng khóa và kênh riêng được phép chuyển mã.

## Kịch bản nghiệp vụ

- Phase: P2 access code as additional gate; SMS/phone OTP P3 external adapter if approved. Actor: SENDER configure policy, RECIPIENT authenticates.
- Main: configure extra code delivered separately by sender or enrolled supported factor, store hashed code only, challenge expires/rate limited; verified account session and existing identity/cert+fresh TOTP signature flow still mandatory. Alt standard invite/account gate; exc brute force, wrong/expired/reused code, delivery unavailable; deny and allow controlled reissue.
- Perm/security: no plaintext code logs or same invite email secret pairing; no step-up downgrade; email/SMS/access code prove possession not legal identity. KBA/OFAC/age verification OUT.
- Dependencies: F01-02, F10-01, F10-03, F11-01, F14-01. Screen: S16, S22, S24. Workflow: WF-12, WF-09.


- Source: DS-AUTH, DS-E.

## Stable acceptance criteria
| AC ID | Kết quả cần quan sát | Phạm vi |
|---|---|---|
| AC-F10-09-01 | correct invite but wrong code cannot access; code success alone cannot sign; after revoke old code/session fails; threshold rate limit. | P2 proposed |

## Backend logical implementation (activation-gated)

- **Lệnh:** sender sets additional gate only within risk policy on draft, explicit separate delivery of secret (not invite email pairing); snapshot pin. Recipient live account and exact current assignment must verify bound code challenge; server rate-limits eligible failed attempts under owner lock, reissue/expiry/revocation invalidates old proof; SMS external adapter only approved P3.
- **Durable/guard:** minimal scope-specific challenge/proof representation reusing security patterns where semantics fit, separate purpose from login/organization invite and step-up; store salted secret-verifier or keyed verifier with protected secret per approved policy, never raw code/logs. Match account+session+assignment+snapshot+generation+policy; atomic attempt count/expiry and consume or issue bounded access state, fail closed on UNKNOWN/rate limits. Additional challenge success only gates access, cert/identity/exact review/fresh MFA still mandatory.
- **Test / AC-F10-09-01:** correct invite/wrong code deny without metadata; rate limit across reissue and restart; previously issued proof fails revoke/resend/expiry; code success alone cannot invoke signing/key; cross-session/purpose wrong proof denies.

## Giao diện

<!-- BEGIN SCREEN CONTEXT -->
| Màn hình | Route | Operation thuộc vùng | Thiết kế |
| --- | --- | --- | --- |
| [Screen S16 · Draft step recipients](../../screens/S16_draft-step-recipients/spec.md) | /w/:workspaceId/envelopes/:envelopeId/edit/recipients | Chưa mở | NOT_DESIGNED |
| [Screen S22 · Invitation/access gate](../../screens/S22_invitation-access-gate/spec.md) | /sign/invite | Chưa mở | NOT_DESIGNED |
| [Screen S24 · Confirm intent & authorization](../../screens/S24_confirm-intent-authorization/spec.md) | /sign/:assignmentId/confirm | Chưa mở | NOT_DESIGNED |
<!-- END SCREEN CONTEXT -->

## Ca kiểm thử

### Kiểm thử theo quyết định · NOT_RUN

TC-F10-09-01 → AC-F10-09-01 · fixture tổng hợp. Thử mã cũ sau reissue với invite hợp lệ. Kiểm truy cập bị chặn, không có grant, log không lộ mã.
