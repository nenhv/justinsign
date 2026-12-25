# S01 và S02 · Đăng ký

## F01-01 UI

Revision: Chưa có Git HEAD. useRegistration SHA-256 `c65da34d7e6ea7a39f550a4d9d5dd696f96899d23cdd272b9e6e896080212258`. RegistrationForm SHA-256 `13caa02d64f604d7d7e0710d32cf419c1c17f393fb4d5d98270d716ce6b9357f`. RegistrationArt SHA-256 `a4aaa73270fb5bec4c900cf16e24449d809f6b543c5c9b95427577f16a38d16d`.

Design: [S01](../../design/screens/S01/README.md) và [S02](../../design/screens/S02/README.md) v1, chưa duyệt. [UI handoff](../features/F01-01_dang-ky-va-xac-minh-email-bang-otp/technical-spec.md#ui-handoff). Khôi phục bộ đếm, khung 880 × 540 px tối thiểu trên desktop, vị trí nút và ba hình minh họa theo bản HTML. Giữ nhãn tiếng Việt, thương hiệu TrustSign và trường theo DTO.

URL: http://localhost:53001/register xem trước. https://localhost:53001/register → /register/verify cho bước kiểm qua HTTPS.

Fixture: Dữ liệu synthetic @example.test. PostgreSQL và Mailpit local. Không dùng dữ liệu trong export.

Command: Node 24.11.0, npm 11.6.1. `node --test apps/web/test/*.test.mjs` 6/6, gồm 4 kiểm tra đăng ký và 2 regression S00. `npm.cmd run build -w @trustsign/web` và `npm.cmd run lint -w @trustsign/web` thành công. `npm.cmd run test:registration-issue -w @trustsign/api` 1/1, `npm.cmd run test:p01b -w @trustsign/api` 9/9.

Observed: MATCH với kiểm tra validation, xác nhận mật khẩu cục bộ, giữ mã có số 0 đầu, giới hạn payload, HTTPS và chặn ACK sai bằng fetch giả. React renderToStaticMarkup kiểm 3 route và bộ trường của 5 trạng thái, gồm recovery và success. Vite HTTP trả 200 tại /register. P01b chạy HTTP loopback thật với PostgreSQL và Mailpit, không kiểm cookie trình duyệt.

Kiểm lại sau thay đổi giao diện và routing. Build, lint, 6 test web và render tĩnh 3 route, 5 trạng thái. Kiểm cấu hình Vite với filesystem giả cho chế độ HTTP, thiếu chứng chỉ, thiếu một biến môi trường, đường dẫn mặc định và proxy giữ Origin. Chưa chạy máy chủ HTTPS. Các kết quả BE ở trên thuộc lượt tích hợp trước.

Result: NOT_RUN

### 2026-12-26 · Kết nối đăng ký

POST không có Origin tới API và proxy HTTPS cùng trả 404. Cấu hình runtime ở chế độ Foundation only do thiếu bốn biến REGISTRATION. PostgreSQL đủ migration và quyền đăng ký, SMTP mở cổng. Chưa gửi OTP. Đã thêm [setup bổ sung biến](../../apps/api/scripts/setup-registration.mjs), thông báo startup và thông báo UI riêng cho 404. Nên [bật đăng ký](../run.md#lần-đầu) rồi test tay. Lượt này chỉ kiểm kết nối.

UIAC-S01-01/02 và UIAC-S02-01/02 còn UNKNOWN ở trình duyệt. HTTPS và API đã chạy, còn chờ bật route đăng ký. UIAC-S01-03 và UIAC-S02-03 chưa kiểm 1440px, 390px, bàn phím, paste, focus và so sánh hình ảnh. Máy không có Playwright trong repo, công cụ trình duyệt không kết nối được. [Chạy HTTPS](../run.md#https-đăng-ký) để thử ACK, đổi email, resend, sai hoặc hết hạn, OTP ở browser khác, refresh, thành công đúng một lần. Giữ UI_PENDING cho tới khi chạy luồng thật. Khoảng trống audit M18 trước khi đóng slice vẫn mở.
