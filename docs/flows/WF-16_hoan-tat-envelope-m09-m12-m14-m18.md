# WF-16 — Hoàn tất envelope / M09,M12,M14,M18

> D05: business workflow retained. Future physical API/table names, if shown, are historical examples; freeze contracts only at slice activation.

**Feature links:** [F06-05](../features/F06-05_danh-sach-va-chi-tiet-envelope/technical-spec.md), [F09-04](../features/F09-04_hoan-thanh-va-phan-phoi/technical-spec.md), [F10-04](../features/F10-04_ket-qua-va-tai-ban-cuoi/technical-spec.md), [F12-03](../features/F12-03_verify-output-commit-va-retry-an-toan/technical-spec.md), [F12-04](../features/F12-04_timestamp-chuan-va-nang-cap-bang-chung-dai-han-conditional/technical-spec.md), [F14-01](../features/F14-01_audit-trail-nghiep-vu-va-an-toan/technical-spec.md), [F14-02](../features/F14-02_signing-evidence-va-completion-manifest/technical-spec.md), [F14-03](../features/F14-03_doi-soat-integrity-retention-va-dieu-tra/technical-spec.md), [F14-04](../features/F14-04_goi-tai-ho-so-ky-chung-tu-va-du-lieu-form-theo-lo/technical-spec.md), [F18-01](../features/F18-01_email-su-kien-ky-hoan-tat/technical-spec.md)

**Business workflow:**

| WF-16 | Hoàn tất envelope / M09,M12,M14,M18 | Tất cả bắt buộc hoàn tất | Kiểm tra final revision + signatures → write output/evidence → COMPLETED → notify/download | Storage/verification fail → không complete, retry kiểm soát, no duplicate. (BR-14,BR-17,BR-18) |

## Execution sequence and verification (logical)

1. Check snapshot's required committed actions, each item's current verified revision, authenticated independent final validation result exact digest + expected context, current required policy and reachable durable bytes; email/opened/viewed/attempted is not cryptographic success. A signed but B waiting stays IN_PROGRESS.
2. In S06 bind minimum immutable final digest, cert/signature/revision/intent/audit facts and scoped manifest/receipt; atomically finalize terminal COMPLETED and outbox once. Failure leaves noncomplete or reconcile; repeated finalize returns committed result, doesn't regenerate PDF.
3. Delivery independent from state. Eligible current member/sender or exact assigned verified recipient can fetch allowed immutable item, not arbitrary artifact; consumed old invite is not final access. Fresh authenticated terminal readonly entry permitted only for still-entitled same account, with expiry and revoke checks; no signing authority.
4. S07 richer evidence export/timeline after P07, minimal evidence already mandatory S06 P06. Wrong scope, missing artifact/manifest, failed delivery and duplicate finalize expected tests; NOT_RUN.

For transition/state guard, trust boundary and durable consistency see [state design](../system/states.md), [architecture](../system/architecture-detail.md), [canonical business rules](../system/business-rules.md). Do not assume physical API or enum yet.

## D04 related UI (proposed)
- [S14 Envelope list](../screens/S14_envelope-list/spec.md) — /w/:workspaceId/envelopes
- [S18 Review & send](../screens/S18_review-send/spec.md) — /w/:workspaceId/envelopes/:envelopeId/review
- [S19 Envelope detail](../screens/S19_envelope-detail/spec.md) — /w/:workspaceId/envelopes/:envelopeId
- [S24 Confirm intent & authorization](../screens/S24_confirm-intent-authorization/spec.md) — /sign/:assignmentId/confirm
- [S25 Recipient result](../screens/S25_recipient-result/spec.md) — /sign/:assignmentId/result
- [S28 Verification report](../screens/S28_verification-report/spec.md) — /verify/:verificationId
- [S29 Evidence & audit](../screens/S29_evidence-audit/spec.md) — /w/:workspaceId/envelopes/:envelopeId/evidence
- [S32 Notifications](../screens/S32_notifications/spec.md) — /w/:workspaceId/notifications
- [S34 System health & policy](../screens/S34_system-health-policy/spec.md) — /admin/ops
- [S40 Reports](../screens/S40_reports/spec.md) — /w/:workspaceId/reports
Backend is authoritative; UI labels follow state guard; no direct key action or AI sensitive action.
