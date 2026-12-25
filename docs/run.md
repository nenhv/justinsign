# Chạy TrustSign trên Windows

Chạy PowerShell tại root có `package.json`. Nên tự cài và khởi động. Dừng khi lệnh lỗi. Chỉ dùng môi trường local và dữ liệu giả.

## Thành phần

| Phần | Cần dùng |
|---|---|
| Chạy API | [Node.js 24.x](https://nodejs.org/en/download) với npm. [package.json](../apps/api/package.json) đã chốt Express 5, TypeScript, pg, Argon2, Nodemailer, otplib. Dùng lockfile chung. |
| DB và email | [Docker Desktop](https://docs.docker.com/desktop/setup/install/windows-install/) với Compose. [compose.yaml](../compose.yaml) cung cấp PostgreSQL 18.1 và Mailpit. Không cần cài hai dịch vụ riêng. |
| Viết code | [Git](https://git-scm.com/downloads/win), một coding agent đọc được AGENTS.md, [Python 3.10+](https://www.python.org/downloads/windows/) cho selector. Kiểm docs dùng js-yaml đã có trong cây npm hoặc PyYAML đã có. |
| Thiết kế | [Stitch](https://stitch.withgoogle.com/) dùng trên web. Có thể dán brief thủ công. Không cần MCP, API key hoặc cài thêm agent để dùng cách này. |
| Web | [apps/web](../apps/web/package.json) dùng React, TypeScript, Vite, Tailwind CSS và Lucide. S00 là trang tĩnh, không cần Docker, API hay biến môi trường. |

## Trang chủ công khai

Từ root, dùng Node 24 và npm để cập nhật dependency sau khi thêm workspace web. Với checkout mới đã chạy `npm.cmd ci` thì bỏ qua `npm.cmd install`.

```powershell
npm.cmd install
npm.cmd run dev:web
```

Chờ Vite báo `Local: http://localhost:53001/` rồi mở [trang chủ](http://localhost:53001/). Dùng Tab, Enter và phím mũi tên để thử các liên kết và bốn phòng ban. “Tạo tài khoản” mở bản xem trước S01. HTTP khóa thao tác gửi. [Chạy đăng ký thật](#https-đăng-ký). Dừng bằng Ctrl+C.

Kiểm tra riêng trang chủ bằng `npm.cmd run build -w @trustsign/web` và `npm.cmd run lint -w @trustsign/web`. Build chạy cả TypeScript. Các bước Docker, DB và tạo khóa bên dưới chỉ dành cho API.

## Lần đầu

```powershell
node --version
npm.cmd --version
python --version
docker compose version
npm.cmd ci
```

Dùng [npm ci](https://docs.npmjs.com/cli/v11/commands/npm-ci/) trên checkout mới hoặc khi cần đồng bộ lockfile. Lệnh thay thế `node_modules` hiện có. Không chạy lại mỗi lần dev.

**Tạo cấu hình đăng ký trên checkout mới**. Đoạn này đọc [.env.example](../.env.example), tạo hai khóa độc lập, không in ra và từ chối ghi đè. Chỉ chạy trên máy dev của Nên.

```powershell
if (-not (Test-Path -LiteralPath .env)) {
  node --input-type=module -e "import fs from 'node:fs'; import {randomBytes} from 'node:crypto'; const base=fs.readFileSync('.env.example','utf8'); const body=base.replace(/^REGISTRATION_OTP_(DERIVATION|VERIFIER)_KEY=$/gm, line=>line+randomBytes(32).toString('hex')); fs.writeFileSync('.env',body,{flag:'wx',mode:0o600})"
}
```

Nếu đã có `.env`, giữ nguyên khóa đang dùng. Kiểm tra cấu hình bằng lệnh sau, không gửi file vào chat.

```powershell
node --env-file=.env --input-type=module -e "import {serverConfig} from './apps/api/src/config/registration.ts'; const c=serverConfig(process.env); console.log(c.registration ? 'Registration configured' : 'Foundation only')"
```

Nếu thấy `Foundation only` hoặc `Registration disabled`, API vẫn nghe cổng nhưng các route đăng ký trả 404. Với `.env` cũ thiếu biến, dừng API bằng Ctrl+C rồi chạy từ root.

```powershell
npm.cmd run setup:registration
npm.cmd run dev:api
```

Lệnh setup chỉ thêm biến còn thiếu, giữ khóa cũ và không in khóa. Nếu đã có dòng gán trống, xóa riêng dòng trống mà lệnh báo rồi chạy lại. Không thay khóa đã dùng. Chờ `Registration enabled`. Giữ Vite HTTPS đang chạy. Nếu cần kiểm tra kết nối mà không gửi thư, dùng POST thiếu Origin qua proxy.

```powershell
node --use-system-ca -e "fetch('https://localhost:53001/api/v1/auth/register',{method:'POST'}).then(r=>console.log(r.status))"
```

403 là đúng với yêu cầu thiếu Origin. 404 nghĩa là chưa có route. Chỉ nhập dữ liệu giả ở giao diện để Nên kiểm tra gửi mã qua Mailpit.

## Mỗi phiên

```powershell
docker compose up -d --wait postgres mailpit
docker compose ps
Test-NetConnection 127.0.0.1 -Port 11025 -InformationLevel Quiet
npm.cmd run db:migrate
npm.cmd run dev:api
```

- PostgreSQL cần healthy ở `127.0.0.1:55432`. SMTP trả True. [Hộp thư Mailpit](http://127.0.0.1:18025) chỉ dùng địa chỉ synthetic. [Healthcheck Compose](https://docs.docker.com/compose/how-tos/startup-order/) và kiểm SMTP là hai phép kiểm riêng.
- [Runner](../apps/api/scripts/migrate.mjs) kiểm DB fixture có marker và checksum, áp dụng phần thiếu của `001_s01` và `002_registration_grants`. Sai marker hoặc checksum thì dừng và đối chiếu cấu hình, không xóa volume hoặc rollback để chạy lại.
- API báo `TrustSign foundation listening on http://127.0.0.1:53000`. Mở PowerShell thứ hai tại root, kiểm route bằng POST thiếu Origin. [Preflight](../apps/api/src/modules/iam/registration/registration.controller.ts) chặn trước ghi DB. Dùng đúng cổng nếu đã đổi cấu hình.

```powershell
curl.exe -s -o NUL -w "%{http_code}" -X POST http://127.0.0.1:53000/api/v1/auth/register
```

**403** cho thấy route có preflight. **404** thì kiểm hai khóa và khởi động lại API. **000** thì kiểm tiến trình/cổng. GET ở root có thể trả 404. Đây chưa chứng minh đăng ký thành công.

## HTTPS đăng ký

**Thiết lập một lần trên Windows**. Nếu đã có chứng chỉ PEM hợp lệ cho localhost và khóa tương ứng, bỏ qua bước tạo. Dùng [WinGet](https://github.com/microsoft/winget-pkgs/blob/master/manifests/f/FiloSottile/mkcert/1.4.4/FiloSottile.mkcert.installer.yaml) khi chưa có mkcert.

```powershell
winget install --id FiloSottile.mkcert --exact --source winget
```

Mở PowerShell mới. [mkcert -install](https://github.com/FiloSottile/mkcert#installation) thêm CA phát triển vào kho tin cậy của máy. Chỉ thực hiện trên máy dev của bạn. Giữ khóa riêng ngoài repo, không chia sẻ `rootCA-key.pem` hay `localhost-key.pem`. CA này chỉ phục vụ HTTPS local, độc lập với CA ký tài liệu.

```powershell
mkcert -install
if ($LASTEXITCODE -ne 0) { throw 'Chưa cài được CA local' }
$folder = Join-Path $HOME '.trustsign'
New-Item -ItemType Directory -Path $folder -Force | Out-Null
$cert = Join-Path $folder 'localhost.pem'
$key = Join-Path $folder 'localhost-key.pem'
if ((Test-Path -LiteralPath $cert) -or (Test-Path -LiteralPath $key)) { throw 'Đã có tệp TLS. Kiểm tra trước khi tạo.' }
mkcert -cert-file $cert -key-file $key localhost
```

**Mỗi lần chạy**. Dừng Vite HTTP bằng Ctrl+C để nhả cổng 53001. Từ root, khởi động PostgreSQL, Mailpit và API theo phần trên. Nếu fixture đã sẵn sàng, chỉ cần chạy `npm.cmd run dev:api` ở cửa sổ thứ nhất. Trong cửa sổ thứ hai, tại root, chạy lệnh sau.

```powershell
npm.cmd run dev:web:https
```

Vite đọc hai tệp trong `$HOME\.trustsign`. Nếu dùng cặp PEM ở nơi khác, đặt cả `$env:TRUSTSIGN_TLS_CERT_FILE` và `$env:TRUSTSIGN_TLS_KEY_FILE` thành đường dẫn tuyệt đối trước khi chạy. Thiếu tệp thì chế độ HTTPS dừng và báo lỗi. Dùng `npm.cmd run dev:web` khi muốn xem trước HTTP và chưa đặt hai biến trên.

Mở [đăng ký](https://localhost:53001/register) khi Vite báo HTTPS và trình duyệt tin cậy chứng chỉ. Vite proxy `/api/v1/` tới API, giữ Origin khớp `REGISTRATION_ORIGIN=https://localhost:53001`. Không bỏ qua cảnh báo TLS. Thiếu chứng chỉ thì chỉ có thể xem trước giao diện HTTP.

Dùng email mới dạng `demo-<id>@example.test`, lấy mã trong [Mailpit](http://127.0.0.1:18025), dùng cùng trình duyệt để hoàn tất. Kiểm tra gửi lại, dán mã, tên mới, mật khẩu không khớp, reload và đổi email. Thành công dừng ở xác nhận, chưa đăng nhập. Dừng Vite và API bằng Ctrl+C ở từng cửa sổ. Nếu cần dừng dịch vụ fixture, dùng `docker compose stop postgres mailpit`.

## Kiểm tra sau khi chạy được

Các lệnh tự động dưới đây dành cho đợt kiểm thử khi Nên yêu cầu. Chọn đúng lệnh theo phần sửa. Trước test DB, dừng API/worker cùng fixture để tránh tranh việc. PostgreSQL và Mailpit vẫn chạy. Không dùng dữ liệu thật. Test có thể tạo và dọn dữ liệu synthetic.

```powershell
npm.cmd run typecheck
npm.cmd run lint
npm.cmd run build
node --test apps/web/test/*.test.mjs
npm.cmd run test:p01a
npm.cmd run test:registration-issue -w @trustsign/api
npm.cmd run test:p01b -w @trustsign/api
npm.cmd run test:p01c -w @trustsign/api
```

P01a cho nền DB, hai lệnh registration-issue và P01b cho đăng ký, P01c cho đăng nhập/MFA trong phạm vi [đã triển khai](development-roadmap.md#current-state). Chỉ dùng thử rollback trên DB synthetic trống khi kiểm migration theo [plan](../plans/2026-12-24-s01-registration/phase-01-foundation-proof.md).
