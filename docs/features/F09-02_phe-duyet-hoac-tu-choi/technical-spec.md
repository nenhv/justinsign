# F09-02 — Phê duyệt hoặc từ chối

<!-- BEGIN FEATURE CONTEXT -->
Rank 21 · M09 Signing Workflow · P0 · Slice S04 · [DETAILED](../../system/implementation-status.md#design-readiness)

- Phụ thuộc F09-01 · [gate](../../system/vertical-slices.md) P04 · [support](../../system/dependency-graph.md) —
- [BR](../../system/business-rules.md) BR-08, BR-15, BR09-02 · [Security](../../system/security-invariants.md) SEC-02, SEC-04, SEC-05, SEC-08, SEC-10, SEC-11 · [quyền](../../system/permissions.md) · [WF-08](../../flows/WF-08_phe-duyet-m09-m10.md), [WF-13](../../flows/WF-13_tu-choi-ky-m09-m10.md)
- [Mô hình logic](../../system/domain-model.md#logical-erd) · BE dự kiến apps/api/src/modules/signing/workflow/. Chưa mở DDL, HTTP mới hoặc code cho toàn feature.
<!-- END FEATURE CONTEXT -->

## Quyết định nghiệp vụ

- Chủ thể và quyền: APPROVER đang READY được approve. Recipient bắt buộc đủ quyền được decline trên snapshot đã đọc.
- Lệnh và dữ liệu: M09 · decideAssignment(assignment, snapshot, action, reason?) → quyết định và trạng thái envelope.
- Chuyển trạng thái: Khóa envelope và assignment, ghi APPROVED rồi tính lượt hoặc DECLINED và đóng quyền hành động. M14 ghi cùng commit.
- Từ chối: Phiên hết hạn hoặc epoch cũ không tạo quyết định. Không gọi key cho approval.
- Cần chốt: Giới hạn và audience của lý do từ chối.

## Kịch bản nghiệp vụ

**Phạm vi** · Decline P0; explicit approver role P1, approval never CMS/PAdES.

M09. Value: review nghiệp vụ tách chữ ký. Actor APPROVER/RECIPIENT; pre READY và role hợp lệ. Main: review readonly, approve có xác nhận hoặc decline với reason tùy chọn, ghi audit; approve -> APPROVED, decline -> DECLINED envelope và block các bước sau. Alt: thoát review không đổi state. Exception: actor sai role, stale hoặc duplicate bị reject/idempotent. Post: quyết định gắn envelope/version, approve không tạo CMS. Rules BR09-02. Perm recipient.approve/decline scoped. Security version binding, không đưa secret vào reason. Dep F09-01/M14/M10. Screen Approval view, Envelope detail.

## Stable acceptance criteria
| AC ID | Kết quả cần quan sát | Phạm vi |
|---|---|---|
| AC-F09-02-01 | approve không sinh Signature; decline chặn B tiếp theo, không xóa chữ ký A. | P0 slice; phase expanded AC review |

## Logical implementation context

### Intent and acceptance linkage
- Capability: Approve or decline scoped immutable review.

### Decision logic and guard
Require authenticated eligible APPROVER for approve; eligible recipient role for decline, exact assignment/snapshot and live deadline/status. No signature for approval, no hidden field mutation.

### Request, state and data flow
1. Resolve actor, authoritative resource version/state, permission and scope from server; validate inputs and relevant current policy (not UI authority).
2. Commit approval/decline action, audit and routing effect under authoritative workflow lock; decline terminal blocks future actions/authorizations. Preserve existing committed signed revisions. Replay returns established outcome or safe conflict.
3. Review readonly, explicit action and optional reason with redaction policy; stale/terminal denies, do not call crypto for approval.
4. Failure path must not publish a transition or expose forbidden resource facts; show bounded safe result. Evaluate stale inputs explicitly. Verify exact state/effect inside relevant owner boundary.

### Failure/edge verification and user story
Approve authoritatively sets APPROVED only no CMS; decline preceding B closes workflow without deleting A committed revision; wrong role/step denied, repeated action no duplicate.


## Slice S04 activation and implementation sequence (proposed, NOT_RUN)
**Gate:** P04; **AC:** AC-F09-02-01. No implementation until prerequisite minimum capabilities and mandatory PoC evidence.

| Task | Target / observable result | Verification |
|---|---|---|
| F09-02-A | Inspect actual source, current scope/permissions, compare dependencies; record P04 proof and selected logical design. | Reconciled plan/paths, no future physical contracts. |
| F09-02-B | Approve or decline scoped immutable review. Freeze only needed current-slice contracts and add owner guard/command. | Real positive and denial/validation test per technical spec. |
| F09-02-C | Implement transaction/state transitions and relevant integrations; validate fault/retry/revocation behavior without speculative infrastructure. | Approve authoritatively sets APPROVED only no CMS; decline preceding B closes workflow without deleting A committed revision; wrong role/step denied, repeated action no duplicate. |
| F09-02-D | Wire only applicable approved UI/real API or worker boundary; demonstrate expected state/errors and update docs from actual code. | AC-F09-02-01; actual integration and browser/technical evidence, no mock completion. |

## Giao diện

<!-- BEGIN SCREEN CONTEXT -->
| Màn hình | Route | Operation thuộc vùng | Thiết kế |
| --- | --- | --- | --- |
| [Screen S23 · Signing/approval portal](../../screens/S23_signing-approval-portal/spec.md) | /sign/:assignmentId/review | Chưa mở | NOT_DESIGNED |
| [Screen S19 · Envelope detail](../../screens/S19_envelope-detail/spec.md) | /w/:workspaceId/envelopes/:envelopeId | Chưa mở | NOT_DESIGNED |
<!-- END SCREEN CONTEXT -->

## Ca kiểm thử

### Kiểm thử theo quyết định · NOT_RUN

TC-F09-02-01 → AC-F09-02-01 · fixture tổng hợp. A đã ký R1, B decline, C đang chờ. Đối chiếu DB, hash và đếm lần gọi gateway để thấy DECLINED, C bị chặn, R1 nguyên và không có chữ ký mới.
