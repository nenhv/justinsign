# WF-09 — Ký một người / M09–M12

> D05: business workflow retained. Future physical API/table names, if shown, are historical examples; freeze contracts only at slice activation.

**Feature links:** [F01-02](../features/F01-02_dang-nhap-va-mfa-totp/technical-spec.md), [F02-02](../features/F02-02_thiet-lap-chu-ky-hien-thi/technical-spec.md), [F05-09](../features/F05-09_watermark-ban-nhap-va-xem-kiem-soat/technical-spec.md), [F06-09](../features/F06-09_tai-lieu-bo-sung-per-document-visibility-va-acknowledgement/technical-spec.md), [F07-05](../features/F07-05_thu-vien-truong-esign-va-nhap-lieu-mo-rong/technical-spec.md), [F07-09](../features/F07-09_conditional-calculated-linked-field-rules/technical-spec.md), [F07-10](../features/F07-10_field-document-markup-co-kiem-soat-va-phe-duyet-sua/technical-spec.md), [F10-02](../features/F10-02_doc-va-dien-truong/technical-spec.md), [F10-03](../features/F10-03_xac-nhan-y-chi-ky-va-step-up/technical-spec.md), [F10-05](../features/F10-05_signer-attachments-va-drawing-co-kiem-soat/technical-spec.md), [F10-06](../features/F10-06_trao-doi-comment-tren-ho-so-ky/technical-spec.md), [F10-07](../features/F10-07_tu-ky-ho-so-va-trai-nghiem-host-ky-truc-tiep/technical-spec.md), [F10-08](../features/F10-08_guided-responsive-signing-accessibility-va-offline-draft/technical-spec.md), [F10-09](../features/F10-09_access-code-bo-sung-theo-risk-policy/technical-spec.md), [F10-10](../features/F10-10_dieu-khoan-su-dung-ho-so-ky-va-tai-chap-thuan/technical-spec.md), [F12-01](../features/F12-01_signature-authorization-signing-gateway/technical-spec.md), [F12-02](../features/F12-02_tao-cms-pades-multi-sign-incremental/technical-spec.md), [F12-03](../features/F12-03_verify-output-commit-va-retry-an-toan/technical-spec.md), [F14-01](../features/F14-01_audit-trail-nghiep-vu-va-an-toan/technical-spec.md)

**Business workflow:**

| WF-09 | Ký một người / M09–M12 | RECIPIENT READY, đủ cert/field | Mở snapshot → điền → review & explicit consent → fresh MFA → authorization → signing job → verify & persist → SIGNED | Cert fail, digest mismatch, expired auth, worker error → pending/fail; không báo signed nếu chưa lưu. (BR-07,BR-10–BR-14,BR-28) |

## Execution sequence and verification (logical)

1. Current READY signer, own verified account + live assignment grant (not membership), exact R0 or current committed PDF head, active matching cert. Fill own fields, backend validates. 
2. F12-02 PREPARE immutable candidate with exact placeholder/ByteRange and DER attrs, retain previous bytes, **no Transit call**. Render that exact prepared PDF and cert assurance. 
3. F10-03 explicit unchecked consent + fresh purpose-bound MFA for exact review. Any field/head/cert/session/expiry change invalidates review/proof; return to fresh review.
4. Core consumes one-use authorization durably with job/attempt/fence and records key-call started before dispatch; isolated worker rechecks scope and dispatches only frozen DER attrs under narrow key/version policy. Provider policy cannot prove exact per-document input; gateway validates frozen DER. Embed CMS only in prepared Contents. Unknown remote result reconcile/quarantine, never blind retry.
5. Core obtains authenticated independent validator result bound to candidate+frozen expected context; verifies expected signer, exact prepared bytes outside Contents, allowed diff, required current trust axes, durable candidate bytes/digest. CAS expected head/state/epoch/fence publishes revision/signature/evidence/recipient SIGNED; expiry/revoke/cancel before commit quarantines candidate. No UI success during pending or unknown. 
6. Advance next required step or finalize by WF-16; notification separate. P06 verifies real two-key crypto, negative stale/replay/wrong-key and fault/race tests; NOT_RUN. [Trust protocol](../system/pki-and-signing.md).

For transition/state guard, trust boundary and durable consistency see [state design](../system/states.md), [architecture](../system/architecture-detail.md), [canonical business rules](../system/business-rules.md). Do not assume physical API or enum yet.

## D04 related UI (proposed)
- [S03 Đăng nhập](../screens/S03_dang-nhap/spec.md) — /login
- [S04 MFA challenge](../screens/S04_mfa-challenge/spec.md) — /login/challenge
- [S08 Hồ sơ & preferences](../screens/S08_ho-so-preferences/spec.md) — /settings/profile
- [S09 Tài khoản & bảo mật](../screens/S09_tai-khoan-bao-mat/spec.md) — /settings/security
- [S12 Chi tiết Document](../screens/S12_chi-tiet-document/spec.md) — /w/:workspaceId/documents/:documentId
- [S15 New/draft step Files](../screens/S15_new-draft-step-files/spec.md) — /w/:workspaceId/envelopes/:envelopeId/edit/files
- [S16 Draft step recipients](../screens/S16_draft-step-recipients/spec.md) — /w/:workspaceId/envelopes/:envelopeId/edit/recipients
- [S17 Field editor](../screens/S17_field-editor/spec.md) — /w/:workspaceId/envelopes/:envelopeId/edit/fields
- [S18 Review & send](../screens/S18_review-send/spec.md) — /w/:workspaceId/envelopes/:envelopeId/review
- [S19 Envelope detail](../screens/S19_envelope-detail/spec.md) — /w/:workspaceId/envelopes/:envelopeId
- [S21 Template editor](../screens/S21_template-editor/spec.md) — /w/:workspaceId/templates/:templateId/versions/:templateVersionId/edit
- [S22 Invitation/access gate](../screens/S22_invitation-access-gate/spec.md) — /sign/invite
- [S23 Signing/approval portal](../screens/S23_signing-approval-portal/spec.md) — /sign/:assignmentId/review
- [S24 Confirm intent & authorization](../screens/S24_confirm-intent-authorization/spec.md) — /sign/:assignmentId/confirm
- [S25 Recipient result](../screens/S25_recipient-result/spec.md) — /sign/:assignmentId/result
- [S29 Evidence & audit](../screens/S29_evidence-audit/spec.md) — /w/:workspaceId/envelopes/:envelopeId/evidence
- [S32 Notifications](../screens/S32_notifications/spec.md) — /w/:workspaceId/notifications
- [S39 Correct](../screens/S39_correct/spec.md) — /w/:workspaceId/envelopes/:envelopeId/correct
- [S42 Field rules](../screens/S42_field-rules/spec.md) — /w/:workspaceId/envelopes/:envelopeId/field-rules
- [S44 Retention, trust & workspace policy](../screens/S44_retention-trust-workspace-policy/spec.md) — /w/:workspaceId/settings/policies
Backend is authoritative; UI labels follow state guard; no direct key action or AI sensitive action.
