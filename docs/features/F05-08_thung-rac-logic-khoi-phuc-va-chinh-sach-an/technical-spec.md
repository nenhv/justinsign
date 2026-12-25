# F05-08 — Thùng rác logic, khôi phục và chính sách ẩn

<!-- BEGIN FEATURE CONTEXT -->
Rank 72 · M05 Document Management · P1 · Slice S09 · [LOGICAL](../../system/implementation-status.md#design-readiness)

- Phụ thuộc F05-05, F06-05, F09-03, F14-03 · [gate](../../system/vertical-slices.md) P09 · [support](../../system/dependency-graph.md) —
- [BR](../../system/business-rules.md) BR-03, BR-05, BR-25, BR-38 · [Security](../../system/security-invariants.md) SEC-02, SEC-03, SEC-10, SEC-13 · [quyền](../../system/permissions.md) · [WF-35](../../flows/WF-35_report-export-archive-retention.md)
- [Mô hình logic](../../system/domain-model.md#logical-erd) · BE dự kiến apps/api/src/modules/documents/. Chưa mở DDL, HTTP mới hoặc code cho toàn feature.
<!-- END FEATURE CONTEXT -->

## Quyết định nghiệp vụ

- Chủ thể và quyền: Chủ tài nguyên hoặc người quản lý có quyền trash/restore tương ứng. Ẩn cá nhân chỉ thuộc người thao tác.
- Lệnh và dữ liệu: M05 · `trashDocument` và `restoreDocument` dùng revision và tham chiếu hiện hành. M06 giữ trạng thái envelope, M14 quản lý hold.
- Chuyển trạng thái: Tài liệu đủ điều kiện → thùng rác logic → phục hồi theo ACL hiện hành. Bản hoàn tất cần giữ chỉ ẩn theo cá nhân.
- Từ chối: Không dùng trash để void, purge hoặc hồi sinh grant cũ.
- Cần chốt: Điều kiện giữ và dọn tài nguyên hết hạn theo F14-05.

## Kịch bản nghiệp vụ

- Phase: P1. Actor: resource owner/authorized archive manager.
- Main: soft-delete draft/không active, move recycle bin, restore; archive không là xóa; completed file chỉ ẩn trong view cá nhân nếu còn evidence/legal hold chính sách; hard purge qua F14-05. Alt archive; exc active envelope, shared reference, access revoke.
- Perm/security: document.trash/restore, envelope.trash theo scope; delete không void/thu hồi chữ ký; không phục hồi quyền đã revoke.
- Dependencies: F05-05, F06-05, F09-03, F14-03. Screen: S11, S14, S44. Workflow: WF-35.


- Source: DS-TRASH, DS-PURGE.

## Stable acceptance criteria
| AC ID | Kết quả cần quan sát | Phạm vi |
|---|---|---|
| AC-F05-08-01 | trash không làm đổi envelope status; restore giữ version cũ và ACL hiện hành; file signed pinned không mất; person B không thấy thùng rác A. | P1 proposed |

## Backend logical implementation (activation-gated)

1. **Trash action.** Resolve authorized owner/manager and current resource; distinguish archive, personal hide and logical trash. Draft/nonactive unreferenced resource eligible for soft-trash only. Active envelope trash command rejects with explicit cancel/void flow owned by F09-03 (never silently void), completed/held signed envelope personal view-hide only; never erase evidence, signature, trusted revision or recipient access.
2. **Restore.** Lock resource/actor and expected revision; validate existing current workspace, membership and ownership/current ACL, retention constraints; atomically transition visibility/lifecycle and append audit. Restore does not create new version, resend envelope, restart terminal routing or reactivate any revoked grant. Trash/personal view filter always scoped, hidden marker query does not imply access to resource. Physical purge exclusively F14-05 policy and explicit proof.
3. **Data/edge.** Reuse lifecycle state for eligible drafts; personal hide marker only if needed for separate per-user view, not duplicate Document/Envelope tables or moved bytes. Concurrent send/trash denied by canonical state/revision lock, storage unavailable no partial transition, wrong scope safe denial. Logical visibility not retention.
4. **AC-F05-08-01 fixture (NOT_RUN).** Draft trash+restore retains original version, signed/completed hide does not affect B recipient or signature; active envelope trash doesn't change routing status, held artifact intact; user B cannot see A trash, revoked grant remains denied after restore.
Product reference: [DocuSign restore deleted envelope](https://support.docusign.com/s/document-item?_LANG=enus&bundleId=oeq1643226594604&language=en_US&topicId=wad1578456427517.html). TrustSign intentionally separates cancellation from hide/trash rather than importing provider deletion behavior.

## Giao diện

<!-- BEGIN SCREEN CONTEXT -->
| Màn hình | Route | Operation thuộc vùng | Thiết kế |
| --- | --- | --- | --- |
| [Screen S11 · Kho tài liệu](../../screens/S11_kho-tai-lieu/spec.md) | /w/:workspaceId/documents | Chưa mở | NOT_DESIGNED |
| [Screen S14 · Envelope list](../../screens/S14_envelope-list/spec.md) | /w/:workspaceId/envelopes | Chưa mở | NOT_DESIGNED |
| [Screen S44 · Retention, trust & workspace policy](../../screens/S44_retention-trust-workspace-policy/spec.md) | /w/:workspaceId/settings/policies | Chưa mở | NOT_DESIGNED |
<!-- END SCREEN CONTEXT -->

## Ca kiểm thử

### Kiểm chứng theo tình huống

TC-F05-08-01 → AC-F05-08-01 · NOT_RUN. A đưa tài liệu chưa tham chiếu vào thùng rác. Thu hồi grant B rồi restore bằng A. So DB và API thấy version không đổi, B không thấy thùng rác A và vẫn bị từ chối đọc.
