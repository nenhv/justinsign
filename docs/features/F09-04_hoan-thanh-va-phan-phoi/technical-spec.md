# F09-04 — Hoàn thành và phân phối

<!-- BEGIN FEATURE CONTEXT -->
Rank 35 · M09 Signing Workflow · P0 · Slice S06 · [DETAILED](../../system/implementation-status.md#design-readiness)

- Phụ thuộc F12-03 · [gate](../../system/vertical-slices.md) P06 · [support](../../system/dependency-graph.md) evidence_commit_subset
- [BR](../../system/business-rules.md) BR-14, BR-17, BR-18, BR09-04, BR10-04 · [Security](../../system/security-invariants.md) SEC-02, SEC-04, SEC-05, SEC-08, SEC-10, SEC-11 · [quyền](../../system/permissions.md) · [WF-16](../../flows/WF-16_hoan-tat-envelope-m09-m12-m14-m18.md)
- [Mô hình logic](../../system/domain-model.md#logical-erd) · BE dự kiến apps/api/src/modules/signing/workflow/. Chưa mở DDL, HTTP mới hoặc code cho toàn feature.
<!-- END FEATURE CONTEXT -->

## Quyết định nghiệp vụ

- Chủ thể và quyền: Chỉ Core được finalize. Sender và recipient chỉ đọc kết quả đúng scope.
- Lệnh và dữ liệu: M09 · finalizeEnvelope(snapshot, heads, reports) → manifest M14 và trạng thái tổng.
- Chuyển trạng thái: Kiểm độc lập bytes và availability ngoài transaction. Khóa envelope, kiểm lại heads, quyền và đủ action, ghi manifest tối thiểu + COMPLETED + intent M18 cùng transaction.
- Từ chối: Thiếu evidence, report không khớp context hoặc status chưa rõ thì chặn hoàn tất. Mail lỗi sau commit xử lý riêng.
- Cần chốt: Cửa sổ freshness của report khi finalization bị trì hoãn.

## Kịch bản nghiệp vụ

M09. Value: trạng thái hoàn thành đáng tin. Actor service, Sender/Recipient xem. Pre all required actions committed. Main: verify final artifacts từng item, completion manifest + timeline, commit COMPLETED và publish readonly download, notify riêng. Alt: email retry độc lập. Exception verify fail/thiếu artifact giữ IN_PROGRESS, báo lỗi, retry idempotent. Post final bytes/hash rõ. Rules BR09-04/BR10-04. Perm service.finalize, recipient.read/download scope. Security link download ngắn hạn. Dep F12-03, phần manifest tối thiểu của F14-02 và intent M18. Không đợi export đầy đủ. Screen Completion, Envelope detail.

## Stable acceptance criteria
| AC ID | Kết quả cần quan sát | Phạm vi |
|---|---|---|
| AC-F09-04-01 | thiếu một signature/artifact không COMPLETE; email fail không rollback PDF; retry không nhân bản. | P0 slice; phase expanded AC review |

## Logical implementation context

### Intent and acceptance linkage
- Capability: Finalize only after every required committed result and final artifact verified.

### Decision logic and guard
Read frozen required actions, current head, authenticated independent verifier result bound to exact head bytes/digest and expected-context digest; never trust a signing worker success boolean. Required current policy axes must still pass at finalization; prior signatures current revoked/unknown block P0 completion, no rollback of already committed partial revision. Check all required signers/approvers done; ignore merely prepared, attempted, emailed or unknown jobs.

### Request, state and data flow
1. Resolve actor, authoritative resource version/state, permission and scope from server; validate inputs and relevant current policy (not UI authority).
2. Build/link minimal immutable completion manifest/digest and per-signature revision/cert/evidence facts in S06 before COMPLETED, with atomic finalization status+evidence; richer scoped evidence package/timeline/export S07. pre-publish validate artifact availability; no double finalization. Notification intent/outbox commits with transition; worker delivery after commit in S06 scoped support, mail failure independent.
3. Display signed-by-me vs all complete until last required action; final scoped download only actual COMPLETED artifact; missing/mismatch retains noncomplete error.
4. Failure path must not publish a transition or expose forbidden resource facts; show bounded safe result. Evaluate stale inputs explicitly. Verify exact state/effect inside relevant owner boundary.

### Failure/edge verification and user story
Only A signed -> not complete; missing final bytes or invalid candidate not finalized; retry once after durable commit no duplicated artifact; SMTP failure does not undo final completion.


## Slice S06 activation and implementation sequence (proposed, NOT_RUN)
**Gate:** P06; **AC:** AC-F09-04-01. No implementation until prerequisite minimum capabilities and mandatory PoC evidence.

| Task | Target / observable result | Verification |
|---|---|---|
| F09-04-A | Inspect actual source, current scope/permissions, compare dependencies; record P06 proof and selected logical design. | Reconciled plan/paths, no future physical contracts. |
| F09-04-B | Finalize only after every required committed result and final artifact verified. Freeze only needed current-slice contracts and add owner guard/command. | Real positive and denial/validation test per technical spec. |
| F09-04-C | Implement transaction/state transitions and relevant integrations; validate fault/retry/revocation behavior without speculative infrastructure. | Only A signed -> not complete; missing final bytes or invalid candidate not finalized; retry once after durable commit no duplicated artifact; SMTP failure does not undo final completion. |
| F09-04-D | Wire only applicable approved UI/real API or worker boundary; demonstrate expected state/errors and update docs from actual code. | AC-F09-04-01; actual integration and browser/technical evidence, no mock completion. |

## Giao diện

<!-- BEGIN SCREEN CONTEXT -->
| Màn hình | Route | Operation thuộc vùng | Thiết kế |
| --- | --- | --- | --- |
| [Screen S19 · Envelope detail](../../screens/S19_envelope-detail/spec.md) | /w/:workspaceId/envelopes/:envelopeId | Chưa mở | NOT_DESIGNED |
| [Screen S25 · Recipient result](../../screens/S25_recipient-result/spec.md) | /sign/:assignmentId/result | Chưa mở | NOT_DESIGNED |
| [Screen S29 · Evidence & audit](../../screens/S29_evidence-audit/spec.md) | /w/:workspaceId/envelopes/:envelopeId/evidence | Chưa mở | NOT_DESIGNED |
<!-- END SCREEN CONTEXT -->

## Ca kiểm thử

### Kiểm thử theo quyết định · NOT_RUN

TC-F09-04-01 → AC-F09-04-01 · fixture tổng hợp. A và B đã ký nhưng thiếu report cuối. Gọi finalize rồi kiểm DB chưa COMPLETED. Bổ sung report đúng, làm SMTP lỗi và kiểm chỉ có một manifest bền vững.
