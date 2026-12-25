# F06-01 — Khởi tạo nháp, chọn tài liệu và thứ tự hiển thị

<!-- BEGIN FEATURE CONTEXT -->
Rank 12 · M06 Envelope Management · P0 · Slice S04 · [DETAILED](../../system/implementation-status.md#design-readiness)

- Phụ thuộc F03-04, F05-01, F05-03, F05-04 · [gate](../../system/vertical-slices.md) P04 · [support](../../system/dependency-graph.md) —
- [BR](../../system/business-rules.md) BR-05, BR-06, BR05-02, BR05-03, BR06-01 · [Security](../../system/security-invariants.md) SEC-02, SEC-04, SEC-08, SEC-10, SEC-11 · [quyền](../../system/permissions.md) · [WF-06](../../flows/WF-06_tao-envelope-nhieu-tai-lieu-m06.md)
- [Mô hình logic](../../system/domain-model.md#logical-erd) · BE dự kiến apps/api/src/modules/envelope/draft/. Chưa mở DDL, HTTP mới hoặc code cho toàn feature.
<!-- END FEATURE CONTEXT -->

## Quyết định nghiệp vụ

- Chủ thể và quyền: Người gửi có ENV_CREATE hoặc ENV_EDIT đúng nháp, quyền đọc và dùng bản M05 để gửi.
- Lệnh và dữ liệu: M06 · `saveDraftItems` nhận tên, item gắn version và revision kỳ vọng nếu đã có nháp. Trả DRAFT, revision mới và định danh version đã pin. P0 chỉ một PDF.
- Chuyển trạng thái: Khóa nháp, kiểm ACL và version AVAILABLE, thêm item hoặc thay tường minh. Cùng commit tăng revision, làm cũ preview, yêu cầu M07 kiểm lại field khi thay nguồn.
- Từ chối: Không cập nhật nháp SENT, không tự nhảy sang phiên bản mới nhất của kho, không để field mồ côi.
- Cần chốt: Chính sách xác nhận loại bỏ hoặc gán lại field khi đổi kích thước trang.

## Kịch bản nghiệp vụ

**Phạm vi** · P0 one immutable PDF snapshot, P1 multi-document envelope with per-item revision/ACL and explicit assignment.

- Mô tả/giá trị: Tạo hồ sơ gửi ký từ một/nhiều version tài liệu, giảm nhầm nội dung.
- Actor/quyền: MEMBER/SENDER ENV_CREATE + DOC_READ + quyền dùng gửi tương ứng. Pre: workspace active, upload hoặc version AVAILABLE.
- Main: tạo draft name → chọn PDF version cụ thể từ library/upload → thêm item/order → lưu; item hiển thị version/hash rút gọn. Alt: chọn version lịch sử được cấp quyền; thay item draft sau cảnh báo sẽ invalid field/preview; remove/reorder trước send. Exception: version mất quyền/archived theo policy, file không available; không thêm; concurrency báo conflict.
- Post: DRAFT và items pinned immutable Version; chưa email, chưa ký. Rules BR05-02–04, BR06-01; security: validate workspace ACL mỗi item; cấm attach UUID resource khác tenant.
- Dep F05-01, F05-03/04, M03. [Vùng UI](#giao-diện).

## Stable acceptance criteria
| AC ID | Kết quả cần quan sát | Phạm vi |
|---|---|---|
| AC-F06-01-01 | S04/P0: 1 PDF/item pin version; v mới kho không đổi draft đã pin; remove item không orphan fields; đổi version yêu cầu revalidate; tenant khác không attach. S09/P1 multi-doc deferred: 2 item có version/order khác rõ. Full AC only after both observations. | P0 slice; phase expanded AC review |

## Logical implementation context

### Intent and acceptance linkage
- Capability: Create/edit a draft and pin permitted document version as an item.

### Decision logic and guard
Require ENV_CREATE/EDIT and authorized document use/read for exact AVAILABLE Version; compare tenant. P0 one PDF, not multi-item bulk. Editing existing draft checks current draft revision and DRAFT state only.

### Request, state and data flow
1. Resolve actor, authoritative resource version/state, permission and scope from server; validate inputs and relevant current policy (not UI authority).
2. Create draft with stable logical item pointing immutable source; no email/signature/consent. Removing or changing item invalidates dependent field definitions/preview after explicit confirmation; revision advances atomically. No source byte mutation.
3. Builder opens real selected version and summary; unavailable/revoked source or stale update shows error, not attach another workspace. Future multiple docs retain logical item distinction.
4. Failure path must not publish a transition or expose forbidden resource facts; show bounded safe result. Evaluate stale inputs explicitly. Verify exact state/effect inside relevant owner boundary.

### Failure/edge verification and user story
Create draft with v1 then publish v2 in repository: draft still pinned v1; guessed other tenant ID denied; stale revision rejected; no invitation or signing job before send.


## Slice S04 activation and implementation sequence (proposed, NOT_RUN)
**Gate:** P04; **AC:** AC-F06-01-01. No implementation until prerequisite minimum capabilities and mandatory PoC evidence.

| Task | Target / observable result | Verification |
|---|---|---|
| F06-01-A | Inspect actual source, current scope/permissions, compare dependencies; record P04 proof and selected logical design. | Reconciled plan/paths, no future physical contracts. |
| F06-01-B | Create/edit a draft and pin permitted document version as an item. Freeze only needed current-slice contracts and add owner guard/command. | Real positive and denial/validation test per technical spec. |
| F06-01-C | Implement transaction/state transitions and relevant integrations; validate fault/retry/revocation behavior without speculative infrastructure. | Create draft with v1 then publish v2 in repository: draft still pinned v1; guessed other tenant ID denied; stale revision rejected; no invitation or signing job before send. |
| F06-01-D | Wire only applicable approved UI/real API or worker boundary; demonstrate expected state/errors and update docs from actual code. | AC-F06-01-01 P0 single-item observation; actual integration and browser/technical evidence, no mock completion. Two-item P1 observation remains NOT_RUN. |

## AC-F06-01-01 observation closure
S04 one PDF/item: prove pinned source version and draft CAS, new library version does not replace pin, remove/re-add/replace item invalidates/revalidates field map, cross-tenant attach denied. Task F06-01-D demonstrates only this selected increment. No multi-item table/endpoint or bulk feature before actual activation. Deferred S09/P1: two authorized distinct pinned source items, stable display order and independent field ownership; mixed tenant denied. Mark partial only until both observations actually pass.

## Giao diện

<!-- BEGIN SCREEN CONTEXT -->
| Màn hình | Route | Operation thuộc vùng | Thiết kế |
| --- | --- | --- | --- |
| [Screen S15 · New/draft step Files](../../screens/S15_new-draft-step-files/spec.md) | /w/:workspaceId/envelopes/:envelopeId/edit/files | Chưa mở | NOT_DESIGNED |
<!-- END SCREEN CONTEXT -->

## Ca kiểm thử

### Activation fixture · NOT_RUN

TC-F06-01-01 → AC-F06-01-01 · P04 · SEC-02/04. Pin A's authorized v1 to a draft. Publish v2 in the library while the draft is open. The item still points to v1. Try an unauthorized replacement, concurrent stale edits and removal with dependent fields. No access through an unrelated tenant, orphan field, silent version change, invite mail or signature. Explicit replacement must revalidate field bindings and permissions before SEND.

### Kiểm chứng theo tình huống

TC-F06-01-02 → AC-F06-01-01 · NOT_RUN. A tạo nháp từ v1 hai trang có field ở trang 2. Thay bằng v2 một trang trong lúc B sửa field. Dùng barrier và kiểm API/DB để loại trừ nháp trỏ v2 vẫn hợp lệ với field trang 2, ít nhất một lệnh phải báo xung đột hoặc yêu cầu sửa.
