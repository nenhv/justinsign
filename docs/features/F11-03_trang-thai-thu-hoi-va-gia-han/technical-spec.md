# F11-03 — Trạng thái, thu hồi và gia hạn

<!-- BEGIN FEATURE CONTEXT -->
Rank 27 · M11 PKI & Key Management · P0 · Slice S05 · [DETAILED](../../system/implementation-status.md#design-readiness)

- Phụ thuộc F11-02 · [gate](../../system/vertical-slices.md) P05 · [support](../../system/dependency-graph.md) certificate_eligibility, account_audit_append
- [BR](../../system/business-rules.md) BR-11, BR-27, BR11-03 · [Security](../../system/security-invariants.md) SEC-01, SEC-02, SEC-05, SEC-06, SEC-10, SEC-14, SEC-15 · [quyền](../../system/permissions.md) · [WF-18](../../flows/WF-18_thu-hoi-cert-m11-m13.md)
- [Mô hình logic](../../system/domain-model.md#logical-erd) · BE dự kiến apps/api/src/modules/certificate/lifecycle/, Specialized trust/local-analysis boundary: exact existing or proposed path resolved at activation. Chưa mở DDL, HTTP mới hoặc code cho toàn feature.
<!-- END FEATURE CONTEXT -->

## Quyết định nghiệp vụ

- Chủ thể và quyền: Chủ cert xem và gửi yêu cầu. Operator riêng xử lý đúng issuer và serial với proof ràng buộc mục đích.
- Lệnh và dữ liệu: M11 · requestRevocation(cert, epoch, reason) → trạng thái local và trạng thái CA tách biệt.
- Chuyển trạng thái: Khóa cert, chặn dùng ngay và tăng epoch trước gọi CA. Xác nhận revoked sau đối chiếu CRL đã ký, giữ lịch sử. Renewal đầy đủ thuộc P1.
- Từ chối: CA timeout giữ pending và chặn ký. Không suy ra chữ ký lịch sử vô hiệu.
- Cần chốt: Ngưỡng freshness CRL tại dispatch và commit sau P05.

## Kịch bản nghiệp vụ

**Phạm vi** · P0 cert eligibility/revoke block new signatures; renewal/re-enroll UI P1, historical status/time reported separately.

M11. Value: block key compromised, bảo lưu history. Actor owner/PKI_OPERATOR/system; pre cert known. Main: xem status/expiry; user yêu cầu revoke/renew; operator authorized revoke issuer, disable signing, audit reason; renew tạo cert mới, key mismatch block. Alt expiry server tự block; CRL unavailable signing fail closed; re-enroll. Exception revocation API fail -> pending/disabled, không báo revoked confirmed; retry known revoked idempotent. Post revoked/expired/superseded records, chain kept. Rules BR11-03/04. Perm cert.read.owner/revoke.operator. Security no erase history; emergency disable separate from issuer. Dep F11-02 và lệnh append audit của F14-01. Screen My certificates, Certificate admin.

## Stable acceptance criteria
| AC ID | Kết quả cần quan sát | Phạm vi |
|---|---|---|
| AC-F11-03-01 | revoke A block sign A, B unaffected; expired block; historical signature không tự kết luận invalid. | P0 slice; phase expanded AC review |

## Logical implementation context

### Intent and acceptance linkage
- Capability: Read certificate eligibility, disable/revoke (P0), renewal lifecycle only after P1 activation.

### Decision logic and guard
Check signer owner read or separate authorized PKI operator and purpose-bound fresh proof; expiry and status current at dispatch and commit. Emergency disable distinct from confirmed CA revocation. Keep historical trust/status basis.

### Request, state and data flow
1. Resolve actor, authoritative resource version/state, permission and scope from server; validate inputs and relevant current policy (not UI authority).
2. Disable new authorization immediately for pending revoke; record durable request/known provider outcome, reconcile uncertain state, publish signed CRL/status as available. Do not report confirmed revoked before issuer proof; Renewal cert/key decisions deferred to P1, history immutable. Local block next action immediately; issuer acknowledgment and signed status evidence separate. Other signers’ cert eligibility unaffected, but a previously committed A signature with unknown/revoked current trust in the same still-open envelope prevents P0 finalization under strict current-time policy until safe explicit resolution. Do not erase A signature or mark B globally revoked.
3. Show active/expired/disabled/revocation pending/revoked precisely. Status service/CRL unavailable -> fail closed for new signing and required current verification axis unknown; verifier reports independent historical basis. Latest issuer check time vs signed CRL issuance/expiry separate. No historical green/red solely from current status.
4. Failure path must not publish a transition or expose forbidden resource facts; show bounded safe result. Evaluate stale inputs explicitly. Verify exact state/effect inside relevant owner boundary.

### Failure/edge verification and user story
Revoke A blocks A, B unaffected; ambiguous CA timeout pending not falsely confirmed; expired cert cannot sign; old signed PDF not modified; historical unknown separate.


## Slice S05 activation and implementation sequence (proposed, NOT_RUN)
**Gate:** P05; **AC:** AC-F11-03-01. No implementation until prerequisite minimum capabilities and mandatory PoC evidence.

| Task | Target / observable result | Verification |
|---|---|---|
| F11-03-A | Inspect actual source, current scope/permissions, compare dependencies; record P05 proof and selected logical design. | Reconciled plan/paths, no future physical contracts. |
| F11-03-B | Read certificate eligibility, disable/revoke and bounded renewal. Freeze only needed current-slice contracts and add owner guard/command. | Real positive and denial/validation test per technical spec. |
| F11-03-C | Implement transaction/state transitions and relevant integrations; validate fault/retry/revocation behavior without speculative infrastructure. | Revoke A blocks A, B unaffected; ambiguous CA timeout pending not falsely confirmed; expired cert cannot sign; old signed PDF not modified; historical unknown separate. |
| F11-03-D | Wire only applicable approved UI/real API or worker boundary; demonstrate expected state/errors and update docs from actual code. | AC-F11-03-01; actual integration and browser/technical evidence, no mock completion. |

## Giao diện

<!-- BEGIN SCREEN CONTEXT -->
| Màn hình | Route | Operation thuộc vùng | Thiết kế |
| --- | --- | --- | --- |
| [Screen S26 · Chứng thư/khóa cá nhân](../../screens/S26_chung-thu-khoa-ca-nhan/spec.md) | /account/certificates | Chưa mở | NOT_DESIGNED |
| [Screen S34 · System health & policy](../../screens/S34_system-health-policy/spec.md) | /admin/ops | Chưa mở | NOT_DESIGNED |
<!-- END SCREEN CONTEXT -->

## Ca kiểm thử

### Kiểm thử theo quyết định · NOT_RUN

TC-F11-03-01 → AC-F11-03-01 · fixture tổng hợp. Để CA mất phản hồi sau yêu cầu A. Kiểm chặn grant A ngay, B độc lập vẫn đủ điều kiện, lịch sử A còn nguyên và chưa hiện confirmed.
