# F18-02 — Nhắc ký và cảnh báo hết hạn

<!-- BEGIN FEATURE CONTEXT -->
Rank 76 · M18 Notification · P1 · Slice S09 · [LOGICAL](../../system/implementation-status.md#design-readiness)

- Phụ thuộc F18-01 · [gate](../../system/vertical-slices.md) P09 · [support](../../system/dependency-graph.md) —
- [BR](../../system/business-rules.md) BR-18, BR-23, BR-NOT-01, BR-NOT-02, BR-NOT-03 · [Security](../../system/security-invariants.md) SEC-02, SEC-10, SEC-11, SEC-13 · [quyền](../../system/permissions.md) · [WF-15](../../flows/WF-15_het-han-m09-m18.md), [WF-22](../../flows/WF-22_nghia-vu-thoi-han-m15-m17-m18.md), [WF-26](../../flows/WF-26_notification-nhac-m18.md)
- [Mô hình logic](../../system/domain-model.md#logical-erd) · BE dự kiến apps/api/src/modules/notifications/. Chưa mở DDL, HTTP mới hoặc code cho toàn feature.
<!-- END FEATURE CONTEXT -->

## Quyết định nghiệp vụ

- Chủ thể và quyền: Sender hoặc người có notification.manage trong tenant thiết lập lịch cho recipient đủ điều kiện.
- Lệnh và dữ liệu: M18 · configureReminder(envelope, scheduleVersion, timezone, interval) → generation và nextDue UTC.
- Chuyển trạng thái: Đổi hạn hủy generation cũ. Scheduler giữ một slot, kiểm lại lượt, quyền và hạn trước dispatch.
- Từ chối: Người đã ký hoặc envelope terminal không nhận nhắc, không tự gửi dồn sau restart.
- Cần chốt: Khoảng cách tối thiểu giữa slot nhắc bù mới nhất và lần gửi kế tiếp.

## Kịch bản nghiệp vụ

- Giá trị: giảm bỏ sót công việc. Actor sender hoặc ORG_ADMIN có notification.manage theo tenant; recipient nhận đúng sự kiện; điều kiện envelope active/có mốc hạn hoặc confirmed renewal record (Phase 2).
- Luồng: cấu hình interval/hạn/mốc giờ → scheduler đánh dấu event đến hạn → tái kiểm trạng thái/recipient hiện hành và timezone → gửi qua F18-01 → ghi kết quả. Thay thế: nhắc thủ công có rate limit. Ngoại lệ: envelope completed/declined/voided/expired hoặc recipient đã xong → bỏ job; due date đổi → hủy lịch cũ, việc quá hạn xử lý theo policy không burst.
- Hậu điều kiện reminder riêng, không sửa trạng thái ký. BR-NOT-01…03. Dependency F18-01, M09 và M17 optional. UI: Envelope Detail / Remind, Notification Settings.
- AC: (1) không nhắc người đã ký; (2) sau hủy không nhắc cũ; (3) chạy scheduler hai lần cùng reminder slot → một logical send intent; (4) overdue/restart không gửi dồn hàng loạt; (5) job không nhắc khi quyền/mốc không còn.

## Stable acceptance criteria
| AC ID | Kết quả cần quan sát | Phạm vi |
|---|---|---|
| AC-F18-02-01 | không nhắc người đã ký | P1 proposed |
| AC-F18-02-02 | sau hủy không nhắc cũ | P1 proposed |
| AC-F18-02-03 | chạy scheduler hai lần cùng reminder slot → một logical send intent | P1 proposed |
| AC-F18-02-04 | overdue/restart không gửi dồn hàng loạt | P1 proposed |
| AC-F18-02-05 | job không nhắc khi quyền/mốc không còn. | P1 proposed |

## Backend logical implementation (activation-gated)

**Logical owner/design candidate only.** Names below describe use cases, not frozen API paths, DB tables or verified source. Actual physical contract and scoped BE test plan frozen only at activation; current trust rules and existing AC IDs remain authoritative.

- Commands: `configureReminder` của sender/notification.manage nhận envelope ID, expected schedule version, timezone IANA và interval/due date trong policy giới hạn. Kiểm ACL, active envelope, target recipient đúng lượt; mỗi thay đổi tạo generation lịch mới với nextDue UTC từ thời gian server, cancel slot cũ. `remindNow` cùng guard, quota tenant/actor/recipient và dedupe cửa sổ cooldown; không nhận tùy ý email/link.
- Worker chọn slot đến hạn theo clock DB; khóa/recheck schedule generation, live recipient assignment, ready status, envelope chưa terminal, deadline và quyền hiện tại, rồi atomically materialize typed delivery intent theo (resource, recipient, generation, slot). Queue/attempt của F18-01 đảm nhiệm send/reconcile; không network trong transaction. Nếu missed slots sau restart chỉ chọn một slot hợp lệ mới nhất rồi tính nextDue tương lai, không replay cả lịch. Renewal case chỉ khi F17-03 confirmed due record; không dùng AI estimate.
- Data tối thiểu: lịch/version + nextDue + scope/recipient và delivery intent có logical dedupe; dùng existing delivery history, không cron subsystem/job table độc lập nếu scheduler hiện có đáp ứng. Ineligible job no-op có reason, stale edit 409, denied 403/404 an toàn.
- Tests AC-F18-02-01, AC-F18-02-02, AC-F18-02-03, AC-F18-02-04, AC-F18-02-05: fixture 2 recipients tuần tự, sign/void/cancel giữa claim và send; 2 scheduler cùng slot chỉ một intent, restart 7 slots bỏ dồn, due date đổi generation, revoked actor/assignment không send. NOT_RUN.

## Giao diện

<!-- BEGIN SCREEN CONTEXT -->
| Màn hình | Route | Operation thuộc vùng | Thiết kế |
| --- | --- | --- | --- |
| [Screen S19 · Envelope detail](../../screens/S19_envelope-detail/spec.md) | /w/:workspaceId/envelopes/:envelopeId | Chưa mở | NOT_DESIGNED |
| [Screen S32 · Notifications](../../screens/S32_notifications/spec.md) | /w/:workspaceId/notifications | Chưa mở | NOT_DESIGNED |
<!-- END SCREEN CONTEXT -->

## Ca kiểm thử

### Kiểm thử theo quyết định · NOT_RUN

TC-F18-02-01 → AC-F18-02-01 · fixture tổng hợp. Cho A ký trước khi worker claim lịch nhắc. Kích hai worker cùng slot rồi kiểm DB không có attempt nhắc A và Mailpit không có thư mới.

TC-F18-02-02 → AC-F18-02-02 · Hủy envelope giữa claim và dispatch. Kiểm không có lần gửi mới ở Mailpit.

TC-F18-02-03 → AC-F18-02-03 · Cho hai scheduler chọn một slot. Đếm DB đúng một intent cho generation hiện hành.

TC-F18-02-04 → AC-F18-02-04 · Dừng scheduler qua bảy mốc rồi chạy lại. Đếm tối đa một slot bù và kiểm nextDue ở tương lai.

TC-F18-02-05 → AC-F18-02-05 · Đổi due date và thu quyền trước claim. Kiểm DB generation cũ không tạo intent mới.
