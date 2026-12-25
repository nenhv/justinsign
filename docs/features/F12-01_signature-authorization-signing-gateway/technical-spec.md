# F12-01 — Signature Authorization & Signing Gateway

<!-- BEGIN FEATURE CONTEXT -->
Rank 30 · M12 Digital Signature · P0 · Slice S06 · [DETAILED](../../system/implementation-status.md#design-readiness)

- Phụ thuộc F10-03, F11-02, F11-03 · [gate](../../system/vertical-slices.md) P06 · [support](../../system/dependency-graph.md) consent_grant_pair, certificate_eligibility, account_audit_append
- [BR](../../system/business-rules.md) BR-10, BR-11, BR-28, BR12-01 · [Security](../../system/security-invariants.md) SEC-02, SEC-04, SEC-05, SEC-06, SEC-07, SEC-08, SEC-09, SEC-10, SEC-14 · [quyền](../../system/permissions.md) · [WF-09](../../flows/WF-09_ky-mot-nguoi-m09m12.md), [WF-10](../../flows/WF-10_ky-nhieu-nguoi-tuan-tu-m09m12.md)
- [Mô hình logic](../../system/domain-model.md#logical-erd) · BE dự kiến apps/api/src/modules/signing/authorization/, Specialized trust/local-analysis boundary: exact existing or proposed path resolved at activation. Chưa mở DDL, HTTP mới hoặc code cho toàn feature.
<!-- END FEATURE CONTEXT -->

## Quyết định nghiệp vụ

- Chủ thể và quyền: Core kiểm principal, assignment, lượt, session, consent và cert. Chỉ gateway cô lập được gọi đúng phiên bản khóa.
- Lệnh và dữ liệu: M12 · claimSigningJob(authorizationId, expectedHead) → job duy nhất có fence và binding tới prepared input.
- Chuyển trạng thái: Trong transaction khóa envelope, head và grant. CAS ISSUED → CONSUMED, ghi job và audit. Lưu KEY_CALL_STARTED trước dispatch, gọi Transit ngoài tx sau kiểm lại.
- Từ chối: Sai DER, key hoặc epoch thì chặn. Sau timeout giữ UNKNOWN, không cấp lại capability hay gọi lần hai từ grant cũ.
- Cần chốt: Chứng minh giới hạn capability theo key, version và một lần dùng trong P06.

## Kịch bản nghiệp vụ

**Phạm vi** · P0 scoped per-operation intent and key/version/algorithm, validate exact revision, compare-and-set state, no blind retry; D02 PoC required.

M12. Value: giới hạn quyền dùng khóa gắn dữ liệu cụ thể. Actor signer/gateway; pre fresh grant, eligible, cert active. Main: kiểm nonce/session/identity/tenant/assignment/order/expiry, base revision/field digest, exact key/version/cert; bind CMS input từ approved PDF/fields, consume intent one-use, gọi key service. Alt recover known transaction by intent ID, stale -> re-review. Exception replay/tamper/AI caller/key B/revoked => reject audited. Post pending crypto result hoặc rejected, chưa publish. Rules BR12-01/03. Perm recipient.sign + service.sign narrowly scoped, không direct user Transit. Security separation of user intent and service token; no MFA-as-consent. Dep F10-03/F11-02/03 và phần append của F14-01. Screen Sign progress/error.

## Stable acceptance criteria
| AC ID | Kết quả cần quan sát | Phạm vi |
|---|---|---|
| AC-F12-01-01 | replay same grant không thêm signature; signer A không chọn key B; digest đổi hoặc AI gọi không được. | P0 slice; phase expanded AC review |

## Logical implementation context

### Intent and acceptance linkage
- Capability: Authorize and dispatch one exact prepared-sign operation via scoped gateway.

### Decision logic and guard
Require live signer, assignment turn, exact base revision/field/consent digest and prepared input, key version+cert/identity eligibility, session/nonce/TTL. Server derives and binds signing input; distinct consent, one-use authorization and service identity. User/AI/sender no generic Transit call.

### Request, state and data flow
1. Resolve actor, authoritative resource version/state, permission and scope from server; validate inputs and relevant current policy (not UI authority).
2. Core atomically consumes grant (irreversible) and creates/binds unique durable job/dispatch-attempt/fence before remote dispatch; Core records KEY_CALL_STARTED before provider invocation. Worker uses scoped private command, not canonical DB credentials. Idempotent client replay returns the existing durable job; it does not create a second KMS invocation. At actual call revalidate scope/expiry/status/head; gateway derives frozen DER exactly from Core-bound trusted preparation, never caller-supplied DER. Static per-key/version policy plus one-use token limits path/mode/uses; different digest value is rejected by gateway, not a promised dynamic provider digest policy. Only approved Transit operation. Uncertain outcome quarantined/reconciled, not repeat sign. Resume embedding/validation only from a known durable result; if unknown, retire old fence before any newly consented action. An already dispatched remote signature may exist even when no candidate is published. No publication until independent validation.
3. Return pending/denied, show retry only after safe reconciliation; stale grant requires exact re-review and new consent, no auto extension.
4. Failure path must not publish a transition or expose forbidden resource facts; show bounded safe result. Evaluate stale inputs explicitly. Verify exact state/effect inside relevant owner boundary.

### Failure/edge verification and user story
Replay/grant for signer B/key B or changed digest denied before Transit; wrong session, revoked cert and out-of-turn denied; duplicate dispatch one durable attempt, ambiguous timeout no blind resend; provider override/missing parameter/wrong key/mode/repeat denied, altered DER blocked at gateway before call; crash after durable key-start marker unknown even if actual remote call count cannot be observed from app alone.


## Slice S06 activation and implementation sequence (proposed, NOT_RUN)
**Gate:** P06; **AC:** AC-F12-01-01. No implementation until prerequisite minimum capabilities and mandatory PoC evidence.

| Task | Target / observable result | Verification |
|---|---|---|
| F12-01-A | Inspect actual source, current scope/permissions, compare dependencies; record P06 proof and selected logical design. | Reconciled plan/paths, no future physical contracts. |
| F12-01-B | Authorize and dispatch one exact prepared-sign operation via scoped gateway. Freeze only needed current-slice contracts and add owner guard/command. | Real positive and denial/validation test per technical spec. |
| F12-01-C | Implement transaction/state transitions and relevant integrations; validate fault/retry/revocation behavior without speculative infrastructure. | Replay/grant for signer B/key B or changed digest denied before Transit; wrong session, revoked cert and out-of-turn denied; duplicate dispatch one durable attempt, ambiguous timeout no blind resend; provider override/missing parameter/wrong key/mode/repeat denied, altered DER blocked at gateway before call; crash after durable key-start marker unknown even if actual remote call count cannot be observed from app alone. |
| F12-01-D | Wire only applicable approved UI/real API or worker boundary; demonstrate expected state/errors and update docs from actual code. | AC-F12-01-01; actual integration and browser/technical evidence, no mock completion. |

## Giao diện

<!-- BEGIN SCREEN CONTEXT -->
| Màn hình | Route | Operation thuộc vùng | Thiết kế |
| --- | --- | --- | --- |
| [Screen S24 · Confirm intent & authorization](../../screens/S24_confirm-intent-authorization/spec.md) | /sign/:assignmentId/confirm | Chưa mở | NOT_DESIGNED |
<!-- END SCREEN CONTEXT -->

## Ca kiểm thử

### Kiểm thử theo quyết định · NOT_RUN

TC-F12-01-01 → AC-F12-01-01 · fixture tổng hợp. Hai worker claim một grant rồi giả lập mất phản hồi sau dispatch. Đối chiếu DB, audit provider và retry, chỉ một invocation, grant đã consume, chưa SIGNED.
