# F07-04 — Lưu nháp và preview trước gửi

<!-- BEGIN FEATURE CONTEXT -->
Rank 17 · M07 Document Editor · P0 · Slice S04 · [DETAILED](../../system/implementation-status.md#design-readiness)

- Phụ thuộc F06-01, F07-01, F07-02, F07-03 · [gate](../../system/vertical-slices.md) P04 · [support](../../system/dependency-graph.md) —
- [BR](../../system/business-rules.md) BR-06, BR-07, BR07-03, BR06-01 · [Security](../../system/security-invariants.md) SEC-02, SEC-03, SEC-04, SEC-10 · [quyền](../../system/permissions.md) · [WF-07](../../flows/WF-07_recipient-field-m06-m07.md)
- [Mô hình logic](../../system/domain-model.md#logical-erd) · BE dự kiến apps/api/src/modules/envelope/editor/. Chưa mở DDL, HTTP mới hoặc code cho toàn feature.
<!-- END FEATURE CONTEXT -->

## Quyết định nghiệp vụ

- Chủ thể và quyền: Editor có quyền sửa trên nháp hiện hành. Preview chỉ hiển thị vùng được cấp.
- Lệnh và dữ liệu: M07 · `saveDraftFields` nhận tập thay đổi, expected revision và tham chiếu item. Trả revision đã lưu để `previewDraft` đọc lại.
- Chuyển trạng thái: Kiểm toàn bộ field trước commit. M06 CAS nháp cùng thay đổi M07, không tăng revision hai lần. Preview từ bản đã lưu. SEND do F06-04 xử lý riêng.
- Từ chối: Conflict hoặc mất kết nối sau lưu phải đọc lại và đối chiếu trước khi gửi. Không nhận optimistic UI làm bằng chứng lưu.
- Cần chốt: Cách đồng bộ hàng đợi thay đổi khi chuyển từ lưu thủ công sang autosave.

## Kịch bản nghiệp vụ

**Phạm vi** · P0 manual save + draft revision validation; F06-01 is hard; F06-03 advanced send config soft. Autosave and undo advanced P1.

- Mô tả/giá trị: Sender kiểm tra trước khi khóa nội dung; tránh lost edits.
- Actor/quyền: MEMBER/SENDER ENV_EDIT/TMP_EDIT. Pre: draft opened.
- Main: save thủ công (autosave SHOULD) → kiểm tra expected draft revision → ghi field snapshot → hiện saved status → preview theo role + từng item, highlight required/missing → quay về edit hoặc chuyển preflight. Alt: undo local trước save; mobile chỉ preview; nếu autosave có flush mọi pending mutation trước preview. Exception: mạng/offline, conflict tab khác, server reject; hiển thị unsaved, cho reload hoặc giữ local copy; không phát send từ snapshot cũ.
- Post: draft revision persisted nhất quán; preview không phải signed file/không ký mật mã; send là lệnh riêng F06-04. BR06-01, BR07-03; security: expected revision token, no post-send write, preview hợp lệ/không rò cross-tenant.
- Dep F06-01 và F07-01–03. F06-03 chỉ bổ sung settings ở P1.

## Stable acceptance criteria
| AC ID | Kết quả cần quan sát | Phạm vi |
|---|---|---|
| AC-F07-04-01 | save/reload phục hồi đúng field geometry; hai tab cũ không overwrite im lặng; failed save chặn send; preview cho thấy field đúng người/trang; preview không thay hash bản gốc. | P0 slice; phase expanded AC review |

## Logical implementation context

### Intent and acceptance linkage
- Capability: Save latest draft and preview as selected role.

### Decision logic and guard
Require DRAFT, editor permission and expected revision; validate all modified field geometry, item/recipient scope. Preview uses exact saved revision, not unsaved optimistic state.

### Request, state and data flow
1. Resolve actor, authoritative resource version/state, permission and scope from server; validate inputs and relevant current policy (not UI authority).
2. Manual save CAS persists normalized field state + revision; preview generated/loaded from saved snapshot. Network failure keeps local unsaved marker; conflict cannot permit sending previous draft with newer UI. Autosave deferred as feature scope.
3. Show saving/saved/unsaved/conflict/read-only preview; send control routes separate preflight command only. Preview never claims signer intent or final signature.
4. Failure path must not publish a transition or expose forbidden resource facts; show bounded safe result. Evaluate stale inputs explicitly. Verify exact state/effect inside relevant owner boundary.

### Failure/edge verification and user story
Two browser tabs edit same draft -> stale save rejected; offline save not marked saved; preview exact server fields; unsaved changes prevent false send; sent PDF no writable editor.


## Slice S04 activation and implementation sequence (proposed, NOT_RUN)
**Gate:** P04; **AC:** AC-F07-04-01. No implementation until prerequisite minimum capabilities and mandatory PoC evidence.

| Task | Target / observable result | Verification |
|---|---|---|
| F07-04-A | Inspect actual source, current scope/permissions, compare dependencies; record P04 proof and selected logical design. | Reconciled plan/paths, no future physical contracts. |
| F07-04-B | Save latest draft and preview as selected role. Freeze only needed current-slice contracts and add owner guard/command. | Real positive and denial/validation test per technical spec. |
| F07-04-C | Implement transaction/state transitions and relevant integrations; validate fault/retry/revocation behavior without speculative infrastructure. | Two browser tabs edit same draft -> stale save rejected; offline save not marked saved; preview exact server fields; unsaved changes prevent false send; sent PDF no writable editor. |
| F07-04-D | Wire only applicable approved UI/real API or worker boundary; demonstrate expected state/errors and update docs from actual code. | AC-F07-04-01; actual integration and browser/technical evidence, no mock completion. |

## Giao diện

<!-- BEGIN SCREEN CONTEXT -->
| Màn hình | Route | Operation thuộc vùng | Thiết kế |
| --- | --- | --- | --- |
| [Screen S17 · Field editor](../../screens/S17_field-editor/spec.md) | /w/:workspaceId/envelopes/:envelopeId/edit/fields | Chưa mở | NOT_DESIGNED |
| [Screen S18 · Review & send](../../screens/S18_review-send/spec.md) | /w/:workspaceId/envelopes/:envelopeId/review | Chưa mở | NOT_DESIGNED |
<!-- END SCREEN CONTEXT -->

## Ca kiểm thử

### Kiểm chứng theo tình huống

TC-F07-04-01 → AC-F07-04-01 · NOT_RUN. Hai tab cùng revision sửa vị trí cùng field. Chạy hai request đồng thời, đếm ở DB đúng một revision mới. Reload và so preview với vị trí thắng, digest PDF không đổi. Tab thua chưa được SEND bản cũ.
