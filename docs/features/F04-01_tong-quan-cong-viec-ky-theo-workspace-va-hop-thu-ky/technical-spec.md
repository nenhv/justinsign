# F04-01 — Tổng quan công việc ký theo workspace và hộp thư ký

<!-- BEGIN FEATURE CONTEXT -->
Rank 49 · M04 Dashboard & Reports · P1 · Slice S09 · [LOGICAL](../../system/implementation-status.md#design-readiness)

- Phụ thuộc F03-01, F03-04, F09-01 · [gate](../../system/vertical-slices.md) P09 · [support](../../system/dependency-graph.md) —
- [BR](../../system/business-rules.md) BR-03, BR-08, BR-14, BR04-01, BR04-02 · [Security](../../system/security-invariants.md) SEC-02, SEC-10, SEC-13 · [quyền](../../system/permissions.md) · [WF-28](../../flows/WF-28_dashboard-quyen-truy-cap-va-tim-kiem-m03-m04-m05-m17.md), [WF-10](../../flows/WF-10_ky-nhieu-nguoi-tuan-tu-m09m12.md)
- [Mô hình logic](../../system/domain-model.md#logical-erd) · BE dự kiến apps/api/src/modules/dashboard/. Chưa mở DDL, HTTP mới hoặc code cho toàn feature.
<!-- END FEATURE CONTEXT -->

## Quyết định nghiệp vụ

- Chủ thể và quyền: Thành viên workspace chỉ xem kết quả có ACL. Assignment ngoài tổ chức thuộc portal.
- Lệnh và dữ liệu: M04 · dashboardSummary(scope, window) dùng projection từ M09 và M03, distinct envelope, cùng predicate với drilldown.
- Chuyển trạng thái: Đọc snapshot có mốc UTC, lọc terminal và hết hạn khỏi hàng chờ. Không mutate route vì mở dashboard.
- Từ chối: Revoke quyền loại khỏi cả tổng và danh sách. Không trả cache tenant khác.
- Cần chốt: Chốt khoảng sắp hết hạn và yêu cầu nhất quán khi chuyển trang.

## Kịch bản nghiệp vụ

**Phạm vi** · Dashboard tổng hợp SHOULD; inbox/ trạng thái công việc cơ bản đã có ở F06-05 và F10-04.

- Giá trị: ưu tiên việc cần thao tác ngay, đối soát tiến trình. Actor MEMBER/SENDER/RECIPIENT đã login và thuộc workspace; ORG_ADMIN theo quyền cá nhân. Pre: active session và context hợp lệ.
- Main: hệ thống tính các tập dữ liệu đã lọc quyền gồm Chờ tôi ký/duyệt (đã đến lượt và còn hạn); Đang chờ người khác (yêu cầu mình gửi/quản có quyền, còn xử lý); Hoàn thành; Sắp hết hạn (chưa terminal, deadline trong cửa sổ cấu hình); chọn card chuyển danh sách cùng filter; sắp xếp theo deadline hoặc cập nhật gần nhất.
- Alternative: workspace rỗng hiển thị hướng dẫn tạo/gửi; khi hệ thống đang cập nhật hiển thị thời điểm snapshot, reload; recipient chưa account đi signing portal thay dashboard.
- Exception: fetch lỗi một panel giữ phần khác, có retry, không hiển thị số giả hoặc lấy cache tenant trước; quyền thay đổi kiểm tra khi drilldown.
- Post: người dùng đến tác vụ đúng. Rules BR04-01 count và list phải cùng ACL/predicate; BR04-02 không tự suy ra trạng thái riêng, đọc canonical envelope/recipient state M09; gần hết hạn tính server UTC. Permission dashboard.read trên workspace có ACL. Security: không leak metadata qua counts, server-side filter. Dependencies F03-01/04, M06/M09, M18. Screens Dashboard, Signing inbox/task list.

## Stable acceptance criteria
| AC ID | Kết quả cần quan sát | Phạm vi |
|---|---|---|
| AC-F04-01-01 | user chỉ xem 2/5 tài liệu được cấp thì số/list không lộ 3 tài liệu còn lại; yêu cầu đã hết hạn không nằm chờ tôi ký; card drilldown cho kết quả theo đúng selector. | P1 proposed |

## Backend logical implementation (activation-gated)

1. **Read summary/list.** Validate current workspace/account context, date range, sort/cursor. Build authorized base envelope+recipient selection using M03/M06/M09 canonical states and current actor/assignment. Derive waiting-for-me (eligible own action, active current turn, unexpired), awaiting-others (permitted sender/managers, nonterminal, not eligible self if policy disjoint), completed, near-expiry (nonterminal, deadline in server UTC window). A recipient's assignment outside sender org stays in scoped portal, not workspace membership or sender dashboard.
2. **Consistency.** Count/list/drilldowns share exact predicate and scope; count distinct envelopes, not multiplied recipient rows. Cursor and snapshot label scoped to same filters/sort, deterministic secondary ID tie-breaker. Reauthorize each request and drilldown; never use prior workspace client cache as count authority. Partial panel failure separately reported, zero only from successful empty selection. No writes or fake statistics.
3. **Data/edge.** Read canonical document/envelope/recipient and ACL only; no denormalized dashboard table/cache until measured query warrants. Bound range/pages; expired/membership-revoked states excluded immediately. Quick actions route owner commands and no entitlement implied by UI.
4. **AC-F04-01-01 fixture (NOT_RUN).** A entitled only 2 of 5 docs; counts and same-selector list 2, B sees no hidden metadata; expiry at now and own pending not-yet-turn omitted; permission change between count/list denies/recomputes safely, partial dependency fail no zero fake.
Product reference: [DocuSign envelope information and status](https://developers.docusign.com/docs/esign-rest-api/how-to/get-envelope-information/).

## Giao diện

<!-- BEGIN SCREEN CONTEXT -->
| Màn hình | Route | Operation thuộc vùng | Thiết kế |
| --- | --- | --- | --- |
| [Screen S06 · Workspace overview](../../screens/S06_workspace-overview/spec.md) | /w/:workspaceId | Chưa mở | NOT_DESIGNED |
| [Screen S07 · Hộp thư ký](../../screens/S07_hop-thu-ky/spec.md) | /w/:workspaceId/inbox | Chưa mở | NOT_DESIGNED |
| [Screen S14 · Envelope list](../../screens/S14_envelope-list/spec.md) | /w/:workspaceId/envelopes | Chưa mở | NOT_DESIGNED |
<!-- END SCREEN CONTEXT -->

## Ca kiểm thử

### Kiểm chứng với dữ liệu giả lập · NOT_RUN

- TC-F04-01-01 → AC-F04-01-01. Tạo 5 hồ sơ, cấp quyền đúng 2. Đối chiếu count và drilldown. Cho một cái hết hạn, không còn chờ ký và DB không phát sinh action khi đọc.
