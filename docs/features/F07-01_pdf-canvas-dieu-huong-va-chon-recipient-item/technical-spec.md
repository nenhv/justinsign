# F07-01 — PDF Canvas, điều hướng và chọn recipient/item

<!-- BEGIN FEATURE CONTEXT -->
Rank 14 · M07 Document Editor · P0 · Slice S04 · [DETAILED](../../system/implementation-status.md#design-readiness)

- Phụ thuộc F05-03, F06-01 · [gate](../../system/vertical-slices.md) P04 · [support](../../system/dependency-graph.md) —
- [BR](../../system/business-rules.md) BR-06, BR-07, BR07-01, BR05-03 · [Security](../../system/security-invariants.md) SEC-02, SEC-03, SEC-04, SEC-10 · [quyền](../../system/permissions.md) · [WF-07](../../flows/WF-07_recipient-field-m06-m07.md)
- [Mô hình logic](../../system/domain-model.md#logical-erd) · BE dự kiến apps/api/src/modules/envelope/editor/. Chưa mở DDL, HTTP mới hoặc code cho toàn feature.
<!-- END FEATURE CONTEXT -->

## Quyết định nghiệp vụ

- Chủ thể và quyền: Sender có ENV_EDIT và quyền xem đúng nguồn M05, TMP_EDIT chỉ ở chế độ mẫu M08 về sau.
- Lệnh và dữ liệu: M07 · `selectEditorPage` là thao tác UI trên item, page và recipient. Dùng lại phép đọc DRAFT M06 và DocumentVersion M05, không mở API riêng cho zoom.
- Chuyển trạng thái: Đổi lựa chọn → bỏ kết quả render cũ → dựng trang và overlay đúng item. Tọa độ chuẩn hóa CropBox của trang vật lý đánh số từ 1. Không khóa DB hoặc ghi revision.
- Từ chối: Không đặt field khi tải sai version, mất quyền hay chưa xác định được phép biến đổi do rotation.
- Cần chốt: Sai số cho phép khi kiểm roundtrip và giới hạn số trang render đồng thời ở P04.

## Kịch bản nghiệp vụ

- Mô tả/giá trị: Sender đặt trường vào đúng trang/tài liệu và người nhận trong bố cục tập trung.
- Actor/quyền: MEMBER/SENDER ENV_EDIT draft hoặc TMP_EDIT draft. Pre: items available, recipient/role slot tồn tại.
- Main: mở editor full-screen top bar → chọn item/tab, page thumbnail, zoom, recipient selector/màu → overlay gồm fields đúng item/page/recipient → dùng scroll/search page. Alt: keyboard/page navigation, fit-width; preview đọc mobile. Exception: render file lỗi, version/snapshot mất quyền, item stale; không cho thao tác geometry sai; báo reload.
- Post: view state không đổi nội dung PDF; selection chỉ UI. BR07-01, BR05-03; security: viewer bytes tenant-scoped, không dùng PDF version latest ngoài snapshot, lazy render để chống resource abuse.
- Dep F06-01/02, F05-03;

## Stable acceptance criteria
| AC ID | Kết quả cần quan sát | Phạm vi |
|---|---|---|
| AC-F07-01-01 | switch item không hiển thị field item trước; zoom/rotation roundtrip geometry đúng; không đọc doc ngoài scope; keyboard select page/field có focus rõ. | P0 slice; phase expanded AC review |

## Logical implementation context

### Intent and acceptance linkage
- Capability: Render pinned draft item, choose page/recipient and navigate viewer.

### Decision logic and guard
Require draft edit or allowed preview access; load exact item/version bytes and page box/rotation. Fields for current envelope/item/page only. View state is not write authorization.

### Request, state and data flow
1. Resolve actor, authoritative resource version/state, permission and scope from server; validate inputs and relevant current policy (not UI authority).
2. Client transforms visible canvas from canonical physical one-based page/CropBox-normalized coordinates; zoom/scroll/rotation do not alter stored values. Virtualize bounded pages, check render errors before editing. UI-only selection does not commit.
3. Sender editor toolbar, pages and assigned recipient visible; loading/error/empty and keyboard access. Unrenderable/stale PDF disables placement and asks reload, no default page guess.
4. Failure path must not publish a transition or expose forbidden resource facts; show bounded safe result. Evaluate stale inputs explicitly. Verify exact state/effect inside relevant owner boundary.

### Failure/edge verification and user story
Render cropped/rotated synthetic page, zoom then choose item/recipient; same field geometry and source digest; stale/denied item does not show another document; keyboard page navigation.


## Slice S04 activation and implementation sequence (proposed, NOT_RUN)
**Gate:** P04; **AC:** AC-F07-01-01. No implementation until prerequisite minimum capabilities and mandatory PoC evidence.

| Task | Target / observable result | Verification |
|---|---|---|
| F07-01-A | Inspect actual source, current scope/permissions, compare dependencies; record P04 proof and selected logical design. | Reconciled plan/paths, no future physical contracts. |
| F07-01-B | Render pinned draft item, choose page/recipient and navigate viewer. Freeze only needed current-slice contracts and add owner guard/command. | Real positive and denial/validation test per technical spec. |
| F07-01-C | Implement transaction/state transitions and relevant integrations; validate fault/retry/revocation behavior without speculative infrastructure. | Render cropped/rotated synthetic page, zoom then choose item/recipient; same field geometry and source digest; stale/denied item does not show another document; keyboard page navigation. |
| F07-01-D | Wire only applicable approved UI/real API or worker boundary; demonstrate expected state/errors and update docs from actual code. | AC-F07-01-01; actual integration and browser/technical evidence, no mock completion. |

## Giao diện

<!-- BEGIN SCREEN CONTEXT -->
| Màn hình | Route | Operation thuộc vùng | Thiết kế |
| --- | --- | --- | --- |
| [Screen S17 · Field editor](../../screens/S17_field-editor/spec.md) | /w/:workspaceId/envelopes/:envelopeId/edit/fields | Chưa mở | NOT_DESIGNED |
<!-- END SCREEN CONTEXT -->

## Ca kiểm thử

### Kiểm chứng theo tình huống

TC-F07-01-01 → AC-F07-01-01 · NOT_RUN. Dùng PDF hai trang có CropBox lệch gốc, trang 2 xoay 90°. Thử zoom rồi chọn trang bằng bàn phím. So tọa độ qua phép biến đổi nghịch và kiểm tay focus khi duyệt UI. Đối chiếu revision không thay đổi.
