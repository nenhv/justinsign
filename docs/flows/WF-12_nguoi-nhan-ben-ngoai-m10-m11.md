# WF-12 — Người nhận bên ngoài / M10,M11

> D05: business workflow retained. Future physical API/table names, if shown, are historical examples; freeze contracts only at slice activation.

**Feature links:** [F10-01](../features/F10-01_truy-cap-invite-va-xac-thuc-recipient/technical-spec.md), [F10-02](../features/F10-02_doc-va-dien-truong/technical-spec.md), [F10-07](../features/F10-07_tu-ky-ho-so-va-trai-nghiem-host-ky-truc-tiep/technical-spec.md), [F10-08](../features/F10-08_guided-responsive-signing-accessibility-va-offline-draft/technical-spec.md), [F10-09](../features/F10-09_access-code-bo-sung-theo-risk-policy/technical-spec.md), [F10-10](../features/F10-10_dieu-khoan-su-dung-ho-so-ky-va-tai-chap-thuan/technical-spec.md), [F11-01](../features/F11-01_identity-enrollment-noi-bo/technical-spec.md)

**Business workflow:**

| WF-12 | Người nhận bên ngoài / M10,M11 | Recipient nhận invite link | Token scope → verify email/identity theo policy → chỉ đọc assigned docs → enrollment/consent/sign | Link hết hạn/forward/replay → không cấp quyền; no workspace/global AI. (BR-09,BR-11) |

## Execution sequence and verification (logical)

1. Sender creates external recipient assignment without granting organization membership. Committed SEND queues scoped invite for eligible assignment. Mail sink proof S04.
2. GET scanner/gate non-consuming, no assignment metadata. External recipient creates or uses own account through normal verification/login. CSRF-protected POST matches verified account email and exact invitation/assignment/snapshot/epoch/expiry. Wrong account denies without consumption; successful redeem once, scrub raw token, grant scoped read/action access for live session only.
3. Own assigned read may precede active cert; signing requires separate fixture enrollment and approval by independent operator, exact matching active key/cert + fresh consent/MFA. Approve/view own permitted scope not digital sign.
4. Recipient never added to sender workspace, cannot read library/other items. Expired/revoked/forwarded token denied; explicit resend rotates old token. After completion eligible same-account fresh authenticated readonly receipt separate from consumed invite, never reopens signing. P04 + P05/P06 wrong caller/expired/replay/cert and scope tests. NOT_RUN.

For transition/state guard, trust boundary and durable consistency see [state design](../system/states.md), [architecture](../system/architecture-detail.md), [canonical business rules](../system/business-rules.md). Do not assume physical API or enum yet.

## D04 related UI (proposed)
- [S15 New/draft step Files](../screens/S15_new-draft-step-files/spec.md) — /w/:workspaceId/envelopes/:envelopeId/edit/files
- [S16 Draft step recipients](../screens/S16_draft-step-recipients/spec.md) — /w/:workspaceId/envelopes/:envelopeId/edit/recipients
- [S17 Field editor](../screens/S17_field-editor/spec.md) — /w/:workspaceId/envelopes/:envelopeId/edit/fields
- [S22 Invitation/access gate](../screens/S22_invitation-access-gate/spec.md) — /sign/invite
- [S23 Signing/approval portal](../screens/S23_signing-approval-portal/spec.md) — /sign/:assignmentId/review
- [S24 Confirm intent & authorization](../screens/S24_confirm-intent-authorization/spec.md) — /sign/:assignmentId/confirm
- [S25 Recipient result](../screens/S25_recipient-result/spec.md) — /sign/:assignmentId/result
- [S26 Chứng thư/khóa cá nhân](../screens/S26_chung-thu-khoa-ca-nhan/spec.md) — /account/certificates
- [S44 Retention, trust & workspace policy](../screens/S44_retention-trust-workspace-policy/spec.md) — /w/:workspaceId/settings/policies
Backend is authoritative; UI labels follow state guard; no direct key action or AI sensitive action.
