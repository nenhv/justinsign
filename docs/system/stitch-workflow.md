# Từ API đến UI với Google Stitch

## Design batch after backend verification

Chốt nhu cầu màn hình cùng lúc với API. Khi BE đã đủ cho một vùng, tạo một brief cho cả luồng và dùng lại thiết kế đó khi viết React. Chưa có export vẫn có thể chạy thử theo [DESIGN](../../DESIGN.md). Không cần dựng một UI tạm hoàn chỉnh rồi làm lại toàn bộ để giống Stitch.

## Regional handoff

Khi BE của một vùng đã xác minh, bàn giao ngay **UI handoff** trong mục Giao diện của technical-spec. Ghi tên chức năng, actor, màn hình và route cần code tiếp, thao tác được phép theo trạng thái và phần BE còn chờ. Dùng bảng dưới ngay trong tài liệu hiện có. Không tạo thêm file theo dõi.

| Thành phần | Nội dung cần ghi cho UI |
|---|---|
| User flow | Điểm vào → bước → kết quả. Chỉ rõ Page, Stepper, Tab, Drawer hay Modal Dialog. Phân biệt bước cục bộ và thao tác gọi API. |
| Form schema | Mỗi dòng một trường gồm label, key DTO hoặc UI-only, kiểu dữ liệu, bắt buộc, giá trị ban đầu, nguồn, validation, lỗi, khi nào ẩn, khóa hoặc xóa. Tách dữ liệu chỉ đọc và dữ liệu gửi. |
| Form controls | Chọn Text Field, Email Input, Password Input, OTP Input, Textarea, Date Picker… theo dữ liệu. Ghi autocomplete, input mode, cho phép paste và nút hiện mật khẩu khi áp dụng. |
| Selection controls | Checkbox cho boolean hoặc tập lựa chọn độc lập, Radio Group cho một lựa chọn hiện trực tiếp, Select cho danh sách, Combobox khi cần tìm, Multi-select cho nhiều giá trị. Ghi nguồn options, label → value, mặc định, min/max số lựa chọn, điều kiện phụ thuộc và trạng thái tải/rỗng/lỗi. |
| Dialog và CTA | Với Modal Dialog, ghi trigger, tiêu đề, nội dung, primary/secondary action, điều kiện đóng, giữ hay bỏ dữ liệu, focus vào và trả focus. Với trang thường ghi CTA, link, đích điều hướng, điều kiện disable và chống gửi trùng. |
| Feedback | Inline validation, error summary, pending, empty, success, rate limit, retry và kết quả chưa rõ. Mô tả hành vi reload, Back, keyboard và mobile. |

Chỉ ghi control có căn cứ trong contract hoặc quy tắc UI đã chốt. Nếu mẫu có trường thừa, ghi rõ phần loại bỏ. Không biến checkbox thành consent, tự chọn mặc định có hậu quả hoặc thêm modal khi chưa có nghiệp vụ. Thiếu quyết định quan trọng thì ghi DESIGN_GAP.

