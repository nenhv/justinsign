# S01 · T04 đăng ký TOTP trên fixture

## F01-02 BE

Revision: Working tree chưa có Git HEAD. SHA-256 LF của 51 file theo [cách tính T01–03](2026-12-25-s01-login-proof.md#f01-02-be) là `90075f939cf5a85bd41079c2c23eec62a9c6e6588db2129eec0071d6ca5bd869`. Manifest API bổ sung test TOTP sau khi xác nhận hai digest trong [thiết kế](2026-12-25-s01-totp-design.md#chuẩn-bị-t04).
Fixture: Windows, Node 24.11.0, npm 11.6.1, Express 5.1.0, pg 8.16.3, argon2 0.44.0, otplib 13.6.0. PostgreSQL trustsign_p01a có marker, 001/002 và SET LOCAL ROLE trustsign_app. HTTP Express loopback. Tài khoản qua registration synthetic. Thư mục tạm ACL riêng và khóa ngẫu nhiên theo test. Mailpit local cho hồi quy P01b.
Command: Từ root chạy npm.cmd ls otplib -w @trustsign/api --depth=0, node --test apps/api/test/totp.test.mjs, npm.cmd run typecheck, npm.cmd run lint, npm.cmd run build, npm.cmd run test:p01c -w @trustsign/api, npm.cmd run test:p01a, npm.cmd run test:registration-issue -w @trustsign/api, npm.cmd run test:p01b -w @trustsign/api. Lần cuối từng lệnh exit 0.
Observed: ESM và bản cài khớp lock. Vector qua trước khi thêm adapter, test kho seed thất bại do thiếu module. HTTP trả 404 trước khi ghép route. Typecheck và build báo TS2345 cho factorId có thể là mảng. Schema đã từ chối input này và có unit regression. Cuối cùng typecheck, lint, build PASS. P01c 20/20 gồm 4 unit schema/KDF, 2 provider và 14 HTTP/PG. P01a 1/1, issuance 1/1, P01b 9/9.
Gate: PASS riêng P01c T04 enrollment trên fixture và hồi quy T01–03. G-IAM-06 có bằng chứng API/PG dưới đây. P01c tổng thể còn mở. T05, T06 và B4 NOT_RUN. Audit SERVICE M18 của F01-01 còn mở.
Result: PASS

### Đối chiếu theo AC

- AC-F01-02-01 · TC06/10/11/14. [beginMfaEnrollment](../../apps/api/src/modules/iam/authentication/enrollment.ts) chỉ cho phép phiên PASSWORD còn sống, Origin và HMAC CSRF khớp. Thử cookie từ phiên khác, thiếu header và Origin sai đều 403. Bốn lần sai login và một lần sai reauth khóa chung credential, login 401 và enrollment 429. Đổi credential_version sau stage trả 409, hết idle trả 401, cả hai dọn seed và không tạo factor.
- AC-F01-02-01/03 · TC06/10. [HTTP và PostgreSQL](../../apps/api/test/p01c.test.mjs) quan sát factor lạ, sai account hoặc phiên khác trả 403, số lần sai vẫn 0. Sai định dạng 422. Sau khi chờ khóa qua hạn, xác nhận trả 410 và dọn seed. Năm mã sai song song tạo năm DENIED, bốn 401 và một 429, chuyển REVOKED, xóa tệp và từ chối cả mã đúng. Bắt đầu lần thứ tư từ phiên khác sau khi tạo lại app vẫn 429. Thay pending chỉ giữ tệp mới.
- AC-F01-02-02/03 · TC05/07/12. [confirmMfaEnrollment](../../apps/api/src/modules/iam/authentication/enrollment.ts) xác nhận mã từ URI 201 no-store sau khi mở lại adapter. Hai request đồng thời được một 200 và một 401. PG ghi đúng counter, ACTIVE, epoch 2 và thu hồi hai phiên. [rotateAfterEnrollment](../../apps/api/src/modules/iam/sessions/sessions.service.ts) cấp phiên MFA mới và CSRF mới. S09 thấy đúng một phiên active, mfaEnrolled=true, không có URI. Enrollment lại 409. Kiểm ACCOUNT/SELF PENDING và SUCCESS. Chưa kiểm MFA từ LOGIN_MFA, quyền admin hay ký.
- AC-F01-02-01/02/03 · TC06/14. [appendEnrollmentFact](../../apps/api/src/modules/audit/account/account.service.ts) lỗi 23502 do correlation_id null ở service làm rollback begin và confirm. Begin dọn seed, confirm giữ PENDING chưa có counter, phiên cũ còn sống và xác nhận lại thành công. Giả lập stage lỗi trả 503. Khi bỏ phản hồi sau COMMIT thật của begin, chỉ một insert được commit và reconciliation giữ tệp còn tham chiếu. Sau khi mở lại, kiểm orphan đủ 15 phút và PENDING hết hạn được dọn, giữ ACTIVE, PENDING còn hạn và orphan mới.
- AC-F01-02-04 · DEFERRED_NOT_RUN, recovery P1.

### Provider và giới hạn

MATCH · [createTotpStore](../../apps/api/src/infrastructure/secrets/totp.ts) và [test provider](../../apps/api/test/totp.test.mjs) chạy sáu vector SHA-1 8 chữ số RFC 6238. Profile runtime 6 chữ số xác nhận biên ±1 step, từ chối ngoài cửa sổ và counter lặp. Tệp mã hóa xác thực ràng buộc UUID account/factor. Kiểm ACL thư mục fixture, sai khóa, ref lệch, tráo tệp, sửa tag và thiếu tệp. [Harness](../../apps/api/test/totp-fixture.mjs) cấp khóa theo lần chạy. DB chỉ nhận ref. Test tạo lại Express và adapter trong cùng tiến trình.

UNKNOWN · Chưa kiểm restart toàn OS, cách ly production, nhiều writer, mất điện thật, trình duyệt, quét QR hay nghiệm thu tay. Chỉ fixture truyền loginProof.store. Chưa mở login công khai. Tiếp tục rank 2 T05 theo [roadmap](../development-roadmap.md#current-state) với verifyLoginMfa, replay counter đã dùng khi enrollment, quota nhiều challenge và rollback thực.
