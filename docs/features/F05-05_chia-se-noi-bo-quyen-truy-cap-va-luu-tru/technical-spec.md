# F05-05 — Chia sẻ nội bộ, quyền truy cập và lưu trữ

<!-- BEGIN FEATURE CONTEXT -->
Rank 51 · M05 Document Management · P1 · Slice S09 · [LOGICAL](../../system/implementation-status.md#design-readiness)

- Phụ thuộc F05-01, F03-04 · [gate](../../system/vertical-slices.md) P09 · [support](../../system/dependency-graph.md) —
- [BR](../../system/business-rules.md) BR-03, BR-25, BR05-03, BR05-04 · [Security](../../system/security-invariants.md) SEC-02, SEC-03, SEC-10, SEC-13 · [quyền](../../system/permissions.md) · [WF-28](../../flows/WF-28_dashboard-quyen-truy-cap-va-tim-kiem-m03-m04-m05-m17.md)
- [Mô hình logic](../../system/domain-model.md#logical-erd) · BE dự kiến apps/api/src/modules/documents/. Chưa mở DDL, HTTP mới hoặc code cho toàn feature.
<!-- END FEATURE CONTEXT -->

## Quyết định nghiệp vụ

- Chủ thể và quyền: DOC_SHARE cho thay quyền, DOC_ARCHIVE cho lưu trữ. Đích grant là thành viên cùng workspace còn hiệu lực.
- Lệnh và dữ liệu: M05 · `archiveDocument` đổi vòng đời Document. Grant và revoke đi qua M03 F03-04, không tạo ACL thứ hai.
- Chuyển trạng thái: Đổi trạng thái active ↔ archived theo revision, ghi audit và làm mới danh sách. Không chuyển trạng thái snapshot M06.
- Từ chối: Không cấp quyền vượt scope của người cấp. Archive không cho phép xóa version đã gửi.
- Cần chốt: Quyền đọc tài liệu ở archive và thời hạn giữ trước purge.

## Kịch bản nghiệp vụ

**Phạm vi** · Backend ACL core P0 via F03-04; archive/restore and advanced grant management P1/P2.

- Mô tả/giá trị: Owner kiểm soát ai được đọc/gửi tài liệu để tránh rò dữ liệu và giữ lịch sử.
- Actor/quyền: DOC_SHARE hoặc DOC_ARCHIVE; ORG_ADMIN chỉ theo policy explicit. Pre: document tồn tại trong active workspace.
- Main: mở access dialog → cấp/thu hồi grant member workspace (read/send/edit theo policy) → xác nhận; archive tài liệu khỏi active list, hiện ở archived. Alt: restore; tài liệu đang trong workflow thì archive vẫn bảo toàn evidence. Exception: grant user tenant khác, tự mở rộng quyền, xóa tài liệu referenced: từ chối; quyền bị revoke giữa thao tác → reload.
- Post: ACL thay đổi có audit, query cache/index gate phản ánh ngay; archive không phá snapshot/history. BR05-03–04; security: deny default, cannot grant beyond own authorized scope, URL expiry, separate invitation recipient.
- Dep F05-01, cần tái sử dụng owner ACL F03-04 của M03 và audit M14; access panel/archived.

## Stable acceptance criteria
| AC ID | Kết quả cần quan sát | Phạm vi |
|---|---|---|
| AC-F05-05-01 | grant user A truy cập được, B không; revoke chặn request mới kể cả truy vấn AI; archive ẩn active nhưng envelope sent tải đúng theo recipient ACL; không hard-delete referenced. OPEN retention xóa vật lý. | P1 proposed |

**Ownership:** F03-04 is sole document authorization/grant/revoke owner; F05-05 composes that service for document UI and archive/restore. No parallel grant table/service; archive is separate from access revocation.

## Backend logical implementation (activation-gated)

1. **Access panel.** Resolve live document owner/explicit share capability; list effective grants from sole F03-04 policy owner. Grant/revoke same-tenant member eligible rights only (read/send/edit within own scope); recheck target active membership, expected grant/resource revision and actor rights under documented lock order. Call F03-04 existing commands and audit, no duplicate ACL or storage controls. Revoke blocks new reads/query/index/AI, no historical envelope snapshot mutation; recipient assignment independent.
2. **Archive/restore.** Authorized DOC_ARCHIVE actor changes active-list lifecycle under current document lock/revision, audit atomically. Check retention/reference/hold and policy; archived resource still may be accessible under existing grant/snapshot but hidden in normal query; restore reauthorizes current actor, leaves immutable versions and only current grants. Archive neither cancels pending envelope nor erases bytes; F05-08 personal/soft-delete distinct, F14-05 physical purge separate approved process.
3. **Data/edge.** Existing Document lifecycle, F03-04 grant and audit; no parallel grant/history/archive-file table. Cross-tenant target, privilege escalation, stale revision or retention conflict denied; storage/audit failure rolls back, no hard delete referenced artifact.
4. **AC-F05-05-01 fixture (NOT_RUN).** Share A only, B denied; revoke new reads and AI even guessed hash; archive removes active list; sent envelope recipient gets exact authorized frozen bytes. Restore does not reactivate revoked grant, signed digest unchanged.

## Giao diện

<!-- BEGIN SCREEN CONTEXT -->
| Màn hình | Route | Operation thuộc vùng | Thiết kế |
| --- | --- | --- | --- |
| [Screen S11 · Kho tài liệu](../../screens/S11_kho-tai-lieu/spec.md) | /w/:workspaceId/documents | Chưa mở | NOT_DESIGNED |
| [Screen S12 · Chi tiết Document](../../screens/S12_chi-tiet-document/spec.md) | /w/:workspaceId/documents/:documentId | Chưa mở | NOT_DESIGNED |
<!-- END SCREEN CONTEXT -->

## Ca kiểm thử

### Kiểm chứng theo tình huống

TC-F05-05-01 → AC-F05-05-01 · NOT_RUN. A cấp B đọc v1 rồi revoke và archive. Qua API kiểm B không truy vấn mới được, danh sách active của A mất tài liệu. Kiểm DB giữ nguyên v1, assignment hợp lệ vẫn xem được snapshot đã gửi.
