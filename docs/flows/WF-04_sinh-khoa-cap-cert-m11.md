# WF-04 — Sinh khóa/cấp cert / M11

> D05: business workflow retained. Future physical API/table names, if shown, are historical examples; freeze contracts only at slice activation.

**Feature links:** [F11-01](../features/F11-01_identity-enrollment-noi-bo/technical-spec.md), [F11-02](../features/F11-02_sinh-khoa-va-cap-chung-thu/technical-spec.md), [F11-04](../features/F11-04_trust-anchors-va-public-metadata/technical-spec.md), [F11-05](../features/F11-05_hang-doi-enrollment-renewal-va-duyet-danh-tinh-noi-bo/technical-spec.md), [F11-06](../features/F11-06_adapter-nha-cung-cap-dinh-danh-chung-thu-ngoai/technical-spec.md)

**Business workflow:**

| WF-04 | Sinh khóa/cấp cert / M11 | Người dùng có IdentityRecord theo chính sách demo | Xác minh danh tính riêng → request → key ref → chứng thư khớp public key → active | Lỗi issuance/CSR/key mismatch → fail/quarantine; không sinh key ngoài policy. (BR-11,BR-26) |

## Execution sequence and verification (logical)

1. ACTIVE verified own account submits minimal approved synthetic identity fixture. Email possession not identity proof. Independent authorized operator reviews exact pending enrollment; no self-review or sender authority. Persist review decision, assurance, actor/time/reason; rejection blocks cert.
2. Approved identity can request issuance. Provision account-global per-signer nonexportable Transit key/version; CSR signed using same key; CA signs CSR. Compare SPKI and issuer profile before activating public cert metadata. Do not generate unrelated PKI private key.
3. Job pending/ambiguous result reconciled; no blind reissue. Only active matching cert and fresh status permit digital sign later. Revocation can locally block new sign before CA update.
4. S05 minimum operator decision capability required before issuance, not full P1 queue/renewal dashboard. P05: mismatch/export/self-review/ambiguity/revocation denial and signed CRL evidence. [Trust protocol](../system/pki-and-signing.md).

For transition/state guard, trust boundary and durable consistency see [state design](../system/states.md), [architecture](../system/architecture-detail.md), [canonical business rules](../system/business-rules.md). Do not assume physical API or enum yet.

## D04 related UI (proposed)
- [S22 Invitation/access gate](../screens/S22_invitation-access-gate/spec.md) — /sign/invite
- [S26 Chứng thư/khóa cá nhân](../screens/S26_chung-thu-khoa-ca-nhan/spec.md) — /account/certificates
- [S28 Verification report](../screens/S28_verification-report/spec.md) — /verify/:verificationId
- [S34 System health & policy](../screens/S34_system-health-policy/spec.md) — /admin/ops
- [S44 Retention, trust & workspace policy](../screens/S44_retention-trust-workspace-policy/spec.md) — /w/:workspaceId/settings/policies
Backend is authoritative; UI labels follow state guard; no direct key action or AI sensitive action.
