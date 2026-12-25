# S01 · Đăng nhập và đọc phiên trên fixture

## F01-02 BE

Revision: Working tree chưa có Git HEAD. SHA-256 LF của 47 file là `2ef019ff7a0c6993add90ad8cb89cf8e419881944926c7c222885308792c764a`. Tập file gồm package-lock.json, apps/api/package.json và trong apps/api các file src/**/*.ts, test/*.mjs, migrations/*.sql. Sắp theo Python sorted(Path) trên Windows. Ghép mỗi đường dẫn POSIX tương đối với một dấu cách, SHA-256 hex nội dung UTF-8 LF và LF cuối dòng rồi băm UTF-8 toàn chuỗi.
Fixture: P01c loopback, Node 24.11.0, npm 11.6.1, Express 5.1.0, pg 8.16.3, argon2 0.44.0. PostgreSQL trustsign_p01a có marker, migration 001/002, SET LOCAL ROLE trustsign_app. Docker Compose postgres và mailpit healthy. [Fixture](../../apps/api/test/p01c.test.mjs) tạo tài khoản synthetic qua registerAccount và verifyEmailProof với khóa ngẫu nhiên, tính code nội bộ, dọn theo ID đã tạo. SMTP thật tới Mailpit chỉ ở P01b.
Command: Từ root, npm.cmd run typecheck, npm.cmd run lint, npm.cmd run build, npm.cmd run test:p01c -w @trustsign/api, npm.cmd run test:p01a, npm.cmd run test:registration-issue -w @trustsign/api, npm.cmd run test:p01b -w @trustsign/api. Exit 0 từng lệnh cuối.
Observed: Test đầu trên HTTP nhận 404 trước khi thêm login. Sau khi ghép route, OPTIONS tự trả 200 thay vì 404. Đã sửa, chạy lại. P01c 11/11 gồm 3 unit và 8 integration. P01a 1/1, issuance 1/1, P01b 9/9. Typecheck, lint, build thành công.
Gate: P01c PASS riêng T01–03 cho các assertion bên dưới. P01c tổng thể còn mở. T04–06 và browser NOT_RUN. P01a và P01b PASS hồi quy trên fixture đã migrate. Chưa kiểm audit SERVICE của M18, giữ TC-F01-01-14 mở.
Result: PASS

### Quan sát theo AC

| Phạm vi | Kỳ vọng và kết quả quan sát |
|---|---|
| AC-F01-02-01 · TC01/02/14 | [loginPassword](../../apps/api/src/modules/iam/authentication/authentication.service.ts) và [unit](../../apps/api/test/authentication.test.mjs) dùng Argon2id thật và dummy, cùng giới hạn hai tác vụ với registration. Sai password, pending, disabled, unknown và block đều 401. Năm lỗi ghi năm DENIED, khóa tới cuối cửa sổ 15 phút. Tạo lại app vẫn bị chặn, hết hạn và đúng password xóa lỗi. Lần 11 trên cùng email trả 429. IP thứ 31 kiểm bằng unit. Sai Origin 403, media, nén, JSON, size, query hoặc field lặp 422. |
| AC-F01-02-01/03 · TC01/03/07 | [createApp](../../apps/api/src/app.ts) chỉ ghép hai operation khi truyền loginProof. PASSWORD có cookie session, HMAC CSRF đúng hash và epoch, xóa preauth. PostgreSQL lưu hash, hạn 24 giờ và idle 30 phút. Factor ACTIVE từ fixture chỉ trả CHALLENGE 5 phút, hash nonce, xóa cookie session/CSRF. Đổi tài khoản cùng cookie thu hồi đúng challenge cũ, giữ challenge thiết bị khác. Preauth và sessionId không đọc được S09. |
| AC-F01-02-01/03 · TC11/12/13 | [getAccountSessions và requireLiveSession](../../apps/api/src/modules/iam/sessions/sessions.service.ts) lấy khóa, kiểm hạn và gia hạn trong cùng transaction. Hai user, nhiều phiên, cùng timestamp, phân trang limit=1 đúng thứ tự và currentSession độc lập trang. Cookie trùng, stale epoch, revoked, disabled, hết hạn tuyệt đối hoặc hết idle trong khi chờ khóa đều 401. PASSWORD bị từ chối khi xuất hiện factor. Row MFA gán từ fixture cho snapshot mfaEnrolled=true. Lỗi pool.connect giả lập cho Problem 503. |
| AC-F01-02-01/03 · TC11/13 | Chờ pg_blocking_pids rồi thay credential_version, auth_version hoặc factor trước khi thả khóa. Cả ba login bị từ chối. Hai login tranh suất issue thứ năm được một 200 và một 401. Sau khi tạo lại app, hai row terminal giả lập đủ mười lỗi, tuổi 15,1 phút, vẫn chặn issue cho tới khi ra ngoài cửa sổ tính theo expires_at. |
| AC-F01-02-01/03 · M14 | [appendLoginFact](../../apps/api/src/modules/audit/account/account.service.ts) ghi PREAUTH với DENIED, PENDING hoặc SUCCESS. Ép correlation_id null ở service gây 23502 tại INSERT audit, kiểm rollback cả ba nhánh bằng PG thật. Không có session, challenge mới hay tăng counter sau lỗi. |
| AC-F01-02-02 | NOT_RUN. Fixture ACTIVE TOTP và row MFA chỉ kiểm nhánh preauth, projection và guard. Chưa có enrollment, verify, tiêu thụ counter hay phát phiên MFA. |
| AC-F01-02-04 | DEFERRED_NOT_RUN. Recovery P1. |

### Ranh giới và bước tiếp

- Tài liệu · Python 3.12.10. `python scripts/docs-index.py` và `python scripts/docs-index.py --check` exit 0, 314 projection khớp. `python scripts/verify-docs.py` thiếu PyYAML, dùng `python scripts/verify-docs.py --js-yaml` có sẵn, exit 0. `python scripts/feature-context.py --next --brief` giữ F01-02 BLOCKED.
- MATCH · T01–03 dùng owner M01 và M14 cùng client, đúng hai operation proof. server.ts chạy registration như trước. Source chưa có quyền admin, workspace hoặc ký trong hai operation. Hồi quy đã chạy lại sau khi dùng chung admission, chuẩn hóa email, KDF và writer M14.
- UNKNOWN · Chưa đo tính đồng đều timing, chưa thử restart OS hay nhiều instance. Quota đầu vào nằm trong process. Test khởi tạo lại Express và đọc lại DB. TC04–06, TC10 và phần verify, reauth, replay, provider, cleanup của TC03/11–14 còn NOT_RUN. CSRF mới kiểm chữ ký cookie phát ra. Browser TC08 và enforcement thật chờ B4.
- DESIGN_GAP · Dừng trước T-F01-02-04. Cần chốt package TOTP và phiên bản, adapter secret synthetic, lifecycle staging và cleanup khi rollback, sau đó chứng minh vector và restart. Giữ rank 2 và gate P01c mở. [Roadmap](../development-roadmap.md#current-state).
