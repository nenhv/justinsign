# F10-06 — Trao đổi comment trên hồ sơ ký

<!-- BEGIN FEATURE CONTEXT -->
Rank 80 · M10 Signing Portal · P1 · Slice S09 · [LOGICAL](../../system/implementation-status.md#design-readiness)

- Phụ thuộc F06-05, F06-09, F10-01, F14-01, F18-03 · [gate](../../system/vertical-slices.md) P09 · [support](../../system/dependency-graph.md) —
- [BR](../../system/business-rules.md) BR-09, BR-10, BR-41 · [Security](../../system/security-invariants.md) SEC-01, SEC-02, SEC-04, SEC-05, SEC-10, SEC-11 · [quyền](../../system/permissions.md) · [WF-09](../../flows/WF-09_ky-mot-nguoi-m09m12.md), [WF-26](../../flows/WF-26_notification-nhac-m18.md)
- [Mô hình logic](../../system/domain-model.md#logical-erd) · BE dự kiến apps/api/src/modules/signing/portal/. Chưa mở DDL, HTTP mới hoặc code cho toàn feature.
<!-- END FEATURE CONTEXT -->

## Quyết định nghiệp vụ

- Chủ thể và quyền: Sender hoặc recipient có quyền đối với revision và audience của thread.
- Lệnh và dữ liệu: M10 · postComment(thread, revision, text) → comment gắn nguồn.
- Chuyển trạng thái: Ghi một lần, resolve chỉ đóng trao đổi. Revision cũ giữ mốc lịch sử.
- Từ chối: Không cho mention vượt ACL hoặc đọc lại sau revoke.
- Cần chốt: Chính sách ẩn nội dung thông báo trên màn hình khóa.

## Kịch bản nghiệp vụ

- Phase: P1 thread đơn giản, P2 contextual page annotations/mentions. Actor: SENDER, authorized recipients.
- Main: comment thread scoped to document/recipient audience, mention permitted user, mark resolved, timestamps/revision ref read-only, mobile notifications; alt private draft comment before send; exc ACL removed, malformed rich text, stale doc → mark context historical.
- Perm/security: comment.read/post according to audience and doc ACL, sanitize XSS, no private mention enumeration, no secret/PII logs, no signature/annotation mutation; comments not signed PDF content unless explicit change/reissue.
- Dependencies: F06-05, F06-09, F10-01, F18-03, F14-01. Screen: S19, S23, S32. Workflow: WF-09, WF-26.


- Source: DS-E (comments), DS-TABREF.

## Stable acceptance criteria
| AC ID | Kết quả cần quan sát | Phạm vi |
|---|---|---|
| AC-F10-06-01 | comment for A to A only, B can't read via API; resolving comment không approve/sign; document change retains association old revision clearly; revoked audience fails next request. | P1 proposed |

## Backend logical implementation (activation-gated)

- **Lệnh:** sender/recipient comment.read/post against exact allowed envelope/item/revision and audience; validate bounded safe text and optional anchor/page/type, no rich HTML script, mention only authorized audience resolved by server without private lookup enumeration. Resolve by scoped allowed author/manager, not signer decision.
- **Durable/guard:** minimal comment/thread and audience references tied to immutable context revision; append comment/audit idempotently, resolve state CAS; revision change marks contextual historical without rewriting comment or signed content. Notify via existing scoped notification mechanism only eligible audiences, do not include private text in generic logs. ACL revoke makes next read/write/package deny even if previously fetched. No workflow advancement/approval/signature.
- **Test / AC-F10-06-01:** A-only comment invisible to B, mention lookup foreign deny, resolution no signature/approval/key invocations; old context retains revision, revoked audience deny next request.

## Giao diện

<!-- BEGIN SCREEN CONTEXT -->
| Màn hình | Route | Operation thuộc vùng | Thiết kế |
| --- | --- | --- | --- |
| [Screen S19 · Envelope detail](../../screens/S19_envelope-detail/spec.md) | /w/:workspaceId/envelopes/:envelopeId | Chưa mở | NOT_DESIGNED |
| [Screen S23 · Signing/approval portal](../../screens/S23_signing-approval-portal/spec.md) | /sign/:assignmentId/review | Chưa mở | NOT_DESIGNED |
| [Screen S32 · Notifications](../../screens/S32_notifications/spec.md) | /w/:workspaceId/notifications | Chưa mở | NOT_DESIGNED |
<!-- END SCREEN CONTEXT -->

## Ca kiểm thử

### Kiểm thử theo quyết định · NOT_RUN

TC-F10-06-01 → AC-F10-06-01 · fixture tổng hợp. A gửi bình luận riêng, B truy cập bằng ID. Kiểm API không lộ nội dung, resolve không thay trạng thái assignment.
