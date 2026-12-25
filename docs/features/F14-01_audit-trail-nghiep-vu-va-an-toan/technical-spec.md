# F14-01 — Audit Trail nghiệp vụ và an toàn

<!-- BEGIN FEATURE CONTEXT -->
Rank 37 · M14 Evidence & Audit · P0 · Slice S07 · [DETAILED](../../system/implementation-status.md#design-readiness)

- Phụ thuộc F09-01, F12-03 · [gate](../../system/vertical-slices.md) P01a, P01b, P01c, P07 (full later feature) · [support](../../system/dependency-graph.md) account_audit_append
- [BR](../../system/business-rules.md) BR-17, BR-26, BR14-01 · [Security](../../system/security-invariants.md) SEC-02, SEC-07, SEC-08, SEC-09, SEC-10, SEC-13 · [quyền](../../system/permissions.md) · [WF-09](../../flows/WF-09_ky-mot-nguoi-m09m12.md), [WF-16](../../flows/WF-16_hoan-tat-envelope-m09-m12-m14-m18.md)
- Slice S01 chỉ hỗ trợ F01-01 · [ops.audit_events](../../system/database-schema.md#opsaudit_events) · [HTTP](../../system/api-contract.md#s01-operation-behavior) —
- [Mô hình logic](../../system/domain-model.md#logical-erd) · BE dự kiến apps/api/src/modules/audit/timeline/. Chưa mở DDL, HTTP mới hoặc code cho toàn feature.
<!-- END FEATURE CONTEXT -->

## Quyết định nghiệp vụ

- Chủ thể và quyền: Chỉ service theo owner ghi fact. Đọc timeline yêu cầu quyền audit đúng scope, admin không tự có quyền nội dung.
- Lệnh và dữ liệu: M14 · appendAudit(tx, actor, targetVersion, outcome, correlation) → fact có thời gian server và metadata cho phép.
- Chuyển trạng thái: Ghi bằng client của transaction nghiệp vụ. Điều chỉnh bằng fact mới. Denial có thay đổi counter ghi cùng counter.
- Từ chối: Append bắt buộc lỗi thì rollback. Không biến kết quả mail thành bằng chứng ký, không ghi raw proof.
- Cần chốt: Thời hạn lưu theo loại sự kiện và tập trường từng audience.

## Hỗ trợ riêng trong Slice S01

- Specification: PARTIAL_S01_SUPPORT; full S07 PLANNED; full verification NOT_RUN. [S01 subset](../../journals/2026-12-25-s01-registration.md).
- Outcome: Safe account-global audit fact recorded for committed activation/auth/session action without secrets.
- Dependencies: F01-01/02/04 own transaction; P01b/P01c; full S07 P07.
- Source S01 dưới `apps/api/src/modules/` · `audit/account/account.service.ts` chỉ ghi fact đăng ký. Dùng [M14 cho F01-02](../../system/engineering.md#f01-02) cho các fact mới. Xem [giới hạn worker](../../system/implementation-status.md#chênh-lệch-khi-rà-soát-source-s01). [Đích refactor](../../system/engineering.md#mapping-refactor).
- UI/design reference: No S01 audit UI; S29/S19 future..
- [Test](../../system/engineering.md#kiểm-thử) trong `apps/api/test/` · `registration-issue.test.mjs` cho rollback khi append lỗi. Kiểm riêng actor, redaction, claim và reconcile. `p01c.test.mjs` là đích cho login/session.
- DoD: Audit support validated in IAM, full AC-F14-01-01 later; no timeline/admin UI claimed.

See [execution entry point](../../../AGENTS.md); no claim of runtime readiness until gates and evidence are recorded.

## Kịch bản nghiệp vụ

**Phạm vi** · Audit cơ bản MUST, không có dashboard điều tra nâng cao.

M14. Value: truy vết action/failure. Actor service, sender/admin scoped; pre identified correlation/principal. Main: append event actor/role/object/version/action/outcome/time/correlation, metadata tối thiểu; timeline distinguish pending/success/fail. Audit bắt buộc phải cùng transaction, append lỗi thì rollback; correction new event. Exception log failure/tamper alert; không sửa gốc. Post audit scoped. Rules BR14-01. Perm audit.append.service/read.scoped. Security no OTP/token/private key/raw docs, PII minimization/retention. Dep M01/M03/F09-01/F12-03. Screen Envelope Activity, Admin audit.

## Stable acceptance criteria
| AC ID | Kết quả cần quan sát | Phạm vi |
|---|---|---|
| AC-F14-01-01 | view/approve/sign/decline/revoke trace đúng actor; failed not success; org B cannot view A; no secrets. | P0 slice; phase expanded AC review |

Before code: reviewer confirms exact sub-scope/AC phase, dependency closure, D02 proof and D03/D04 specs.

## F14-01 — Slice S01 account audit support (full S07 later)
PARTIAL_S01_SUPPORT. See scope above. Own append-only audit capability, apps/api/src/modules/audit/ narrow append accepting caller transaction. Active ops.audit_events only (schema and [scope](../../system/iam-account-delivery.md)). For register/resend/verification and login/MFA/session lifecycle, append allowed ACCOUNT or SYSTEM scoped minimal actor if authenticated, subject/resource/version/action/outcome/time/correlation; known target email/account is not authenticated actor. Redact credentials/password hash/OTP/nonce/cookie/provisioning URI/real payload. Account verified fact audit-local, no generic outbox subscriber.
Committed activation and sensitive auth mutation audit must be atomic with relevant successful business state; on any required audit persistence failure fail closed/rollback, no fake success. Denied attempts may be safe minimal audit records with durable counter updates, never mislabel failed outcome. Separate technical operational logs from audit and signing evidence, no cryptographic immutability or trustless storage claim. No audit admin read/timeline/export API/UI until scoped feature activated. Full requirements and P07 remain future.

**Boundary:** The above S01 enabling subset remains current; the following full-feature behavior applies only on S07 activation.

## Later-slice logical implementation context

### Intent and acceptance linkage
- Capability: Record audit business facts and query/export scoped timeline.

### Decision logic and guard
Use actor identity from authenticated session/service and explicit workspace or ACCOUNT scope; ownership and authorized audit-read before data exposure. Log reason, target, correlation/time/result; no raw OTP/tokens/private key/document content.

### Request, state and data flow
1. Resolve actor, authoritative resource version/state, permission and scope from server; validate inputs and relevant current policy (not UI authority).
2. Write relevant business event in same atomic transition as fact; technical diagnostics and delivery attempts are distinct. Preserve committed facts on rollback/restore and append correction where needed; no trustless/immutable against privileged DB claim.
3. Show only authorized timeline subset and safe statuses; independently correlate signer revision and event, never use arbitrary email as authority. S01 account audit support already specified separately.
4. Failure path must not publish a transition or expose forbidden resource facts; show bounded safe result. Evaluate stale inputs explicitly. Verify exact state/effect inside relevant owner boundary.

### Failure/edge verification and user story
Event absent after failed transaction, committed fact present once; cross-tenant export denied; sanitized audit no secrets; restore test cannot silently resurrect already used authorization.

## F14-01 — Slice S01 supporting tasks
- T-F14-01-S01-01: Inspect/reuse actual safe audit append; enforce schema scope/redaction and caller transaction for F01-01/02/04. Proposed path apps/api/src/modules/audit/.
- T-F14-01-S01-02: Run actual synthetic DB tests of successful verified fact, wrong-proof/failed login/outcome, rollback/no ghost audit; inspect logs/rows for secret absence. Link evidence to primary F01 tests. Full signing timeline/export/retention and AC remain later S07, not complete.

## Slice S07 activation and implementation sequence (proposed, NOT_RUN)
**Gate:** P07; **AC:** AC-F14-01-01. No implementation until prerequisite minimum capabilities and mandatory PoC evidence.

| Task | Target / observable result | Verification |
|---|---|---|
| F14-01-A | Inspect actual source, current scope/permissions, compare dependencies; record P07 proof and selected logical design. | Reconciled plan/paths, no future physical contracts. |
| F14-01-B | Record audit business facts and query/export scoped timeline. Freeze only needed current-slice contracts and add owner guard/command. | Real positive and denial/validation test per technical spec. |
| F14-01-C | Implement transaction/state transitions and relevant integrations; validate fault/retry/revocation behavior without speculative infrastructure. | Event absent after failed transaction, committed fact present once; cross-tenant export denied; sanitized audit no secrets; restore test cannot silently resurrect already used authorization. |
| F14-01-D | Wire only applicable approved UI/real API or worker boundary; demonstrate expected state/errors and update docs from actual code. | AC-F14-01-01; actual integration and browser/technical evidence, no mock completion. |

## Giao diện

<!-- BEGIN SCREEN CONTEXT -->
| Màn hình | Route | Operation thuộc vùng | Thiết kế |
| --- | --- | --- | --- |
| [Screen S29 · Evidence & audit](../../screens/S29_evidence-audit/spec.md) | /w/:workspaceId/envelopes/:envelopeId/evidence | Chưa mở | NOT_DESIGNED |
| [Screen S19 · Envelope detail](../../screens/S19_envelope-detail/spec.md) | /w/:workspaceId/envelopes/:envelopeId | Chưa mở | NOT_DESIGNED |
<!-- END SCREEN CONTEXT -->

## Ca kiểm thử

Feature đầy đủ chưa chạy. Xét riêng phần hỗ trợ Slice S01. [AC](#stable-acceptance-criteria), [kịch bản](#kịch-bản-nghiệp-vụ) and [security invariants](../../system/security-invariants.md).

### Kiểm thử theo quyết định · NOT_RUN

TC-F14-01-01 → AC-F14-01-01 · fixture tổng hợp. Gây lỗi ghi audit khi approve trong A, kiểm DB không có approval hoặc success, B không đọc được timeline A. Khi retry thành công kiểm đúng một fact và không có token.

### F14-01 — Slice S01 support · [phạm vi đã chạy](../../journals/2026-12-25-s01-registration.md#f01-01-be)
| Test | Expected | AC/gate |
|---|---|---|
| TC-F14-01-S01-01 | Registration/account verified/auth/session facts use correct scope, actual outcome/correlation, no false actor; failed action not success. Rollback leaves no success fact. | AC-F14-01-01 subset, P01b/c |
| TC-F14-01-S01-02 | Inspect event projection and redacted logs: no raw secret/hash/cookie/OTP/password/provisioning URI; wrong workspace scope rejected. | AC-F14-01-01 subset, P01a/b/c |
| S07 future | Full scoped signing evidence/timeline, verify tenant B cannot read A; no secret exposure. | AC-F14-01-01, P07 NOT_RUN |
TC-F14-01-S01-03 → AC-F14-01-01 subset. Inject M14 append failure at mail claim and settlement separately. Check the first failure prevents SMTP and the second preserves the pending fence for reconciliation. Verify SERVICE actor and PENDING/SUCCESS/FAILED/UNKNOWN facts in PG with no OTP. [Observed gap](../../system/implementation-status.md#chênh-lệch-khi-rà-soát-source-s01).

Run as assertions within F01 actual integration tests; no new audit UI just for demo.
