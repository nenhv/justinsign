# F02-03 — Tùy chọn cá nhân và truy cập bảo mật

<!-- BEGIN FEATURE CONTEXT -->
Rank 47 · M02 Personal Account · P1 · Slice S09 · [LOGICAL](../../system/implementation-status.md#design-readiness)

- Phụ thuộc F01-04 · [gate](../../system/vertical-slices.md) P09 · [support](../../system/dependency-graph.md) —
- [BR](../../system/business-rules.md) BR-02, BR-18, BR02-05 · [Security](../../system/security-invariants.md) SEC-01, SEC-02, SEC-10, SEC-13 · [quyền](../../system/permissions.md) · [WF-23](../../flows/WF-23_tai-khoan-phien-m01-m02.md), [WF-26](../../flows/WF-26_notification-nhac-m18.md)
- [Mô hình logic](../../system/domain-model.md#logical-erd) · BE dự kiến apps/api/src/modules/account/. Chưa mở DDL, HTTP mới hoặc code cho toàn feature.
<!-- END FEATURE CONTEXT -->

## Quyết định nghiệp vụ

- Chủ thể và quyền: Self có phiên sống và account.preferences.manage.
- Lệnh và dữ liệu: M02 · patchPreferences(locale, zone, categories) trả tuỳ chọn hiệu lực. M18 kiểm loại mail bắt buộc khi dispatch.
- Chuyển trạng thái: Override hoặc reset preference, giữ thời điểm nguồn theo UTC. M01 cung cấp trạng thái bảo mật chỉ đọc.
- Từ chối: Timezone không hợp lệ hay tắt mail bắt buộc không được ghi. Không thay policy tổ chức.
- Cần chốt: Chốt danh sách locale, timezone và danh mục thông báo tuỳ chọn.

## Kịch bản nghiệp vụ

- Giá trị: giảm thông báo thừa, điều hướng tự quản credential. Actor MEMBER. Pre: authenticated. Screen Preferences; link Security, Sessions.
- Main: chọn locale/múi giờ, tùy chọn loại email không bắt buộc; xem trạng thái email/MFA; điều hướng đổi password F01-03, MFA F01-02, sessions F01-04 (không lặp logic).
- Alternative: reset preferences; thiết lập mặc định mới khi chưa nhập.
- Exception: preference không hợp lệ; không cho tắt thông báo bảo mật, lời mời bắt buộc hoặc sự kiện ký cần thiết.
- Post: preference của user lưu; không thay chính sách tổ chức. Rules BR02-05 notification bắt buộc vẫn gửi; UI dùng UTC lưu, timezone hiển thị. Permission account.preferences.manage. Security: self-only, thông báo không lộ nội dung hợp đồng qua subject. Dependencies M18, M01.

## Stable acceptance criteria
| AC ID | Kết quả cần quan sát | Phạm vi |
|---|---|---|
| AC-F02-03-01 | tắt email gợi ý không chặn security alert; múi giờ hiển thị đúng một deadline cố định; sửa người khác bị từ chối. | P1 proposed |

## Backend logical implementation (activation-gated)

1. **Read effective preferences.** Resolve authenticated account; return user overrides and safe defaults (locale, IANA zone, optional notification categories); no MFA seed or credential data. Current verified/MFA/session status derived from F01-02/04 rather than duplicate projection. Security links route existing owner flows.
2. **Patch/reset.** Whitelist supported locale and valid IANA tz identifiers; accept only documented optional boolean categories. Reject attempts to opt out security, invite or legally significant/required signing notifications. Merge explicit user fields or remove override for reset, no tenant policy change; under current user lock apply atomically, recheck epoch, record safe changes. No extra "save settings" API for purely local display-only render if owner setting need not sync.
3. **Data/edge.** One small per-account override value set; no preference history/default rows for every category. M18 selects effective delivery policy at claim time, mandatory events bypass optional opt-out. All persisted deadlines remain UTC; DST display uses tz only. Validation/stale session/foreign-account failure denies.
4. **AC-F02-03-01 fixture (NOT_RUN).** Toggle optional reminder off; mandatory security/invite still dispatched, fixed UTC deadline displays two zone times without mutation, DST boundary correct. Foreign self ID denied, unsupported zone rejected; preference reset returns defaults.

## Giao diện

<!-- BEGIN SCREEN CONTEXT -->
| Màn hình | Route | Operation thuộc vùng | Thiết kế |
| --- | --- | --- | --- |
| [Screen S08 · Hồ sơ & preferences](../../screens/S08_ho-so-preferences/spec.md) | /settings/profile | Chưa mở | NOT_DESIGNED |
| [Screen S09 · Tài khoản & bảo mật](../../screens/S09_tai-khoan-bao-mat/spec.md) | /settings/security | Chưa mở | NOT_DESIGNED |
| [Screen S32 · Notifications](../../screens/S32_notifications/spec.md) | /w/:workspaceId/notifications | Chưa mở | NOT_DESIGNED |
<!-- END SCREEN CONTEXT -->

## Ca kiểm thử

### Kiểm chứng với dữ liệu giả lập · NOT_RUN

- TC-F02-03-01 → AC-F02-03-01. Tắt email gợi ý và đổi múi giờ. So hai cách hiển thị cùng UTC, kiểm Mailpit vẫn nhận sự kiện bắt buộc, preference của user B không đổi.
