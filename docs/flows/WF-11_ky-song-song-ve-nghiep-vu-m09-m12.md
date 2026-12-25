# WF-11 — Ký song song về nghiệp vụ / M09,M12

> D05: business workflow retained. Future physical API/table names, if shown, are historical examples; freeze contracts only at slice activation.

**Feature links:** [F06-02](../features/F06-02_nguoi-nhan-vai-tro-tai-lieu-va-signing-order/technical-spec.md), [F09-01](../features/F09-01_dieu-phoi-thu-tu-va-song-song/technical-spec.md), [F12-02](../features/F12-02_tao-cms-pades-multi-sign-incremental/technical-spec.md)

**Business workflow:**

| WF-11 | Ký song song về nghiệp vụ / M09,M12 | N signer READY cùng group | A/B cùng review; backend lần lượt cấp hoặc xác nhận authorization cho revision đang dùng → ghi tuần tự → group done | Stale digest không được ký trên bản khác; re-review nếu cần; không ghi file đồng thời. SHOULD, sau WF-10. (BR-10,BR-13,BR-28) |

For transition/state guard, trust boundary and durable consistency see [state design](../system/states.md), [architecture](../system/architecture-detail.md), [canonical business rules](../system/business-rules.md). Do not assume physical API or enum yet.

## D04 related UI (proposed)
- [S07 Hộp thư ký](../screens/S07_hop-thu-ky/spec.md) — /w/:workspaceId/inbox
- [S16 Draft step recipients](../screens/S16_draft-step-recipients/spec.md) — /w/:workspaceId/envelopes/:envelopeId/edit/recipients
- [S19 Envelope detail](../screens/S19_envelope-detail/spec.md) — /w/:workspaceId/envelopes/:envelopeId
- [S23 Signing/approval portal](../screens/S23_signing-approval-portal/spec.md) — /sign/:assignmentId/review
- [S24 Confirm intent & authorization](../screens/S24_confirm-intent-authorization/spec.md) — /sign/:assignmentId/confirm
- [S25 Recipient result](../screens/S25_recipient-result/spec.md) — /sign/:assignmentId/result
Backend is authoritative; UI labels follow state guard; no direct key action or AI sensitive action.
