# F09-05 — Vai trò recipient mở rộng: CC, cần xem, điền/điều phối

<!-- BEGIN FEATURE CONTEXT -->
Rank 64 · M09 Signing Workflow · P1 · Slice S09 · [LOGICAL](../../system/implementation-status.md#design-readiness)

- Phụ thuộc F06-02, F06-09, F09-01, F09-02, F10-01, F14-01 · [gate](../../system/vertical-slices.md) P09 · [support](../../system/dependency-graph.md) —
- [BR](../../system/business-rules.md) BR-08, BR-13, BR-15, BR-31, BR-34 · [Security](../../system/security-invariants.md) SEC-02, SEC-04, SEC-05, SEC-08, SEC-10, SEC-11 · [quyền](../../system/permissions.md) · [WF-33](../../flows/WF-33_advanced-route.md), [WF-08](../../flows/WF-08_phe-duyet-m09-m10.md)
- [Mô hình logic](../../system/domain-model.md#logical-erd) · BE dự kiến apps/api/src/modules/signing/workflow/. Chưa mở DDL, HTTP mới hoặc code cho toàn feature.
<!-- END FEATURE CONTEXT -->

## Quyết định nghiệp vụ

- Chủ thể và quyền: Sender phân quyền từng slot. CC chỉ đọc phần được cấp, người cần xem chỉ ACK đúng lượt.
- Lệnh và dữ liệu: M09 · acknowledgeView(assignment, item, epoch) → dấu xác nhận theo role.
- Chuyển trạng thái: ACK hợp lệ mở điều kiện required view. CC chưa mở không giữ bước.
- Từ chối: Manager không được tự lấp slot trái policy hoặc thay người đã ký.
- Cần chốt: Ma trận scope cho vai trò manager P2.

## Kịch bản nghiệp vụ

- Phase: P1 CC, needs-view/ack, approver; P2 agent/editor/intermediary có scope route assignment; không cho vai trò admin trong workflow thấy mọi docs mặc định.
- Actor: SENDER/authorized recipient. Main: define capabilities SIGNER/APPROVER/NEEDS_VIEW/CC/PREFILL_OR_RECIPIENT_MANAGER, mỗi vai trò và gate done riêng; CC nonblocking, view acknowledgment optional blocking, editor chỉ đề xuất chỉnh qua F06-08, route manager điền người nhận future slot sau confirm; alt basic signer; exc forbidden scope/role assignment, holder action wrong turn.
- Perm/security: exact route role + doc visibility, CC chỉ được file/metadata cho phép, onboarding account + cert trước signature; admin role không ký thay hay thay recipient đã commit.
- Dependencies: F06-02, F06-09, F09-01, F09-02, F10-01, F14-01. Screen: S16, S43, S19, S23. Workflow: WF-33, WF-08.


- Source: DS-RECIP, DS-RECIPCONCEPT.

## Stable acceptance criteria
| AC ID | Kết quả cần quan sát | Phạm vi |
|---|---|---|
| AC-F09-05-01 | CC không chặn completed; required view chưa ack giữ step; manager không gán mình vượt policy; approval/ack/editor action không tạo CMS; denied files unavailable cả package. | P1 proposed |

## Backend logical implementation (activation-gated)

- **Lệnh:** configure explicit recipient role/capabilities on draft and freeze exact assignment/item visibility: SIGNER via F10-03/F12; APPROVER decision F09-02 only; NEEDS_VIEW explicit ack if required; CC notification/render scoped only, nonblocking; P2 PREFILL/RECIPIENT_MANAGER can propose future slot fill, no already completed slot mutation, sender policy and explicit review F06-08.
- **Durable/guard:** reuse assignment/route and role-specific terminal observation, not distinct tables per role. Scheduler advance only all required current tasks terminal success; CC independent delivery cannot hold envelope COMPLETE; required view missing ACK blocks. Verify account/assignment/time/read grant; field write restricted to role/slot, admin/manager no impersonation, approval/view/management never creates CMS/call key.
- **Test / AC-F09-05-01:** CC mail failure doesn't block completion, required view missing blocks; manager self escalation denied; approval/ack no signature; B scoped docs unavailable via package; race duplicate ACK once. [Vendor recipient taxonomy](https://developers.docusign.com/docs/esign-rest-api/esign101/concepts/recipients/).

## Giao diện

<!-- BEGIN SCREEN CONTEXT -->
| Màn hình | Route | Operation thuộc vùng | Thiết kế |
| --- | --- | --- | --- |
| [Screen S16 · Draft step recipients](../../screens/S16_draft-step-recipients/spec.md) | /w/:workspaceId/envelopes/:envelopeId/edit/recipients | Chưa mở | NOT_DESIGNED |
| [Screen S43 · Advanced routing](../../screens/S43_advanced-routing/spec.md) | /w/:workspaceId/envelopes/:envelopeId/routing | Chưa mở | NOT_DESIGNED |
| [Screen S19 · Envelope detail](../../screens/S19_envelope-detail/spec.md) | /w/:workspaceId/envelopes/:envelopeId | Chưa mở | NOT_DESIGNED |
| [Screen S23 · Signing/approval portal](../../screens/S23_signing-approval-portal/spec.md) | /sign/:assignmentId/review | Chưa mở | NOT_DESIGNED |
<!-- END SCREEN CONTEXT -->

## Ca kiểm thử

### Kiểm thử theo quyết định · NOT_RUN

TC-F09-05-01 → AC-F09-05-01 · fixture tổng hợp. Đặt CC và một required view. Thử ACK từ CC rồi từ viewer. Kiểm timeline chỉ tiến sau viewer và không sinh CMS.
