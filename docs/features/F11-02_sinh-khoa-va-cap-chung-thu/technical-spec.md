# F11-02 — Sinh khóa và cấp chứng thư

<!-- BEGIN FEATURE CONTEXT -->
Rank 26 · M11 PKI & Key Management · P0 · Slice S05 · [DETAILED](../../system/implementation-status.md#design-readiness)

- Phụ thuộc F11-01 · [gate](../../system/vertical-slices.md) P05 · [support](../../system/dependency-graph.md) —
- [BR](../../system/business-rules.md) BR-11, BR-26, BR11-02 · [Security](../../system/security-invariants.md) SEC-01, SEC-02, SEC-05, SEC-06, SEC-10, SEC-14, SEC-15 · [quyền](../../system/permissions.md) · [WF-04](../../flows/WF-04_sinh-khoa-cap-cert-m11.md)
- [Mô hình logic](../../system/domain-model.md#logical-erd) · BE dự kiến apps/api/src/modules/certificate/issuance/, Specialized trust/local-analysis boundary: exact existing or proposed path resolved at activation. Chưa mở DDL, HTTP mới hoặc code cho toàn feature.
<!-- END FEATURE CONTEXT -->

## Quyết định nghiệp vụ

- Chủ thể và quyền: Chủ tài khoản có identity đã duyệt yêu cầu cấp. Provisioner riêng được quản lý đúng keyRef và issuer role.
- Lệnh và dữ liệu: M11 · provisionCertificate(requestId, identityVersion) → fingerprint, serial và liên kết keyRef/version công khai theo scope.
- Chuyển trạng thái: Ghi attempt trước I/O. Tạo khóa Transit không export, kiểm CSR của đúng phiên bản, OpenBao PKI ký CSR. Khóa lại request và kiểm identity trước khi chuyển ACTIVE.
- Từ chối: Sai chain, SPKI hoặc profile giữ cách ly. Mất trả lời kiểm CA theo attempt trước khi xử lý, không tự cấp lại.
- Cần chốt: Pin phiên bản OpenBao, issuer role và profile cert sau P05.

## Kịch bản nghiệp vụ

**Phạm vi** · Per-person nonexportable Transit key, CSR same key/version, PKI signs CSR, SPKI match before active. Candidate OpenBao API only, D02 PoC NOT_RUN.

M11. Value: khóa cá nhân non-exportable và X.509. Actor enrolled user, PKI service; pre approved identity, issuer active. Main: generate non-exportable key; lấy CSR ký bởi đúng key; PKI cấp cert dựa approved identity; kiểm public key/chain/validity/key usage; store key ref/serial/fingerprint và active cert. Alt: same issuance request idempotent. Exception CSR/key mismatch, CA unavailable, orphan key quarantine. Post active cert, public metadata, no private key DB. Rules BR11-02/04. Perm cert.issue/key.create không sign tùy ý. Security export disabled, policy algorithm D02. Dep F11-01/OBA01..05 PoC. Screen My certificates, Certificate admin.

## Stable acceptance criteria
| AC ID | Kết quả cần quan sát | Phạm vi |
|---|---|---|
| AC-F11-02-01 | A/B public key fingerprint khác, wrong key reject; export cert không private key; application token không được export. | P0 slice; phase expanded AC review |

## Logical implementation context

### Intent and acceptance linkage
- Capability: Generate non-exportable signer key and issue matching internal certificate.

### Decision logic and guard
Require approved identity and restricted issuer/key permissions; approved algorithm/profile. Generate account-global per-signer Transit key/version; CSR built and signed using that exact key. OpenBao PKI signs CSR, never creates a disconnected private key.

### Request, state and data flow
1. Resolve actor, authoritative resource version/state, permission and scope from server; validate inputs and relevant current policy (not UI authority).
2. Durably track issuance attempt/idempotent result, compare CSR and certificate SPKI to exact Transit public key/version, issuer chain/validity/key usage; only verified match may activate. Ambiguous provider response/key orphan quarantine/reconcile; no blind reissue. Store public refs only, never key bytes.
3. Show active or pending/failed issuance with internal-CA disclaimer; authorized export public certificate only. Cannot sign until validation and lifecycle guard.
4. Failure path must not publish a transition or expose forbidden resource facts; show bounded safe result. Evaluate stale inputs explicitly. Verify exact state/effect inside relevant owner boundary.

### Failure/edge verification and user story
A/B different public keys; wrong key CSR/cert fails; key export denied by actual role; provider ambiguity does not publish duplicate cert; independent challenge verifies same key.


## Slice S05 activation and implementation sequence (proposed, NOT_RUN)
**Gate:** P05; **AC:** AC-F11-02-01. No implementation until prerequisite minimum capabilities and mandatory PoC evidence.

| Task | Target / observable result | Verification |
|---|---|---|
| F11-02-A | Inspect actual source, current scope/permissions, compare dependencies; record P05 proof and selected logical design. | Reconciled plan/paths, no future physical contracts. |
| F11-02-B | Generate non-exportable signer key and issue matching internal certificate. Freeze only needed current-slice contracts and add owner guard/command. | Real positive and denial/validation test per technical spec. |
| F11-02-C | Implement transaction/state transitions and relevant integrations; validate fault/retry/revocation behavior without speculative infrastructure. | A/B different public keys; wrong key CSR/cert fails; key export denied by actual role; provider ambiguity does not publish duplicate cert; independent challenge verifies same key. |
| F11-02-D | Wire only applicable approved UI/real API or worker boundary; demonstrate expected state/errors and update docs from actual code. | AC-F11-02-01; actual integration and browser/technical evidence, no mock completion. |

## Giao diện

<!-- BEGIN SCREEN CONTEXT -->
| Màn hình | Route | Operation thuộc vùng | Thiết kế |
| --- | --- | --- | --- |
| [Screen S26 · Chứng thư/khóa cá nhân](../../screens/S26_chung-thu-khoa-ca-nhan/spec.md) | /account/certificates | Chưa mở | NOT_DESIGNED |
| [Screen S34 · System health & policy](../../screens/S34_system-health-policy/spec.md) | /admin/ops | Chưa mở | NOT_DESIGNED |
<!-- END SCREEN CONTEXT -->

## Ca kiểm thử

### Kiểm thử theo quyết định · NOT_RUN

TC-F11-02-01 → AC-F11-02-01 · fixture tổng hợp. Cho A, B hai khóa độc lập. Đổi CSR giữa hai request trong fixture. So SPKI, trạng thái và lịch sử issuer, không ACTIVE cho cặp sai hoặc tự retry.
