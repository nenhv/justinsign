# WF-18 — Thu hồi cert / M11,M13

> D05: business workflow retained. Future physical API/table names, if shown, are historical examples; freeze contracts only at slice activation.

**Feature links:** [F11-03](../features/F11-03_trang-thai-thu-hoi-va-gia-han/technical-spec.md), [F11-05](../features/F11-05_hang-doi-enrollment-renewal-va-duyet-danh-tinh-noi-bo/technical-spec.md), [F13-02](../features/F13-02_chi-tiet-cert-revision-trust-time/technical-spec.md)

**Business workflow:**

| WF-18 | Thu hồi cert / M11,M13 | Authorized PKI role xác nhận reason | Revoke → publish status theo thiết kế → block future use → verification evaluates historical context | Service unavailable → pending/unknown; không hứa hồi tố LTV; audit. (BR-11,BR-17,BR-27) |

## Execution sequence and verification (logical)

1. Authorized own account/operator exact certificate target and fresh purpose-bound proof; local block/epoch immediately denies new grant/dispatch/commit. Persist durable revocation request before external CA operation.
2. Restricted CA role revokes exact issuer+serial; confirm/subsequently export signed CRL status. Ambiguous response reconciliation, local block remains; B unaffected by A revoke. 
3. Existing signature mathematical integrity unchanged. Verifier evaluates current status separately from historical status/time, unknown when historical evidence missing; no automatic conclusion previous signatures invalid.
4. P05/06 tests expiry, local block, out-of-band status residual window, duplicate/ambiguous revoke, actual signed CRL and stale status. NOT_RUN. [Trust protocol](../system/pki-and-signing.md).

For transition/state guard, trust boundary and durable consistency see [state design](../system/states.md), [architecture](../system/architecture-detail.md), [canonical business rules](../system/business-rules.md). Do not assume physical API or enum yet.

## D04 related UI (proposed)
- [S26 Chứng thư/khóa cá nhân](../screens/S26_chung-thu-khoa-ca-nhan/spec.md) — /account/certificates
- [S28 Verification report](../screens/S28_verification-report/spec.md) — /verify/:verificationId
- [S34 System health & policy](../screens/S34_system-health-policy/spec.md) — /admin/ops
- [S44 Retention, trust & workspace policy](../screens/S44_retention-trust-workspace-policy/spec.md) — /w/:workspaceId/settings/policies
Backend is authoritative; UI labels follow state guard; no direct key action or AI sensitive action.