Từ bảng kỹ thuật, cập nhật mục `## Stitch Fxx-yy` của từng screen bằng thuật ngữ UI, label và trạng thái nhìn thấy. Khi báo kết quả BE, nêu ngay màn cần làm, các control và link tới bảng. [Ví dụ đăng ký](../features/F01-01_dang-ky-va-xac-minh-email-bang-otp/technical-spec.md#ui-handoff). Từ root, lấy phần việc kỹ thuật và phần mô tả hình ảnh bằng hai lệnh riêng.

```powershell
python scripts/feature-context.py F01-01 --stage ui --brief
python scripts/feature-context.py F01-01 --stitch
```

Lệnh đầu tóm tắt method, path, trường JSON gửi, mã thành công và trường trả về theo [registry](operation-registry.json). Dấu `?` chỉ trường tùy chọn. Các nhánh response phân cách bằng `/`. Vẫn cần đối chiếu validator và route đã mount.

Chỉ dán kết quả lệnh thứ hai vào [Stitch](https://stitch.withgoogle.com/). Lệnh đọc token từ [design-tokens.json](design-tokens.json) và đoạn `## Stitch Fxx-yy` đã biên tập trong spec của từng màn active. Chỉ xuất khi BE đã xác minh theo phạm vi. Agent kiểm tra route đang mount và validator trước khi giao. Thêm đoạn này khi thực sự cần thiết kế, tránh tạo sẵn cho toàn bộ backlog. Không tự tải code, journal, DB hoặc dữ liệu tài khoản lên Stitch.

### Ví dụ F01-01 cho người tích hợp

Đọc [S01](../screens/S01_dang-ky/spec.md), [S02](../screens/S02_xac-minh-email/spec.md), [router](../../apps/api/src/modules/iam/registration/registration.routes.ts), [validator](../../apps/api/src/modules/iam/registration/registration.schema.ts) và [controller](../../apps/api/src/modules/iam/registration/registration.controller.ts) khi thay đổi. API là POST JSON cùng origin dưới `/api/v1`.

| Thao tác | Dữ liệu gửi | Kết quả để hiển thị |
|---|---|---|
| Gửi mã · `/auth/register` | email, displayName | 202 ACCEPTED → chuyển từ `/register` sang `/register/verify`. Không khẳng định mail đã tới. |
| Tiếp tục sau 8 số | Không gọi API | Mở bước tên và mật khẩu. Chưa xác minh thành công. |
| Gửi lại · `/auth/verification/resend` | email | 202 → xóa mã và mật khẩu cũ. Mất ngữ cảnh thì nhập lại email. |
| Hoàn tất · `/auth/verification/complete` | email, code, password, displayName. Xác nhận mật khẩu chỉ ở client. | 200 VERIFIED → xác nhận xong, chưa có session. Chưa mở login thì không đặt link chết. |

Trình duyệt gửi cookie HttpOnly. Không chuyển dữ liệu bí mật qua URL, storage, telemetry hay trace. Mã 422 cho dữ liệu hoặc proof không hợp lệ, 410 khi server xác nhận hết hạn, 403 cho Origin bị từ chối, 429 khi bị giới hạn và 503 khi dịch vụ chưa sẵn sàng. Contract còn mô tả 409 CONFLICT, chưa thấy nhánh trả 409 trong `problemStatus`. Không dựa vào mã này để xác nhận trạng thái. Không tự retry lệnh có kết quả chưa rõ. Không dùng phản hồi để tiết lộ tài khoản tồn tại.

## Design-to-code protocol

1. Chỉ định actor, thao tác, trường hiển thị hoặc nhập, nguồn giá trị, validation, lỗi, trạng thái chờ, thành công và bước kế. Bao gồm cả nút phải ẩn. Màn dùng chung như S09 chỉ dựng phần đã mở.
2. Giữ một project Stitch cho các màn dùng cùng thiết kế. Cung cấp quy tắc hình ảnh và reference đã duyệt nếu có. Chọn bố cục desktop/mobile, kiểm trạng thái lỗi và thao tác bàn phím trong cùng một lượt. Không giả định [DESIGN.md](../../DESIGN.md) nội bộ đã qua kiểm định định dạng import.
3. So với [frontend conventions](engineering.md#frontend). Giữ layout, primitive, token và asset phù hợp. Chuyển export thành page, component, hook và adapter có kiểu dữ liệu. Thay dữ liệu mẫu bằng API thật, giữ guard ở server. Không chép script, CDN hoặc dependency lạ vào app.
4. Kiểm tra kết nối từ UI qua đúng origin đến API rồi giao Nên test tay. Ghi URL, thao tác và kết quả mong đợi. Chỉ chạy Playwright khi được yêu cầu riêng.

## Artifact storage (no empty placeholders)

Nên giữ bản export thực ở `design/screens/<ID>/export/`, ảnh nếu có và README ngắn ghi phiên bản đã chọn, nguồn, người duyệt, vùng và sai khác. Kiểm script, tracker, font và quyền dùng asset trước khi tái sử dụng. Không chạy script của export. Chỉ cập nhật [screens.json](../generated/screens.json) với đường dẫn có thật.

## Independent state axes

NOT_DESIGNED → DESIGN_DRAFT → DESIGN_REVIEW → DESIGN_APPROVED → VISUAL_VERIFIED. Nên duyệt đúng phiên bản. Chỉ ghi VISUAL_VERIFIED khi đã đối chiếu trên trình duyệt. [UI_RUNNABLE, UI_ACCEPTED và bằng chứng BE](implementation-status.md#completion-evidence) độc lập với việc duyệt ảnh.
