# F18-03 — Hộp thông báo và thiết lập cá nhân

<!-- BEGIN FEATURE CONTEXT -->
Rank 77 · M18 Notification · P1 · Slice S09 · [LOGICAL](../../system/implementation-status.md#design-readiness)

- Phụ thuộc F18-01 · [gate](../../system/vertical-slices.md) P09 · [support](../../system/dependency-graph.md) —
- [BR](../../system/business-rules.md) BR-18, BR-03, BR-NOT-01, BR-NOT-02, BR-NOT-03 · [Security](../../system/security-invariants.md) SEC-02, SEC-10, SEC-11, SEC-13 · [quyền](../../system/permissions.md) · [WF-23](../../flows/WF-23_tai-khoan-phien-m01-m02.md), [WF-26](../../flows/WF-26_notification-nhac-m18.md)
- [Mô hình logic](../../system/domain-model.md#logical-erd) · BE dự kiến apps/api/src/modules/notifications/. Chưa mở DDL, HTTP mới hoặc code cho toàn feature.
<!-- END FEATURE CONTEXT -->

## Quyết định nghiệp vụ

- Chủ thể và quyền: Chủ tài khoản chỉ đọc inbox và chỉnh tùy chọn của mình, target vẫn cần ACL hiện hành.
- Lệnh và dữ liệu: M18 · listNotifications(cursor, filter) → trang đã lọc theo live principal.
- Chuyển trạng thái: markRead chỉ cập nhật dấu đọc cá nhân. updatePreferences kiểm revision, không tắt thông báo bảo mật bắt buộc.
- Từ chối: Sau revoke không lộ tên tài liệu qua thông báo cũ hoặc deep link.
- Cần chốt: Thời gian giữ dấu đọc và quy tắc ẩn thông báo hết quyền.

## Kịch bản nghiệp vụ

- Giá trị: xem việc mình cần xử lý và chọn thông báo tùy chọn. Actor MEMBER/SENDER, ORG_ADMIN, APPROVER/RECIPIENT có tài khoản; chỉ đọc notification của chính principal; external guest không dùng inbox tenant. Điều kiện tài khoản/ACL hợp lệ.
- Luồng: mở Notification Center → danh sách sự kiện scope phù hợp → read/unread, click link kiểm ACL lại → lưu preference kênh, loại tùy chọn. Thay thế: email nghiệp vụ bất khả tắt dùng policy rõ ràng. Ngoại lệ: link cũ hoặc quyền bị thu hồi → hiển thị unavailable không lộ nội dung; không tắt email xác minh/security theo sở thích tùy ý.
- Hậu điều kiện trạng thái read của user riêng, preference không thay đổi signing state. BR-NOT-01/03. Dependency M01/M02, F18-01. UI: Notification Center / Personal Settings.
- AC: (1) A không đọc danh sách B; (2) mark-as-read không đổi trạng thái recipient; (3) user bỏ email reminder nhưng không tắt email bảo mật bắt buộc; (4) revoke ACL loại nội dung sensitive của notification cũ.

## Stable acceptance criteria
| AC ID | Kết quả cần quan sát | Phạm vi |
|---|---|---|
| AC-F18-03-01 | A không đọc danh sách B | P1 proposed |
| AC-F18-03-02 | mark-as-read không đổi trạng thái recipient | P1 proposed |
| AC-F18-03-03 | user bỏ email reminder nhưng không tắt email bảo mật bắt buộc | P1 proposed |
| AC-F18-03-04 | revoke ACL loại nội dung sensitive của notification cũ. | P1 proposed |

## Backend logical implementation (activation-gated)

**Logical owner/design candidate only.** Names below describe use cases, not frozen API paths, DB tables or verified source. Actual physical contract and scoped BE test plan frozen only at activation; current trust rules and existing AC IDs remain authoritative.

- `listNotifications` chỉ lấy principal=live actor, filter read state/date và cursor giới hạn, join live resource guard trước projection; locator không phải quyền. Revoked resource hiển thị generic unavailable hoặc ẩn, không title/text/recipient bí mật. `markRead(id, read)` xác nhận owner notification rồi set read state idempotent, không mutate envelope/recipient. `updatePreferences` account self với expected revision, allowlisted event/channel opt-in; reject việc tắt mandatory security/OTP; defaults versioned rõ.
- Projection từ committed authorized event, dedupe theo recipient+event; chỉ persist notification cần read marker riêng, tránh copy full event/payload; preference là logical settings trong profile hiện có nếu đủ. Delivery worker áp preference trước gửi optional notification, mandatory security events chỉ event bắt buộc đã được đặc tả; không giả rằng inbox read nghĩa email accepted hoặc recipient signed. Không thêm polling service nếu query đủ.
- Tests AC-F18-03-01, AC-F18-03-02, AC-F18-03-03, AC-F18-03-04: A/B same workspace, C external assignment; wrong id 404, two mark requests không ảnh hưởng signing state; disable reminder không tắt OTP; revoke ACL xóa projection sensitive ngay. Test malformed enum và stale revision. NOT_RUN.

## Giao diện

<!-- BEGIN SCREEN CONTEXT -->
| Màn hình | Route | Operation thuộc vùng | Thiết kế |
| --- | --- | --- | --- |
| [Screen S08 · Hồ sơ & preferences](../../screens/S08_ho-so-preferences/spec.md) | /settings/profile | Chưa mở | NOT_DESIGNED |
| [Screen S32 · Notifications](../../screens/S32_notifications/spec.md) | /w/:workspaceId/notifications | Chưa mở | NOT_DESIGNED |
<!-- END SCREEN CONTEXT -->

## Ca kiểm thử

### Kiểm thử theo quyết định · NOT_RUN

TC-F18-03-01 → AC-F18-03-01 · fixture tổng hợp. B yêu cầu markRead trên thông báo của A. Kiểm API từ chối, DB giữ nguyên dấu đọc A và trạng thái assignment.

TC-F18-03-02 → AC-F18-03-02 · A đánh dấu đọc hai lần. Kiểm một trạng thái read và assignment chưa đổi.

TC-F18-03-03 → AC-F18-03-03 · A tắt email nhắc, thử tắt OTP. Đọc lại preference thấy chỉ opt-out nhắc được lưu.

TC-F18-03-04 → AC-F18-03-04 · Thu ACL khi thông báo đã tới. Kiểm list và deep link đều không tiết lộ tên hay nội dung cũ.
