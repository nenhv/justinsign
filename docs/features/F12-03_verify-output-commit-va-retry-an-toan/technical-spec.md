# F12-03 — Verify output, commit và retry an toàn

<!-- BEGIN FEATURE CONTEXT -->
Rank 33 · M12 Digital Signature · P0 · Slice S06 · [DETAILED](../../system/implementation-status.md#design-readiness)

- Phụ thuộc F09-03, F12-02 · [gate](../../system/vertical-slices.md) P06 · [support](../../system/dependency-graph.md) independent_validation_core, cancel_expiry_guard, account_audit_append, evidence_commit_subset
- [BR](../../system/business-rules.md) BR-14, BR-15, BR-17, BR12-03 · [Security](../../system/security-invariants.md) SEC-02, SEC-04, SEC-05, SEC-06, SEC-07, SEC-08, SEC-09, SEC-10, SEC-14 · [quyền](../../system/permissions.md) · [WF-09](../../flows/WF-09_ky-mot-nguoi-m09m12.md), [WF-14](../../flows/WF-14_huy-yeu-cau-m09.md), [WF-16](../../flows/WF-16_hoan-tat-envelope-m09-m12-m14-m18.md)
- [Mô hình logic](../../system/domain-model.md#logical-erd) · BE dự kiến apps/api/src/modules/signing/publication/, Specialized trust/local-analysis boundary: exact existing or proposed path resolved at activation. Chưa mở DDL, HTTP mới hoặc code cho toàn feature.
<!-- END FEATURE CONTEXT -->

## Quyết định nghiệp vụ

- Chủ thể và quyền: Core nhận báo cáo xác thực trực tiếp từ verifier độc lập. Worker không có quyền publish.
- Lệnh và dữ liệu: M12 · commitRevision(job, fence, candidateDigest, contextDigest) → revision đã commit hoặc kết quả đối soát.
- Chuyển trạng thái: Xác nhận readback và verdict trước tx. Khóa envelope/head, kiểm epoch, cert và deadline. CAS revision cùng action M09, audit và evidence M14.
- Từ chối: Thiếu bytes, stale fence, terminal thắng hoặc report sai context thì không tiến head. UNKNOWN chỉ phục hồi từ kết quả bền đúng job.
- Cần chốt: Thời hạn và quyền xử lý candidate cách ly sau mất phản hồi.

## Kịch bản nghiệp vụ

**Phạm vi** · P0 verify candidate, durable commit and reconcile unknown provider result; no duplicate on retries; do not assert exactly-once remote crypto.

M12. Value: không báo ký xong khi artifact lỗi. Actor service; pre candidate with expected intent/cert/revision. Main: verify candidate độc lập, prior signatures và allowed changes; commit revision pointer/signature/recipient SIGNED/evidence/idempotency như business transition; publish nếu commit thắng. Alt reconcile worker timeout; use stored hash/interaction ID before retry. Exception corrupted/missing bytes, stale/cancel/expire race -> quarantine, giữ current revision, status failed. Post COMMITTED nếu output tồn tại/valid, advance F09-01. Rules BR12-03/09-03. Perm service.verify/commit. Security compare-and-swap; no blind crypto retry; no false success. Dep F09-03/F12-02, verifier nội bộ F13-02 và append F14-01. Không cần UI verify hay export timeline để commit. Screen Signing progress/Error.

## Stable acceptance criteria
| AC ID | Kết quả cần quan sát | Phạm vi |
|---|---|---|
| AC-F12-03-01 | fault injection trước/sau storage không COMPLETE thiếu artifact; concurrent commit chỉ một thắng; retry không signature trùng. | P0 slice; phase expanded AC review |

## Logical implementation context

### Intent and acceptance linkage
- Capability: Independently validate candidate, then commit revision/evidence exactly once.

### Decision logic and guard
Candidate bytes present and digest matches, expected consumed authorization bound to single job/fence/head/current envelope/actor/certificate status valid at commit. Core receives authenticated independent validator result bound to exact candidate hash and expected-context hash; worker-provided boolean/report is not authority. Independent verifier from bytes and trust pack must evaluate new and prior signatures/allowed revisions; unknown/nonallowed required current axis not accepted. Missing trusted historical signing-time evidence alone does not prevent a successful internal current-time check, and never becomes proof of historical validity.

### Request, state and data flow
1. Resolve actor, authoritative resource version/state, permission and scope from server; validate inputs and relevant current policy (not UI authority).
2. Storage first durable candidate then Core requests independent validation of exact candidate + frozen preparation context (base/DER/digest/ByteRange/cert/allowed diff); final bytes must match prepared stage outside reserved Contents, prior signature bytes and allowed diff verified. compare-and-swap head + record signature/action/evidence and workflow advance in single transaction under current state. Recheck session/account/assignment/epoch, local cert block, fresh public status and grant expiry; cancellation/expiry/revoke winning before commit closes publication even if the provider already produced a signature. Failed/ambiguous candidate quarantine, reconcile by exact attempt ID/digest, not blind retry. Published pointer never points missing/broken object.
3. Show SIGNED only after verified durable commit; progress/failure idempotent visible. Unknown provider/persistence result stays reconcile state; no complete claim.
4. Failure path must not publish a transition or expose forbidden resource facts; show bounded safe result. Evaluate stale inputs explicitly. Verify exact state/effect inside relevant owner boundary.

### Failure/edge verification and user story
Wrong expected prepared/cert/DER/ByteRange or substituted verification report/candidate hash → no commit. Fault before/after storage/DB: no complete without reachable validated head; concurrent same head one wins; canceled/revoked/expired or invalid output never served; retry committed action returns original evidence; uncertain remote dispatch never repeated on same grant, candidate staged before failed termination CAS remains quarantined.


## Slice S06 activation and implementation sequence (proposed, NOT_RUN)
**Gate:** P06; **AC:** AC-F12-03-01. No implementation until prerequisite minimum capabilities and mandatory PoC evidence.

| Task | Target / observable result | Verification |
|---|---|---|
| F12-03-A | Inspect actual source, current scope/permissions, compare dependencies; record P06 proof and selected logical design. | Reconciled plan/paths, no future physical contracts. |
| F12-03-B | Independently validate candidate, then commit revision/evidence exactly once. Freeze only needed current-slice contracts and add owner guard/command. | Real positive and denial/validation test per technical spec. |
| F12-03-C | Implement transaction/state transitions and relevant integrations; validate fault/retry/revocation behavior without speculative infrastructure. | Wrong expected prepared/cert/DER/ByteRange or substituted verification report/candidate hash → no commit. Fault before/after storage/DB: no complete without reachable validated head; concurrent same head one wins; canceled/revoked/expired or invalid output never served; retry committed action returns original evidence; uncertain remote dispatch never repeated on same grant, candidate staged before failed termination CAS remains quarantined. |
| F12-03-D | Wire only applicable approved UI/real API or worker boundary; demonstrate expected state/errors and update docs from actual code. | AC-F12-03-01; actual integration and browser/technical evidence, no mock completion. |

## Giao diện

<!-- BEGIN SCREEN CONTEXT -->
| Màn hình | Route | Operation thuộc vùng | Thiết kế |
| --- | --- | --- | --- |
| [Screen S24 · Confirm intent & authorization](../../screens/S24_confirm-intent-authorization/spec.md) | /sign/:assignmentId/confirm | Chưa mở | NOT_DESIGNED |
| [Screen S25 · Recipient result](../../screens/S25_recipient-result/spec.md) | /sign/:assignmentId/result | Chưa mở | NOT_DESIGNED |
| [Screen S19 · Envelope detail](../../screens/S19_envelope-detail/spec.md) | /w/:workspaceId/envelopes/:envelopeId | Chưa mở | NOT_DESIGNED |
<!-- END SCREEN CONTEXT -->

## Ca kiểm thử

### Kiểm thử theo quyết định · NOT_RUN

TC-F12-03-01 → AC-F12-03-01 · fixture tổng hợp. Chèn lỗi ghi evidence sau CAS. Kiểm rollback head và SIGNED, retry bằng cùng candidate đã xác minh, đếm một revision và không tăng key calls.
