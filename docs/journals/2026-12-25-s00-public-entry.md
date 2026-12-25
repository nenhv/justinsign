# J01 · Trang chủ công khai

## PUBLIC_ENTRY UI

Revision: Checkout chưa có HEAD. Sau khi tách layer, LandingPage SHA-256 `d2e0c40c42f8ccd161dfef9cc14f40b39cf1fabbf77a37dc632f989fa40d7c73`. useDepartmentTabs SHA-256 `507b365f0e760c9252c76e8d4748d930ebd06d49beeb58be0ebab2d76be6afd8`.

Design: [Export gốc](../../design/screens/S00/export/landing.html.txt) · 19491146, chưa duyệt hình ảnh. Dùng Lucide và font có sẵn trên máy thay cho CDN. Bỏ số liệu hiệu quả chưa kiểm chứng, gắn nhãn dữ liệu minh họa và chỉ dẫn tới mục có thật.

Fixture: Khách chưa đăng nhập, hồ sơ minh họa TS-2026, không dùng API, DB hay email.

URL: http://localhost:53001/ (dự kiến, chưa khởi động).

Command: Sau khi Nên cài dependency, `npm.cmd run build -w @trustsign/web` chạy TypeScript và Vite 7.3.8 thành công. `npm.cmd run lint -w @trustsign/web` exit 0. `node --test apps/web/test/departments.test.mjs` đạt 2/2. Node 24.11.0, npm 11.6.1.

Observed: MATCH với build production, hàm chọn phòng ban từ fragment và điều hướng trái/phải, Home, End, Tab. Lỗi thiếu vite/client và react/jsx-runtime không còn tái hiện khi build. UNKNOWN với giao diện và focus trên trình duyệt thật.

Result: NOT_RUN · UIAC-S00-01, UIAC-S00-02, UIAC-S00-03 chưa kiểm trên trình duyệt.

[Chạy web](../run.md#trang-chủ-công-khai) và kiểm theo [spec](../screens/S00_public-landing/spec.md). Xem ở 1440px và 390px, thử bốn tab và các liên kết chân trang bằng bàn phím, kiểm tra không gọi dịch vụ ngoài và không mở trang tài khoản chưa có.
