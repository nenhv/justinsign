# F01-01 · Tách backend theo capability

## F01-01 BE

Revision: Working tree chưa có Git HEAD. SHA-256 chuẩn hóa LF ở cuối. Giữ [baseline](2026-12-25-s01-registration.md#f01-01-be) theo revision trước refactor.
Fixture: Node 24.11.0, npm 11.6.1, Express 5.1.0, PostgreSQL test trustsign_p01a có marker, SET LOCAL ROLE, Mailpit loopback. Địa chỉ, password và key synthetic. Docker context desktop-linux, server 29.10.2. Sau lỗi sandbox npipe, kiểm tra read-only docker compose ps -a thấy postgres và mailpit healthy. Không setup hoặc reset.
Command: npm.cmd run typecheck, npm.cmd run lint, npm.cmd run build, npm.cmd run test:p01a, npm.cmd run test:registration-issue -w @trustsign/api, npm.cmd run test:p01b -w @trustsign/api. Tất cả exit 0 ở lần cuối tương ứng.
Observed: Baseline issuance 1/1 và P01b 3/3. Thêm TC13 trước khi tách thấy POST kèm query thừa nhận 202 thay vì 422. Sau khi sửa, P01a 1/1, issuance 1/1. Lần đầu P01b 8/9 vì thêm cookie trùng đã dùng đủ quota nên replay nhận 429. Đã kiểm riêng RATE_LIMITED và replay 422 sau khi tiến đồng hồ admission 15 phút. Chạy lại P01b 9/9, gồm 6 case mới trong registration-boundaries. Không tăng quota.
Gate: P01a regression PASS trên fixture đã migrate. P01b scoped BE regression PASS cho các assertion dưới đây. Không chạy down/up, P01c, browser B4, FE hay nghiệm thu. TC14 về audit của worker còn mở.
Result: PASS

- AC-F01-01-01 · registration.routes/controller/schema → createRegistrationService → issueRegistration và completeRegistration. Test issuance và P01b trên HTTP, PG, SMTP quan sát pending chưa có credential, đúng hai mail sau resend, cookie đúng header, mật khẩu cuối khớp Argon2id và tài khoản ACTIVE với PERSONAL/OWNER.
- AC-F01-01-02 · rotateRegistrationProof, checkProof và deliverRegistrationMail. Cooldown 59/60 giây, cookie sai/trùng hoặc thiếu, proof cũ, sai code đủ năm lần, hết hạn sau chờ khóa, đổi proof trong KDF, single fence, retry 30/60 giây, tối đa ba lần, UNKNOWN không phát lại. Hai lần nhận thư dùng Mailpit thật. Nhánh lỗi SMTP và lease dùng sender hoặc trạng thái fixture kiểm soát với PG thật.
- AC-F01-01-03 · createApp chỉ ghép ba POST khi bật registration. Không mount login hay certificate. Xác minh thành công trả VERIFIED/LOGIN, không có session trong PG. M11 chưa kích hoạt.
- AC-F01-01-04 · Hai verify song song cho một 200 và một 422. Xung đột workspace không để lại credential hay consume proof. Vi phạm ràng buộc audit khi issue rollback toàn transaction. Replay trả 422 sau khi quota mở lại.
- TC-F01-01-13 · Cả ba POST từ chối query đơn và lặp trước admission, trả Problem 422 no-store, không set cookie. So trạng thái PG trước và sau, giữ nguyên challenge và số credential. SELECT read-only cho readiness kiểm được cả hai migration và grant hiện hành.
- TC-F01-01-14 · NOT_RUN. [Audit SERVICE của worker](../system/implementation-status.md#chênh-lệch-khi-rà-soát-source-s01) là thay đổi nghiệp vụ persistence tách riêng. Không dùng kết quả delivery để đóng kiểm tra này.

## Phạm vi kỹ thuật

[Mapping hiện hành](../system/engineering.md#mapping-refactor). Tách controller, schema, service và SQL theo owner. `server.ts` ghép public query IAM vào M18. Worker kiểm lại thời gian DB sau khóa attempt trước khi cho phép gửi. Cấu hình, kiểm migration/privilege và adapter nằm ngoài domain. Không thay model, DDL, grant, dependency hoặc API hợp lệ.

Đối chiếu tĩnh 21 file TypeScript và 31 cạnh import tương đối. Không thấy vòng, module import repository của owner khác, infrastructure import domain, hoặc SQL qua `.query` trong module ngoài repository. Kiểm này chỉ áp dụng source hiện tại.

Unit test kiểm cấu hình, startup không bật router, đầu vào Unicode/cookie, giới hạn hai Argon2id thật, client lỗi khi rollback, không replay COMMIT bất định và poller dừng claim, chờ dispatch hoàn thành. Các nhánh lỗi readiness, client lỗi và timer dùng test double. Chưa gửi signal tới tiến trình server thật, chưa chứng minh hard timeout 35 giây hoặc cookie enforcement trên browser.

Tiếp tục theo [roadmap](../development-roadmap.md#current-state). Rank kế tiếp F01-02 chỉ proof T01–03 khi đủ tiền đề. Xử lý TC14 trước khi đóng Slice S01.

## Đối chiếu đường dẫn cũ

Các liên kết source ở [bản audit trước](2026-12-25-roadmap-context-audit.md) mô tả revision trước khi tách. Bản cũ có digest trong [journal gốc](2026-12-25-s01-registration.md). Tra vị trí hiện hành bên dưới.

| Tài liệu lịch sử | Đường dẫn trước refactor | Nơi đọc hiện tại |
|---|---|---|
| [Audit](2026-12-25-roadmap-context-audit.md) | `apps/api/src/modules/iam/registration/registration-router.ts` | [registrationRouter](../../apps/api/src/modules/iam/registration/registration.routes.ts) và [controller](../../apps/api/src/modules/iam/registration/registration.controller.ts) |
| [Audit](2026-12-25-roadmap-context-audit.md) | `apps/api/src/modules/notifications/registration-mail-worker.ts` | [deliverRegistrationMail](../../apps/api/src/modules/notifications/email-verification/registration-mail-worker.ts) và [reconcileNotificationAttempt](../../apps/api/src/modules/notifications/email-verification/email-verification.service.ts) |

## SHA-256 LF

- apps/api/package.json 0fb0970fca85d263512357ab3f818a639ed854152a9b03367bb85c3a554ac9ea
- apps/api/src/app.ts 954ad16deca163558ea93d614b5f173db284882aa2de5f404698e8e7582d7501
- apps/api/src/config/registration.ts b059170510f3a72800a51c8bc72738a06c9822235b670a696df0ddf3ef8cdc6f
- apps/api/src/infrastructure/database/readiness.ts 4a6928da7125e6e0d866d4858c7bea350b28e265ee019ba6f004bf34a932d1cb
- apps/api/src/infrastructure/database/registration-transaction.ts d291c16c0046668e9ed9b8f447e81cbcd90a19c63ad299487b5042c23daa835d
- apps/api/src/infrastructure/mail/mailpit.ts 49b52641593a1e3dd394fe271ff4bd3548a09e35b69145787934b66e4ffa3dfe
- apps/api/src/modules/audit/account/account.repository.ts 039f08a42f3b2f16d5331335f2cb1e289f32bdd38cbef721dfa15955981afd0f
- apps/api/src/modules/audit/account/account.service.ts 9c88ed3c9ff8048453c5808823f4064e3259c0746f33cb65b73c69c375cb1a2c
- apps/api/src/modules/iam/registration/dispatch-proof.ts 8d564c9dca12842d1adc8d7b32222ba039bd38a19d09f754a2c6c70ee80c4440
- apps/api/src/modules/iam/registration/email-proof.ts 973767a2a8d6d01b1ca6297a0084a3a558ec53d5fe94b405c6b1922fba257fa2
- apps/api/src/modules/iam/registration/registration.controller.ts 716ba8ed43aa7f3ecd3c278ab01bf2fbbbf29c0e9e0259d5f3da85b911588d4a
- apps/api/src/modules/iam/registration/registration.repository.ts af050ac0e8f5b536a95276b20efe752c3116f9b28e1eed1d6bcd38cdc37efc5c
- apps/api/src/modules/iam/registration/registration.routes.ts 8832a7bccd33e3531f99af08c3d355fe73f3083552ea93f1dfebfe2d57688310
- apps/api/src/modules/iam/registration/registration.schema.ts f7ba94886df74a051b6747102b84234096ff41565763c13a187eb75707463aca
- apps/api/src/modules/iam/registration/registration.service.ts d1772fdde591b706233d688215241ae136c2e095705281908b7a1a02ef0d4468
- apps/api/src/modules/iam/registration/registration.types.ts c34b6d3fd844d2c6a00c850c181cf09d5689c9ae997b985ad083c82e5f718e9c
- apps/api/src/modules/notifications/email-verification/email-verification.repository.ts 1cecec0ca369005a32b618a48329f46e3c65bb4d8112d8922a547631ca7e3fcc
- apps/api/src/modules/notifications/email-verification/email-verification.service.ts 3590ba58d98a5dcb7dafab20fdad342704cf25e598a5beae59fae00c798df59f
- apps/api/src/modules/notifications/email-verification/registration-mail-worker.ts c8d2933c552ee35269d33dbcd88f72c7f5339e84bbc4ed2961d7fed3beffc00e
- apps/api/src/modules/workspace/membership/membership.repository.ts de1f1c91603f14ec138601fe99fbbe403bb035c5ccc66be24891dd0ab44458c4
- apps/api/src/modules/workspace/membership/membership.service.ts 4a6928fafa1cf0c95d020f7b6c7c6d68d468181ac93ee8fffdadc2d8c97dc5dd
- apps/api/src/server.ts f145b239a42fd58bf2805c07c41f361b8841da880068200825098b0b7001c6cc
- apps/api/test/p01b.test.mjs 55be903bb153df0f32ceee8183159be1e616bc3db3cea4fe56a9d91f6146a8d2
- apps/api/test/registration-boundaries.test.mjs 1d7fecadb618df06c3a360599c678b0d0f505360764b32334db320899580e448
- apps/api/test/registration-issue.test.mjs 1a47a87777a27ff78ae0514df846a08fdaad9b39a121ef8aa5c159b1598a8506
