# F10-07 — Tự ký hồ sơ và trải nghiệm host ký trực tiếp

<!-- BEGIN FEATURE CONTEXT -->
Rank 65 · M10 Signing Portal · P1 · Slice S09 · [LOGICAL](../../system/implementation-status.md#design-readiness)

- Phụ thuộc F06-01, F06-02, F10-01, F10-03, F11-02, F12-02 · [gate](../../system/vertical-slices.md) P09 · [support](../../system/dependency-graph.md) —
- [BR](../../system/business-rules.md) BR-09, BR-10, BR-41 · [Security](../../system/security-invariants.md) SEC-01, SEC-02, SEC-04, SEC-05, SEC-10, SEC-11 · [quyền](../../system/permissions.md) · [WF-12](../../flows/WF-12_nguoi-nhan-ben-ngoai-m10-m11.md), [WF-09](../../flows/WF-09_ky-mot-nguoi-m09m12.md)
- [Mô hình logic](../../system/domain-model.md#logical-erd) · BE dự kiến apps/api/src/modules/signing/portal/. Chưa mở DDL, HTTP mới hoặc code cho toàn feature.
<!-- END FEATURE CONTEXT -->

## Quyết định nghiệp vụ

- Chủ thể và quyền: Người ký dùng tài khoản của mình. Host chỉ hỗ trợ chuyển giao.
- Lệnh và dữ liệu: M10 · startSigningHandoff(assignment) → phiên vào portal phải xác thực riêng.
- Chuyển trạng thái: Self-sign giữ nguyên chuỗi kiểm tra M10–M12. Chuyển thiết bị phải tách phiên host trước nhập bí mật.
- Từ chối: Không cho host dùng chứng thư của mình để hoàn tất slot người khác.
- Cần chốt: Cách cô lập và xóa phiên sau bàn giao trực tiếp P2.

## Kịch bản nghiệp vụ

- Phase: P1 self-sign; P2 in-person host logistics. Actor: account holder signing own key, host SENDER only facilitates.
- Main: self-sign create envelope with self assignment, review and step-up F10-03; optional host hands off scoped invitation to actual signer who signs via their own account/device/auth interaction, host sees status not credentials/key; alt remote signing. Exc signer cannot enroll/auth or shared host session not reauthenticated.
- Perm/security: no bypass order/identity/intent, clear logout/handoff; no host entering signer OTP/MFA or signing with host key; no anonymous electronic scribble claimed personal PAdES.
- Dependencies: F06-01, F06-02, F10-01, F10-03, F11-02, F12-02. Screen: S15, S22–S25. Workflow: WF-12, WF-09.


- Source: DS-RECIPCONCEPT, DS-E (remote/in-person).

## Stable acceptance criteria
| AC ID | Kết quả cần quan sát | Phạm vi |
|---|---|---|
| AC-F10-07-01 | self signer has normal cert/consent, no quick-sign bypass; host account cannot claim recipient or get private key; host sees completion status not secret. | P1 proposed |

## Backend logical implementation (activation-gated)

- **Lệnh:** self sign is regular envelope creation with sender's own recipient assignment, validate account and actual signer eligibility; sender may host later in-person logistics but hands off restricted invite to real signer, who authenticates independently and completes identity/cert/fresh step-up F10-03. Host cannot present own session as recipient or input signer credential.
- **Durable/guard:** no separate self-sign trust path/table; reuse F06/F09/F10/M11/M12 state and signature job. Self envelope sender and recipient coincide but authorities scoped; host visibility status only via sender permitted projection. Session handoff clears previous account state, no generic delegation or private key access; remote fallback unchanged.
- **Test / AC-F10-07-01:** own cert and consent needed even quick self-sign; host account cannot claim other's assignment; host sees status not secret; failed enrollment/auth can't progress; signature evidence identifies signer not host. [Vendor recipients](https://developers.docusign.com/docs/esign-rest-api/esign101/concepts/recipients/).

## Giao diện

<!-- BEGIN SCREEN CONTEXT -->
| Màn hình | Route | Operation thuộc vùng | Thiết kế |
| --- | --- | --- | --- |
| [Screen S15 · New/draft step Files](../../screens/S15_new-draft-step-files/spec.md) | /w/:workspaceId/envelopes/:envelopeId/edit/files | Chưa mở | NOT_DESIGNED |
| [Screen S22 · Invitation/access gate](../../screens/S22_invitation-access-gate/spec.md) | /sign/invite | Chưa mở | NOT_DESIGNED |
| [Screen S25 · Recipient result](../../screens/S25_recipient-result/spec.md) | /sign/:assignmentId/result | Chưa mở | NOT_DESIGNED |
<!-- END SCREEN CONTEXT -->

## Ca kiểm thử

### Kiểm thử theo quyết định · NOT_RUN

TC-F10-07-01 → AC-F10-07-01 · fixture tổng hợp. Host mở invite dành cho B trong phiên host. Kiểm từ chối, invite chưa consume, chưa có grant ký.
