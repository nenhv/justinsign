# TrustSign

Đồ án An toàn thông tin KMA về gửi ký PDF, kiểm chứng chữ ký và hỏi đáp có nguồn. CA nội bộ chỉ dùng cho demo. Workspace hiện có API đăng ký dùng PostgreSQL và Mailpit. Trang chủ công khai nằm trong `apps/web`, chạy riêng bằng `npm.cmd run dev:web` sau khi cài dependency.

**[Cài đặt và chạy local](docs/run.md)** · [Demo MVP](docs/mvp.md) · [Tiến độ](docs/development-roadmap.md#current-state) · [Tài liệu theo việc](docs/index.md)

## Làm tiếp với AI

Đọc [AGENTS](AGENTS.md) rồi chọn một luồng từ root.

```powershell
python scripts/feature-context.py --mvp
```

[Đăng ký bằng OTP](docs/run.md#https-đăng-ký) dùng HTTPS và Mailpit. Sau khi xác minh BE, ghi [UI handoff](docs/system/stitch-workflow.md#regional-handoff) theo [mẫu đăng ký](docs/features/F01-01_dang-ky-va-xac-minh-email-bang-otp/technical-spec.md#ui-handoff), rồi tích hợp theo [DESIGN](DESIGN.md) và [quy ước code](docs/system/engineering.md).

> Đọc AGENTS.md, làm tiếp theo MVP. Tái sử dụng BE đã có bằng chứng, ghép UI, kiểm luồng nghiệp vụ và kết nối thực. Giao URL và cách thử để mình test tay. Không tự viết hay chạy test tự động.

[Quy trình và nghiên cứu](docs/ai-workflow.md) · [Kiến trúc](ARCHITECTURE.md)
