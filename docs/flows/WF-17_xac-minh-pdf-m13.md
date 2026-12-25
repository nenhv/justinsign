# WF-17 — Xác minh PDF / M13

> D05: business workflow retained. Future physical API/table names, if shown, are historical examples; freeze contracts only at slice activation.

**Feature links:** [F11-04](../features/F11-04_trust-anchors-va-public-metadata/technical-spec.md), [F12-04](../features/F12-04_timestamp-chuan-va-nang-cap-bang-chung-dai-han-conditional/technical-spec.md), [F13-01](../features/F13-01_verify-doc-lap-tu-pdf/technical-spec.md), [F13-02](../features/F13-02_chi-tiet-cert-revision-trust-time/technical-spec.md), [F13-03](../features/F13-03_xuat-report-kiem-tra/technical-spec.md), [F13-04](../features/F13-04_xac-minh-bang-bo-cong-cu-doc-lap-offline-va-package/technical-spec.md), [F14-06](../features/F14-06_authoritative-internal-reference-va-doi-soat-ban-sao/technical-spec.md)

**Business workflow:**

| WF-17 | Xác minh PDF / M13 | VERIFIER có PDF và trust inputs | Parse signatures → validate digests/crypto → chain/trust/revocation/time/modification → report riêng từng sig + overall | Tamper/untrusted/unknown khác nhau; file lỗi → structured error; không đọc kho tenant. (BR-16,BR-22,BR-27) |

## Execution sequence and verification (logical)

1. Guest supplies bounded PDF and curated trust pack (pinned root independent of embedded cert); no Core DB, workspace lookup, hash search or key access. Sandbox parser and no embedded URL fetch; result receipt for exact submission only.
2. Enumerate signatures and validate ByteRange+CMS attrs/crypto, coverage and permitted incremental diff, explicit trusted chain and fresh required current status. Separate invalid policy and invalid crypto, unsupported/malformed/unsigned.
3. Current internal policy VALID_AT_CHECK_TIME only if all required current axes pass at checkedAt; status from valid signed CRL evidence has explicit issuance/freshness basis, retrieval time is not issuer observation or proof no subsequent revoke; missing required current evidence INDETERMINATE, known policy failure INVALID_BY_POLICY. Historical trusted time UNKNOWN/ABSENT without separately validated evidence; claimed time informational even if current check passes. Never legal/QES or workflow/consent proof.
4. Report per-axis reasons, root/policy/validator version and file digest; TTL receipt for status/result, no naked ID nor original file retention/download by default. P06 test Core down, tamper, stale CRL, wrong root, no TSA and receipt scope. NOT_RUN.

For transition/state guard, trust boundary and durable consistency see [state design](../system/states.md), [architecture](../system/architecture-detail.md), [canonical business rules](../system/business-rules.md). Do not assume physical API or enum yet.

## D04 related UI (proposed)
- [S26 Chứng thư/khóa cá nhân](../screens/S26_chung-thu-khoa-ca-nhan/spec.md) — /account/certificates
- [S27 Independent verify input](../screens/S27_independent-verify-input/spec.md) — /verify
- [S28 Verification report](../screens/S28_verification-report/spec.md) — /verify/:verificationId
- [S29 Evidence & audit](../screens/S29_evidence-audit/spec.md) — /w/:workspaceId/envelopes/:envelopeId/evidence
- [S34 System health & policy](../screens/S34_system-health-policy/spec.md) — /admin/ops
- [S44 Retention, trust & workspace policy](../screens/S44_retention-trust-workspace-policy/spec.md) — /w/:workspaceId/settings/policies
Backend is authoritative; UI labels follow state guard; no direct key action or AI sensitive action.
