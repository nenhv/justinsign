# F01-02 · Quyết định provider synthetic

## Chuẩn bị T04

Revision: Working tree chưa có Git HEAD. SHA-256 UTF-8 LF của apps/api/package.json là `1cbe600661cfd509d1a2b4dd174c2c544363d9886d89e4a063aac2dc105cd1c0` và package-lock.json là `2524e95ebcde6da46bc10dabb22079989425cf9e8cfab1416b7cbd16cd6d10cd`.
Fixture: Windows, Node 24.11.0, npm 11.6.1, workspace @trustsign/api. PostgreSQL và Mailpit healthy.
Command: npm.cmd view otplib@13.6.0 version engines --json --fetch-retries=0 --fetch-timeout=7000 và npm.cmd install --package-lock-only --ignore-scripts --no-audit --no-fund --fetch-retries=0 --fetch-timeout=12000 -w @trustsign/api. Cả hai gặp EACCES trong sandbox và exit 0 khi được cấp quyền truy cập registry.
Observed: MATCH · Registry trả 13.6.0. Manifest, workspace trong lock và entry otplib khớp. Thêm 9 entry, 222 entry cũ giữ version và integrity. npm.cmd ls otplib -w @trustsign/api --depth=0 trả empty, exit 1. Sau khi tạo lockfile, Node chưa tìm thấy gói trong đường dẫn của workspace.
Gate: P01c T04 NOT_RUN. [Bằng chứng T01–03](2026-12-25-s01-login-proof.md#f01-02-be) thuộc revision trước. AC-F01-02-01/02/03 còn các phần enrollment và verify. AC-F01-02-04 deferred P1.
Result: NOT_RUN

Nên giao quyền chọn phương án. Đã chốt [profile local và vòng đời seed](../features/F01-02_dang-nhap-va-mfa-totp/technical-spec.md#provider-p01c). Fixture tự sinh khóa độc lập khi chạy test. Runtime provider, kiểm quyền đọc, restart, quota và xử lý rollback vẫn UNKNOWN.

Nên chạy trong PowerShell từ root theo [quy định setup](../../AGENTS.md#khi-thực-hiện).

```powershell
Set-Location E:\x\justinsign
npm.cmd install -w @trustsign/api --no-audit --no-fund
npm.cmd ls otplib -w @trustsign/api --depth=0
```

Tín hiệu sẵn sàng là hai lệnh npm exit 0 và thấy `otplib@13.6.0`. Đối chiếu lockfile, ESM và kiểu TypeScript thực tế trước khi mở T04. Chạy vector riêng và test adapter trước enrollment. Kiểm điều kiện sang T05 theo [roadmap](../development-roadmap.md#current-state).
