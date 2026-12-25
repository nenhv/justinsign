# WF-36 — External adapter

> D05: business workflow retained. Future physical API/table names, if shown, are historical examples; freeze contracts only at slice activation.

**Feature links:** [F05-07](../features/F05-07_import-tai-lieu-tu-kho-ngoai-co-quyen/technical-spec.md), [F10-11](../features/F10-11_embedded-portal-trong-ung-dung-ngoai/technical-spec.md), [F11-06](../features/F11-06_adapter-nha-cung-cap-dinh-danh-chung-thu-ngoai/technical-spec.md), [F18-05](../features/F18-05_delivery-nhieu-kenh-sms-whatsapp-va-fallback-email/technical-spec.md), [F18-06](../features/F18-06_luu-tru-email-co-kiem-soat/technical-spec.md)

**Business workflow:**

| WF-36 External adapter | user/operator explicitly configured provider + scope | consent/verify allowed connection→pin resource/version or event intent→limited provider call→auth response/callback→audit/result→normal internal authorization | revoked/offline/timeout/replay or unsupported -> mock/deny/fallback only approved; no private keys/implicit outbound docs, no legal promise | F01-05, F05-07, F10-11, F11-06, F18-05, F18-06; M20 integration owner |

For transition/state guard, trust boundary and durable consistency see [state design](../system/states.md), [architecture](../system/architecture-detail.md), [canonical business rules](../system/business-rules.md). Do not assume physical API or enum yet.

## D04 related UI (proposed)
- [S11 Kho tài liệu](../screens/S11_kho-tai-lieu/spec.md) — /w/:workspaceId/documents
- [S15 New/draft step Files](../screens/S15_new-draft-step-files/spec.md) — /w/:workspaceId/envelopes/:envelopeId/edit/files
- [S18 Review & send](../screens/S18_review-send/spec.md) — /w/:workspaceId/envelopes/:envelopeId/review
- [S19 Envelope detail](../screens/S19_envelope-detail/spec.md) — /w/:workspaceId/envelopes/:envelopeId
- [S22 Invitation/access gate](../screens/S22_invitation-access-gate/spec.md) — /sign/invite
- [S25 Recipient result](../screens/S25_recipient-result/spec.md) — /sign/:assignmentId/result
- [S26 Chứng thư/khóa cá nhân](../screens/S26_chung-thu-khoa-ca-nhan/spec.md) — /account/certificates
- [S29 Evidence & audit](../screens/S29_evidence-audit/spec.md) — /w/:workspaceId/envelopes/:envelopeId/evidence
- [S32 Notifications](../screens/S32_notifications/spec.md) — /w/:workspaceId/notifications
- [S34 System health & policy](../screens/S34_system-health-policy/spec.md) — /admin/ops
- [S44 Retention, trust & workspace policy](../screens/S44_retention-trust-workspace-policy/spec.md) — /w/:workspaceId/settings/policies
Backend is authoritative; UI labels follow state guard; no direct key action or AI sensitive action.
