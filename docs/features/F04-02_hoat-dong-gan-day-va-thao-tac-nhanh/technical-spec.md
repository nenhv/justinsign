# F04-02 — Hoạt động gần đây và thao tác nhanh

<!-- BEGIN FEATURE CONTEXT -->
Rank 50 · M04 Dashboard & Reports · P1 · Slice S09 · [LOGICAL](../../system/implementation-status.md#design-readiness)

- Phụ thuộc F03-04, F14-01 · [gate](../../system/vertical-slices.md) P09 · [support](../../system/dependency-graph.md) —
- [BR](../../system/business-rules.md) BR-03, BR-17, BR04-03 · [Security](../../system/security-invariants.md) SEC-02, SEC-10, SEC-13 · [quyền](../../system/permissions.md) · [WF-28](../../flows/WF-28_dashboard-quyen-truy-cap-va-tim-kiem-m03-m04-m05-m17.md)
- [Mô hình logic](../../system/domain-model.md#logical-erd) · BE dự kiến apps/api/src/modules/dashboard/. Chưa mở DDL, HTTP mới hoặc code cho toàn feature.
<!-- END FEATURE CONTEXT -->

## Quyết định nghiệp vụ

- Chủ thể và quyền: Actor có scope đọc tài nguyên liên quan. Quick action đòi capability thực tại owner.
- Lệnh và dữ liệu: M04 · recentActivity(cursor) lọc các fact được phép từ M14 theo thời gian và ID, chỉ trả nhãn an toàn.
- Chuyển trạng thái: Đọc không ghi, action chỉ điều hướng tới lệnh thật của owner. Mất quyền ẩn cả tên tài liệu.
- Từ chối: Không tiết lộ security log, subject trái phép hay nội dung đã revoke qua cursor.
- Cần chốt: Chốt loại fact được hiển thị và thời gian lưu của feed.

## Kịch bản nghiệp vụ

- Giá trị: quay lại bản nháp hoặc hành động thường dùng. Actor MEMBER/SENDER. Pre: workspace hợp lệ.
- Main: activity feed select event đã được phép (upload, gửi, người ký hoàn tất, hoàn thành, từ chối/hủy), thời gian, status, tiêu đề tối thiểu; quick action tạo envelope/upload/xác minh dẫn route tương ứng; click hoạt động kiểm quyền tại đích.
- Alternative: no events hiển thị onboarding; giới hạn N bản; filter một vài loại.
- Exception: event được phép trước nhưng ACL bị thu hồi: không hiển thị hoặc chỉ trạng thái không lộ resource theo policy; click lỗi có thông báo/return.
- Post: không thay dữ liệu nếu chỉ xem; thao tác tạo mới nằm module đích. Rules BR04-03 event feed không phải immutable audit toàn hệ thống; không hiển thị IP/token/PII quá mức; quyền kiểm mỗi request. Permission dashboard.activity.read. Security: ACL even for metadata, pagination, freshness. Dependencies M14, F03-04, M05/M06. Screen Dashboard/activity.

## Stable acceptance criteria
| AC ID | Kết quả cần quan sát | Phạm vi |
|---|---|---|
| AC-F04-02-01 | event không có ACL không xuất hiện; quick action tạo yêu cầu chỉ member có quyền dùng được; không hiển thị nội dung log bảo mật hoặc thông tin tenant khác. | P1 proposed |

## Backend logical implementation (activation-gated)

1. **Activity projection.** Authenticated workspace member queries bounded event type/time/page; filter authoritative domain/audit business facts by per-object current ACL before count/list, then map event ID, occurred-at, actor label/status/title minimal fields. Stable descending time+id cursor. Policy denies security log, tokens, IP/PII and stale revoked-resource metadata. If historic event references removed/private target, omit rather than reveal existence.
2. **Quick actions.** Compute eligible navigation/actions from current permission and phase capability. Read feed does not create commands or state. Client selects upload/create/verify route only when actual owner capability exposed; target action always checks own BE permissions/scope. Pure UI shortcut does not need fake action endpoint.
3. **Data/edge.** Reuse append-only audit/business facts and current authorization; no duplicate activity store/materialized timeline before concrete load proof. No user can manipulate audit-backed feed by sending custom events; bounded pagination prevents leakage, source failures do not pretend no events.
4. **AC-F04-02-01 fixture (NOT_RUN).** A sees permitted upload/send/completion event and correct link; revoked ACL hides event immediately; B no tenant A title; security event excluded. Incorrect quick action route still denied at destination.

## Giao diện

<!-- BEGIN SCREEN CONTEXT -->
| Màn hình | Route | Operation thuộc vùng | Thiết kế |
| --- | --- | --- | --- |
| [Screen S06 · Workspace overview](../../screens/S06_workspace-overview/spec.md) | /w/:workspaceId | Chưa mở | NOT_DESIGNED |
<!-- END SCREEN CONTEXT -->

## Ca kiểm thử

### Kiểm chứng với dữ liệu giả lập · NOT_RUN

- TC-F04-02-01 → AC-F04-02-01. Giữ cursor rồi thu hồi quyền của một hồ sơ. Kiểm trang sau và response không có tên hoặc actor của hồ sơ, không có lệnh upload/send tự phát.
