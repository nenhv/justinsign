# WF-26 — Notification/nhắc / M18

> D05: business workflow retained. Future physical API/table names, if shown, are historical examples; freeze contracts only at slice activation.

**Feature links:** [F02-03](../features/F02-03_tuy-chon-ca-nhan-va-truy-cap-bao-mat/technical-spec.md), [F10-06](../features/F10-06_trao-doi-comment-tren-ho-so-ky/technical-spec.md), [F18-01](../features/F18-01_email-su-kien-ky-hoan-tat/technical-spec.md), [F18-02](../features/F18-02_nhac-ky-va-canh-bao-het-han/technical-spec.md), [F18-03](../features/F18-03_hop-thong-bao-va-thiet-lap-ca-nhan/technical-spec.md), [F18-04](../features/F18-04_theo-doi-delivery-bounce-va-xu-ly-gui-lai-an-toan/technical-spec.md), [F18-05](../features/F18-05_delivery-nhieu-kenh-sms-whatsapp-va-fallback-email/technical-spec.md), [F19-06](../features/F19-06_trang-trang-thai-cong-khai-va-thong-bao-su-co/technical-spec.md)

**Business workflow:**

| WF-26 | Notification/nhắc / M18 | Committed event hoặc scheduler | Resolve recipient → create notice/delivery → retry có kiểm soát → user mở target sau auth | ACL revoke, dead letter, expired link; không đổi nghiệp vụ do email lỗi (BR-18) |

For transition/state guard, trust boundary and durable consistency see [state design](../system/states.md), [architecture](../system/architecture-detail.md), [canonical business rules](../system/business-rules.md). Do not assume physical API or enum yet.

## D04 related UI (proposed)
- [S08 Hồ sơ & preferences](../screens/S08_ho-so-preferences/spec.md) — /settings/profile
- [S09 Tài khoản & bảo mật](../screens/S09_tai-khoan-bao-mat/spec.md) — /settings/security
- [S18 Review & send](../screens/S18_review-send/spec.md) — /w/:workspaceId/envelopes/:envelopeId/review
- [S19 Envelope detail](../screens/S19_envelope-detail/spec.md) — /w/:workspaceId/envelopes/:envelopeId
- [S23 Signing/approval portal](../screens/S23_signing-approval-portal/spec.md) — /sign/:assignmentId/review
- [S25 Recipient result](../screens/S25_recipient-result/spec.md) — /sign/:assignmentId/result
- [S32 Notifications](../screens/S32_notifications/spec.md) — /w/:workspaceId/notifications
- [S34 System health & policy](../screens/S34_system-health-policy/spec.md) — /admin/ops
- [S44 Retention, trust & workspace policy](../screens/S44_retention-trust-workspace-policy/spec.md) — /w/:workspaceId/settings/policies
- [S45 Service status](../screens/S45_service-status/spec.md) — /status
Backend is authoritative; UI labels follow state guard; no direct key action or AI sensitive action.
