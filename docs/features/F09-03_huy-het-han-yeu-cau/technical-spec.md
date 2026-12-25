# F09-03 — Hủy, hết hạn yêu cầu

<!-- BEGIN FEATURE CONTEXT -->
Rank 22 · M09 Signing Workflow · P0 · Slice S04 · [DETAILED](../../system/implementation-status.md#design-readiness)

- Phụ thuộc F09-01 · [gate](../../system/vertical-slices.md) P04, P06 (actual signing integration) · [support](../../system/dependency-graph.md) cancel_expiry_guard, signing_event_delivery
- [BR](../../system/business-rules.md) BR-15, BR-18, BR09-03 · [Security](../../system/security-invariants.md) SEC-02, SEC-04, SEC-05, SEC-08, SEC-10, SEC-11 · [quyền](../../system/permissions.md) · [WF-14](../../flows/WF-14_huy-yeu-cau-m09.md), [WF-15](../../flows/WF-15_het-han-m09-m18.md)
- [Mô hình logic](../../system/domain-model.md#logical-erd) · BE dự kiến apps/api/src/modules/signing/workflow/. Chưa mở DDL, HTTP mới hoặc code cho toàn feature.
<!-- END FEATURE CONTEXT -->

## Quyết định nghiệp vụ

- Chủ thể và quyền: SENDER có envelope.cancel hoặc scheduler tin cậy khi tới hạn UTC.
- Lệnh và dữ liệu: M09 · terminateEnvelope(id, epoch, cause) → CANCELLED hoặc EXPIRED cùng epoch mới.
- Chuyển trạng thái: Khóa chung với commit M12, đóng grant/invite, audit và enqueue notice. Giữ revision đã commit, cách ly candidate muộn.
- Từ chối: Sau COMPLETED không hủy. Expiry kiểm lại khi commit kể cả scheduler trễ.
- Cần chốt: Quy tắc chọn lý do hiển thị khi hủy đồng thời chạm hạn.

## Kịch bản nghiệp vụ

**Phạm vi** · P0 backend cancel/expiry blocking new actions, reconcile pending result; scheduler/reminder convenience P1.

M09. Value: dừng workflow hết hiệu lực. Actor SENDER/SYSTEM; pre SENT/IN_PROGRESS, actor approved. Main: sender xác nhận cancel hoặc scheduler nhận expiry; atomic terminal state CANCELLED/EXPIRED; revoke invite/intent action; audit/notify. Alt: repeat trả cùng state. Exception đã COMPLETED không cancel; in-flight sign race chỉ commit/terminate nào thắng được áp dụng. Post: không action mới, giữ history/partial PDF. Rules BR09-03. Perm envelope.cancel/trusted scheduler. Security server time & check at commit. Dep F09-01, M18 hỗ trợ thông báo. Kiểm race với F12-03 tại Slice S06. Screen Envelope detail, Portal terminal.

## Stable acceptance criteria
| AC ID | Kết quả cần quan sát | Phạm vi |
|---|---|---|
| AC-F09-03-01 | cancel trước commit làm commit fail; sau COMPLETED không hủy; expired link không ký được kể cả scheduler chưa chạy. | P0 slice; phase expanded AC review |

## Logical implementation context

### Intent and acceptance linkage
- Capability: Cancel sent envelope or enforce absolute expiry.

### Decision logic and guard
Require sender cancel grant or trusted scheduler trigger; server time and live state determine if nonterminal. Every signing acceptance/commit independently checks expiry; scheduler delay never extends permission.

### Request, state and data flow
1. Resolve actor, authoritative resource version/state, permission and scope from server; validate inputs and relevant current policy (not UI authority).
2. Serialize terminal transition with commit under envelope/head consistency fence; if cancel/expire wins revoke unconsumed invites/intent and prevent publish; if commit already completed before request terminal complete stays. Unknown signing provider outcome quarantined and reconciled, not retried.
3. Require confirmation of cancel, show terminal reason, retain previously committed revision/audit; do not promise recall of bytes already shared. No signed/complete claim from canceled candidate.
4. Failure path must not publish a transition or expose forbidden resource facts; show bounded safe result. Evaluate stale inputs explicitly. Verify exact state/effect inside relevant owner boundary.

### Failure/edge verification and user story
Race cancel before final commit -> no publish; after completion cannot cancel; expired link denied before scheduler runs; restart repeats terminal result without new delivery or deletion.


## Slice S04 activation and implementation sequence (proposed, NOT_RUN)
**Gate:** P04; **AC:** AC-F09-03-01. No implementation until prerequisite minimum capabilities and mandatory PoC evidence.

| Task | Target / observable result | Verification |
|---|---|---|
| F09-03-A | Inspect actual source, current scope/permissions, compare dependencies; record P04 proof and selected logical design. | Reconciled plan/paths, no future physical contracts. |
| F09-03-B | Cancel sent envelope or enforce absolute expiry. Freeze only needed current-slice contracts and add owner guard/command. | Real positive and denial/validation test per technical spec. |
| F09-03-C | Implement transaction/state transitions and relevant integrations; validate fault/retry/revocation behavior without speculative infrastructure. | Race cancel before final commit -> no publish; after completion cannot cancel; expired link denied before scheduler runs; restart repeats terminal result without new delivery or deletion. |
| F09-03-D | Wire only applicable approved UI/real API or worker boundary; demonstrate expected state/errors and update docs from actual code. | AC-F09-03-01; actual integration and browser/technical evidence, no mock completion. |

## Giao diện

<!-- BEGIN SCREEN CONTEXT -->
| Màn hình | Route | Operation thuộc vùng | Thiết kế |
| --- | --- | --- | --- |
| [Screen S19 · Envelope detail](../../screens/S19_envelope-detail/spec.md) | /w/:workspaceId/envelopes/:envelopeId | Chưa mở | NOT_DESIGNED |
| [Screen S25 · Recipient result](../../screens/S25_recipient-result/spec.md) | /sign/:assignmentId/result | Chưa mở | NOT_DESIGNED |
<!-- END SCREEN CONTEXT -->

## Ca kiểm thử

### Kiểm thử theo quyết định · NOT_RUN

TC-F09-03-01 → AC-F09-03-01 · fixture tổng hợp. Đặt R2 riêng ở bước verify, hủy trước CAS. Kiểm trạng thái và object store còn R1, R2 không publish, không thêm action SIGNED.
