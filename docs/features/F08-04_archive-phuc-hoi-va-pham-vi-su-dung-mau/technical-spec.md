# F08-04 — Archive, phục hồi và phạm vi sử dụng mẫu

<!-- BEGIN FEATURE CONTEXT -->
Rank 62 · M08 Template Management · P1 · Slice S09 · [LOGICAL](../../system/implementation-status.md#design-readiness)

- Phụ thuộc F08-01 · [gate](../../system/vertical-slices.md) P09 · [support](../../system/dependency-graph.md) —
- [BR](../../system/business-rules.md) BR-24, BR-25, BR05-03, BR05-04, BR08-02 · [Security](../../system/security-invariants.md) SEC-02, SEC-03, SEC-04, SEC-10 · [quyền](../../system/permissions.md) · [WF-24](../../flows/WF-24_template-m08-m07.md)
- [Mô hình logic](../../system/domain-model.md#logical-erd) · BE dự kiến apps/api/src/modules/template/. Chưa mở DDL, HTTP mới hoặc code cho toàn feature.
<!-- END FEATURE CONTEXT -->

## Quyết định nghiệp vụ

- Chủ thể và quyền: Chủ mẫu hoặc người có TMP_ARCHIVE, đổi phạm vi dùng cần TMP_EDIT phù hợp.
- Lệnh và dữ liệu: M08 · `setTemplateAvailability` nhận template, revision và thay đổi visibility hoặc archive. Trả trạng thái sử dụng có hiệu lực.
- Chuyển trạng thái: Archive và instantiate F08-03 cùng kiểm trạng thái dưới khóa template. Restore không tự cấp lại grant đã thu hồi.
- Từ chối: Không xóa version đang được envelope tham chiếu, không chia sẻ chéo tenant hoặc công khai.
- Cần chốt: Ai có thể duyệt lịch sử và phục hồi bản đã archive khi mất quyền nguồn.

## Kịch bản nghiệp vụ

- Mô tả/giá trị: Quản lý mẫu lỗi thời, ngăn dùng ngoài phạm vi và bảo toàn lịch sử.
- Actor/quyền: owner/authorized TMP_ARCHIVE hoặc TMP_EDIT visibility. Pre: mẫu tồn tại, workspace active.
- Main: chọn private hoặc workspace-authorized use (policy) → archive khỏi active dropdown → restore khi cần; xem versions. Alt: archived vẫn xem history nếu có quyền. Exception: cross-tenant share, hard-delete template đang referenced; từ chối.
- Post: future instantiate bị khóa khi archive, existing envelopes unchanged. Rules BR05-03/04, BR08-02. Security: deny by default, public web templates WON’T, audit grant/archive.
- Dep F08-01–03, M03/M14. [Vùng UI](#giao-diện).

## Stable acceptance criteria
| AC ID | Kết quả cần quan sát | Phạm vi |
|---|---|---|
| AC-F08-04-01 | archive khiến không tạo envelope mới; prior envelope vẫn đọc bản đã pin; restore được khi có quyền; tenant khác không dùng mẫu. | P1 proposed |

## Backend logical implementation (activation-gated)

- **Lệnh:** authorized TMP_ARCHIVE/TMP_EDIT manages visibility private/workspace-allowed and logical archive/restore with expected template revision; check same tenant, owner/status and relevant grant ceiling, no public sharing. Archive hides from active use picks; history only to actor with current access. Restore requires still-authorized usable content policy; no silent access regrant or unarchive via guessed ID.
- **Durable/guard:** state transition in template aggregate (archive tombstone, no duplicate history system), CAS/audit and revoke future instantiate capability immediately. Pinned envelopes remain independent, cannot delete referenced published bytes/version. Recheck actual use guard inside instantiate transaction; archive racing instantiate gives ordered outcome, not post-archive new use.
- **Test / AC-F08-04-01:** archived template cannot instantiate; historical envelope retains prior content; authorized restore re-enables future use subject to policy; cross-tenant and forbidden restore denied; concurrent archive/instantiate no unauthorized clone.

## Giao diện

<!-- BEGIN SCREEN CONTEXT -->
| Màn hình | Route | Operation thuộc vùng | Thiết kế |
| --- | --- | --- | --- |
| [Screen S20 · Template list](../../screens/S20_template-list/spec.md) | /w/:workspaceId/templates | Chưa mở | NOT_DESIGNED |
<!-- END SCREEN CONTEXT -->

## Ca kiểm thử

### Kiểm chứng theo tình huống

TC-F08-04-01 → AC-F08-04-01 · NOT_RUN. Giữ request instantiate trước lock, commit archive rồi thả. API phải từ chối tạo mới. Kiểm DB giữ đủ bản đã pin trong envelope cũ. Thử restore sau revoke, kiểm grant không hồi sinh.
