# WF-14 — Hủy yêu cầu / M09

> D05: business workflow retained. Future physical API/table names, if shown, are historical examples; freeze contracts only at slice activation.

**Feature links:** [F09-03](../features/F09-03_huy-het-han-yeu-cau/technical-spec.md), [F12-03](../features/F12-03_verify-output-commit-va-retry-an-toan/technical-spec.md)

**Business workflow:**

| WF-14 | Hủy yêu cầu / M09 | SENDER được phép, chưa terminal | Cancel confirmation → durable state CANCELLED → invalidate links/queued future actions | Nếu đang ký, atomic decision/race conflict → không báo hủy sai, đối soát. Không xóa chữ ký đã tạo. (BR-15) |

## Execution sequence and verification (logical)

1. Authorized sender cancels current nonterminal envelope; expiry from server UTC; decline by required participant separate terminal reason. Validate exact state/scope and CAS under durable ordering.
2. Bump action epoch/close new grants, invalidate prepared review and future dispatch/commit. Preserve prior committed PDF revisions/signature facts. 
3. In-flight remote operation may already have occurred. If termination wins before CAS commit, never publish candidate; quarantine/reconcile exact attempt. If prior signature already committed, keep it and block remaining actions. Completed envelope not silently canceled. 
4. Receipt terminal read policy does not revive action rights; partial never labeled complete. Notify committed status separately; P04 cancellation guard and P06 race/fault proof. NOT_RUN.

For transition/state guard, trust boundary and durable consistency see [state design](../system/states.md), [architecture](../system/architecture-detail.md), [canonical business rules](../system/business-rules.md). Do not assume physical API or enum yet.

## D04 related UI (proposed)
- [S19 Envelope detail](../screens/S19_envelope-detail/spec.md) — /w/:workspaceId/envelopes/:envelopeId
- [S24 Confirm intent & authorization](../screens/S24_confirm-intent-authorization/spec.md) — /sign/:assignmentId/confirm
- [S25 Recipient result](../screens/S25_recipient-result/spec.md) — /sign/:assignmentId/result
Backend is authoritative; UI labels follow state guard; no direct key action or AI sensitive action.
