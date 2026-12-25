# WF-10 — Ký nhiều người tuần tự / M09–M12

> D05: business workflow retained. Future physical API/table names, if shown, are historical examples; freeze contracts only at slice activation.

**Feature links:** [F04-01](../features/F04-01_tong-quan-cong-viec-ky-theo-workspace-va-hop-thu-ky/technical-spec.md), [F06-02](../features/F06-02_nguoi-nhan-vai-tro-tai-lieu-va-signing-order/technical-spec.md), [F09-01](../features/F09-01_dieu-phoi-thu-tu-va-song-song/technical-spec.md), [F10-03](../features/F10-03_xac-nhan-y-chi-ky-va-step-up/technical-spec.md), [F12-01](../features/F12-01_signature-authorization-signing-gateway/technical-spec.md), [F12-02](../features/F12-02_tao-cms-pades-multi-sign-incremental/technical-spec.md)

**Business workflow:**

| WF-10 | Ký nhiều người tuần tự / M09–M12 | Hai signer khác group | SEND → A READY/B WAITING → A SIGNED → B READY → B SIGNED → COMPLETED | B thử ký sớm bị chặn; cancel/race theo state; PDF incremental revisions. (BR-08,BR-13–BR-15) |

## Execution sequence and verification (logical)

1. SEND pins one R0, groups A then B, A READY and B WAITING. B cannot sign via direct route or forged request. 
2. A completes WF-09 against R0 → only verified CAS publishes R1 and A SIGNED. Activate B exactly once + outbox; pending/unknown/rejected A does not advance. 
3. B views R1; if A prior signature no longer passes required current policy, fail closed preserving R1, no auto-reissue/rewrite. Otherwise prepare B candidate and give fresh exact consent/MFA; preserving R1 prefix and A locked field values. Verify A and B and allowed incremental diff before R2 commits. No shared seal or overwritten bytes.
4. Last committed required action + final immutable evidence binding yields COMPLETED; cancel/expiry race follows durable ordering. P06 requires actual two distinct certs, prior signature valid at old revision plus allowed final append; stale same-base/late cancel/replay tests. NOT_RUN.

For transition/state guard, trust boundary and durable consistency see [state design](../system/states.md), [architecture](../system/architecture-detail.md), [canonical business rules](../system/business-rules.md). Do not assume physical API or enum yet.

## D04 related UI (proposed)
- [S06 Workspace overview](../screens/S06_workspace-overview/spec.md) — /w/:workspaceId
- [S07 Hộp thư ký](../screens/S07_hop-thu-ky/spec.md) — /w/:workspaceId/inbox
- [S14 Envelope list](../screens/S14_envelope-list/spec.md) — /w/:workspaceId/envelopes
- [S16 Draft step recipients](../screens/S16_draft-step-recipients/spec.md) — /w/:workspaceId/envelopes/:envelopeId/edit/recipients
- [S19 Envelope detail](../screens/S19_envelope-detail/spec.md) — /w/:workspaceId/envelopes/:envelopeId
- [S23 Signing/approval portal](../screens/S23_signing-approval-portal/spec.md) — /sign/:assignmentId/review
- [S24 Confirm intent & authorization](../screens/S24_confirm-intent-authorization/spec.md) — /sign/:assignmentId/confirm
- [S25 Recipient result](../screens/S25_recipient-result/spec.md) — /sign/:assignmentId/result
Backend is authoritative; UI labels follow state guard; no direct key action or AI sensitive action.
