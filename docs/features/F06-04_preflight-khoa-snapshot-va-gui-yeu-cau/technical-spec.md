# F06-04 — Preflight, khóa snapshot và gửi yêu cầu

<!-- BEGIN FEATURE CONTEXT -->
Rank 18 · M06 Envelope Management · P0 · Slice S04 · [DETAILED](../../system/implementation-status.md#design-readiness)

- Phụ thuộc F06-01, F06-02, F07-01, F07-02, F07-03, F07-04 · [gate](../../system/vertical-slices.md) P04 · [support](../../system/dependency-graph.md) pre_send_snapshot, account_audit_append, signing_event_delivery
- [BR](../../system/business-rules.md) BR-06, BR-07, BR-18, BR05-03, BR06-01, BR06-03, BR06-04, BR07-03, BR07-01 · [Security](../../system/security-invariants.md) SEC-02, SEC-04, SEC-08, SEC-10, SEC-11 · [quyền](../../system/permissions.md) · [WF-07](../../flows/WF-07_recipient-field-m06-m07.md)
- [Mô hình logic](../../system/domain-model.md#logical-erd) · BE dự kiến apps/api/src/modules/envelope/send/. Chưa mở DDL, HTTP mới hoặc code cho toàn feature.
<!-- END FEATURE CONTEXT -->

## Quyết định nghiệp vụ

- Chủ thể và quyền: Người gửi có ENV_SEND và quyền sử dụng từng version đã lưu. Không yêu cầu chứng thư của signer tại SEND.
- Lệnh và dữ liệu: M06 · `sendEnvelope` nhận draft revision đã duyệt và mã yêu cầu, trả Envelope SENT, định danh snapshot và trạng thái xếp hàng. P0 dùng cấu hình tối thiểu đã duyệt, chưa cần toàn bộ F06-03.
- Chuyển trạng thái: Stage R0 ngoài transaction. Khóa và kiểm lại ACL, DRAFT, revision, digest, hạn, route và field. CAS một lần cùng EnvelopeSnapshot, R0 độc lập, lượt đầu M09, grant mời M10, intent M18 và audit M14. Các owner sau chỉ cung cấp phần hỗ trợ Slice S04.
- Từ chối: Nếu trạng thái commit bất định, tra đúng mã yêu cầu và dấu vân tay nội dung trước retry. Không hủy snapshot do SMTP lỗi, không gửi mail trước commit.
- Cần chốt: Cách liên kết bản preflight đã xem với revision và chính xác R0 trong proof P04.

## Kịch bản nghiệp vụ

- Mô tả/giá trị: Chỉ gửi bộ hồ sơ có người nhận, field và version hợp lệ; bằng chứng đồng nhất với nội dung thực sự phát đi.
- Actor/quyền: MEMBER/SENDER ENV_SEND và quyền dùng từng document; Pre: draft saved latest, >=1 signer, upload available, routing/fields/auth hợp lệ. Không buộc signer đã có certificate ở bước send nếu có enrollment trước sign.
- Main: xem summary của document/version, role/order, required fields, expiry/email → preflight server recheck ACL/hash/field → chuẩn bị immutable as-sent PDF/manifest (không ký người dùng) → sender xác nhận → commit SENT and activate first assignment; IN_PROGRESS only after eligible recipient action per state catalog và tạo notification job idempotent → cấp quyền bước đầu. Alt: lỗi preflight quay field/wizard; nhấn send lặp trả result cùng request; email delivery retry độc lập trạng thái business. Exception: stale template/version, unavailable object, conflicting draft, không đủ quyền, gửi sau expiry; không phát nếu commit chưa hoàn thành; lỗi email status cụ thể, không báo gửi thành công email khi chỉ xếp hàng.
- Post: sent snapshot locked, audit sender/time/hash/manifest, route activated, recipient chưa hoàn thành. Rules BR06-01–04, BR07-01–03; security: no post-send edits to content/roles; invite link token scope/expiry M10; not signer intent.
- Dep F06-01/02 và F07-01–04. F06-03 mở rộng settings về sau. Hỗ trợ bởi M09/M10/M14/M18. [Vùng UI](#giao-diện).

## Stable acceptance criteria
| AC ID | Kết quả cần quan sát | Phạm vi |
|---|---|---|
| AC-F06-04-01 | thiếu signer/field bắt buộc không gửi; modified draft after preview cần review lại; hai click tạo 1 envelope send transition; email fail vẫn 1 envelope, retry có log; upload v2 sau send không đổi as-sent version. | P0 slice; phase expanded AC review |

## Logical implementation context

### Intent and acceptance linkage
- Capability: Preflight and SEND exact latest draft.

### Decision logic and guard
Require sender ENV_SEND and all included version rights, DRAFT expected revision, available bytes/digest, valid required fields/role/order/expiry. Do not require cert at send; sign eligibility later. Re-read canonical inputs, no trusting client preflight.

### Request, state and data flow
1. Resolve actor, authoritative resource version/state, permission and scope from server; validate inputs and relevant current policy (not UI authority).
2. Prepare item-specific immutable as-sent R0 PDF with predeclared assigned AcroForm fields and manifest before visible publication. R0 has its own identity and digest and pins the untouched source DocumentVersion ID/hash; two envelopes from one source have independent R0/revision chains. Reject pre-signed/encrypted/XFA/unsupported P0 signing input; never strip existing signatures. Under lock compare revision and authorization then commit frozen snapshot, initial workflow state, first eligible assignment/exact invitation and audit/outbox together. Failure leaves draft or quarantined unreferenced stage; duplicate send returns committed outcome, cannot duplicate invite. S04 minimal delivery worker consumes only scoped committed invite/ready events and is tested in P04 with synthetic Mailpit; mail failure does not undo SEND. Mail attempt separate.
3. Preview shows exact version, routing and field summary; errors point correct step, sent state read-only; distinguish queued vs sent email. Cannot edit content/roles after SEND except later approved correction model.
4. Failure path must not publish a transition or expose forbidden resource facts; show bounded safe result. Evaluate stale inputs explicitly. Verify exact state/effect inside relevant owner boundary.

### Failure/edge verification and user story
Change draft after preflight -> stale rejection; revoke doc ACL -> deny; crash between preparation and commit no active link; retry committed send one snapshot/outbox; non-first recipient cannot act; synthetic invitation delivered only after committed SEND; adding v2 later cannot change pinned source/R0 digest; another envelope from v1 has independent item revision chain.


## Slice S04 activation and implementation sequence (proposed, NOT_RUN)
**Gate:** P04; **AC:** AC-F06-04-01. No implementation until prerequisite minimum capabilities and mandatory PoC evidence.

| Task | Target / observable result | Verification |
|---|---|---|
| F06-04-A | Inspect actual source, current scope/permissions, compare dependencies; record P04 proof and selected logical design. | Reconciled plan/paths, no future physical contracts. |
| F06-04-B | Preflight and SEND exact latest draft. Freeze only needed current-slice contracts and add owner guard/command. | Real positive and denial/validation test per technical spec. |
| F06-04-C | Implement transaction/state transitions and relevant integrations; validate fault/retry/revocation behavior without speculative infrastructure. | Change draft after preflight -> stale rejection; revoke doc ACL -> deny; crash between preparation and commit no active link; retry committed send one snapshot/outbox; non-first recipient cannot act; synthetic invitation delivered only after committed SEND; adding v2 later cannot change pinned source/R0 digest; another envelope from v1 has independent item revision chain. |
| F06-04-D | Wire only applicable approved UI/real API or worker boundary; demonstrate expected state/errors and update docs from actual code. | AC-F06-04-01; actual integration and browser/technical evidence, no mock completion. |

## Giao diện

<!-- BEGIN SCREEN CONTEXT -->
| Màn hình | Route | Operation thuộc vùng | Thiết kế |
| --- | --- | --- | --- |
| [Screen S18 · Review & send](../../screens/S18_review-send/spec.md) | /w/:workspaceId/envelopes/:envelopeId/review | Chưa mở | NOT_DESIGNED |
<!-- END SCREEN CONTEXT -->

## Ca kiểm thử

### Kiểm chứng theo tình huống

TC-F06-04-01 → AC-F06-04-01 · NOT_RUN. A và B là hai signer chưa có cert, thứ tự 1 và 2. Sau preflight nhấn SEND hai lần cùng mã, cho Mailpit ngắt. Đối chiếu API và DB chỉ một snapshot SENT, một R0 và một intent lượt A. B chưa thể ký. Retry không tạo thêm intent.
