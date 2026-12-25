# F02-02 — Thiết lập chữ ký hiển thị

<!-- BEGIN FEATURE CONTEXT -->
Rank 46 · M02 Personal Account · P1 · Slice S09 · [LOGICAL](../../system/implementation-status.md#design-readiness)

- Phụ thuộc F02-01 · [gate](../../system/vertical-slices.md) P09 · [support](../../system/dependency-graph.md) —
- [BR](../../system/business-rules.md) BR-12, BR-28, BR02-03, BR02-04 · [Security](../../system/security-invariants.md) SEC-01, SEC-02, SEC-10, SEC-13 · [quyền](../../system/permissions.md) · [WF-23](../../flows/WF-23_tai-khoan-phien-m01-m02.md), [WF-09](../../flows/WF-09_ky-mot-nguoi-m09m12.md)
- [Mô hình logic](../../system/domain-model.md#logical-erd) · BE dự kiến apps/api/src/modules/account/. Chưa mở DDL, HTTP mới hoặc code cho toàn feature.
<!-- END FEATURE CONTEXT -->

## Quyết định nghiệp vụ

- Chủ thể và quyền: Chính chủ quản lý mẫu hiển thị. Người được gán chỉ dùng appearance đúng field mà họ được phép điền.
- Lệnh và dữ liệu: M02 · saveAppearance nhận text hoặc ảnh kiểm định, trả Appearance revision. M07/M12 chỉ đọc lựa chọn đã ghim.
- Chuyển trạng thái: Đổi mặc định chỉ ảnh hưởng lần chuẩn bị mới. Nếu đổi lựa chọn trong phiên review phải chuẩn bị lại và xin consent đúng bytes.
- Từ chối: Không cấp ảnh gốc cho sender, không sinh CMS hay sửa PDF đã ký.
- Cần chốt: Chốt định dạng raster, giới hạn và vòng đời mẫu khi bỏ dùng.

## Kịch bản nghiệp vụ

- Giá trị: nhất quán phần nhìn của trường signature; không thay thế chữ ký số. Actor MEMBER hoặc RECIPIENT có session đúng phạm vi. Pre: account/profile hoặc invitation session. Screen Visual signature settings, Signing portal tương ứng M10.
- Main: chọn chữ kiểu (render tên), vẽ hoặc tải ảnh nếu hỗ trợ; xem preview; lưu mẫu hiển thị của mình hoặc chỉ dùng cho giao dịch hiện tại; khi ký, bản appearance được đóng vào PDF revision qua module ký.
- Alternative: dùng text mặc định, xóa mẫu, chọn khác trước khi xác nhận nội dung.
- Exception: nội dung tệp nguy hiểm/giới hạn; nếu PDF đã ký thì không sửa appearance của revision cũ.
- Post: sở thích visual lưu hoặc chọn tạm; không sinh chữ ký mật mã. Rules BR02-03 appearance ≠ CMS/PAdES; BR02-04 thay appearance không hồi tố PDF revision đã ký. Permission profile.signature-appearance.manage / recipient.field.fill; security kiểm tra file, quyền truy cập tự thân, không cho phép ảnh giảm mức xác thực. Dependencies F02-01, M07/M10/M12.

## Stable acceptance criteria
| AC ID | Kết quả cần quan sát | Phạm vi |
|---|---|---|
| AC-F02-02-01 | đổi appearance không tạo signature evidence; PDF đã ký bất biến; người khác không tải ảnh chữ ký cá nhân của mình nếu không có quyền đối tượng. | P1 proposed |

## Backend logical implementation (activation-gated)

1. **Manage own appearance.** Authenticated actor picks textual style/value or bounded raster/drawing; validate permitted preset/length, reencode image, strip script and metadata. Read/write/delete only actor's current preference. Recipient actor can instead choose scoped transient appearance for own eligible assignment; assignment does not confer profile read/write. Never let document owner inspect reusable source image via ID.
2. **Apply.** Preview candidate immutable appearance digest; use selected text/image bytes only for authorized signature field, bound to current prepared revision and consent. Changing asset after review invalidates preparation/grant (not signed bytes); final appearance generated through signing preparation, never by direct image placement on committed PDF. Existing visible signature independent of PKI evidence and MFA.
3. **Data/edge.** Reuse private artifacts/personal preference (not private key or certificate table); transaction updates own reference/expected preference revision; temp conversion outside tx, recheck owner/state before publication. Reject invalid file/foreign asset/stale field assignment; no evidence on update/delete.
4. **AC-F02-02-01 fixture (NOT_RUN).** Change/delete appearance creates no CMS/audit signing events; replay old preparation denied; B cannot retrieve A's asset; prior signed PDF byte digest unchanged; selecting transient style never changes persisted account preference.

## Giao diện

<!-- BEGIN SCREEN CONTEXT -->
| Màn hình | Route | Operation thuộc vùng | Thiết kế |
| --- | --- | --- | --- |
| [Screen S08 · Hồ sơ & preferences](../../screens/S08_ho-so-preferences/spec.md) | /settings/profile | Chưa mở | NOT_DESIGNED |
| [Screen S23 · Signing/approval portal](../../screens/S23_signing-approval-portal/spec.md) | /sign/:assignmentId/review | Chưa mở | NOT_DESIGNED |
<!-- END SCREEN CONTEXT -->

## Ca kiểm thử

### Kiểm chứng với dữ liệu giả lập · NOT_RUN

- TC-F02-02-01 → AC-F02-02-01. Đổi mẫu sau khi một PDF đã ký. So hash PDF cũ, số SignatureRecord không đổi và thử tải mẫu từ tài khoản khác phải bị chặn.
