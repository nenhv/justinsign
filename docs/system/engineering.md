# Engineering · TrustSign

Nguồn duy nhất cho coding conventions. [Kiến trúc](../../ARCHITECTURE.md#cấu-trúc-source-chuẩn) chốt cây và owner. [Index](../index.md) trỏ tới nghiệp vụ, guard và contract. [Journal](implementation-status.md#completion-evidence) chứng minh hành vi tại revision đã chạy. [Mapping refactor](#mapping-refactor) ghi vị trí sau khi tách F01-01. Không tự refactor hoặc nhân bản code cũ khi làm feature khác.

**Đọc tối thiểu** · [Thêm capability](#thêm-capability) → [Backend](#backend) và [Express](#express-5-adapter) hoặc [Frontend](#frontend) → đúng ví dụ [F01-01](#f01-01), [F01-02](#f01-02) hay [F01-04](#f01-04) → [Kiểm thử](#kiểm-thử). Chỉ đọc mapping khi chạm code hiện hữu.

## Thêm capability

1. Chọn một luồng bằng [AGENTS](../../AGENTS.md). Trong technical-spec đọc đoạn selector chỉ ra, rồi kiểm owner, quyền, dependency, support, gate, journal, source và package liên quan.
2. Trước khi code, chốt actor/quyền, trạng thái trước/sau, validation, operationId, DTO/status/error, lock order, rollback, audit, fixture và kết quả mong đợi. Đối chiếu [OpenAPI](openapi.yaml), [API](api-contract.md), [schema](schema-registry.json) và [DB](database-schema.md) theo đúng section. Ghi rõ không đổi schema hoặc chốt cột, khóa, FK, unique/check/index, migration và rollback cho phần được duyệt. Không tự đổi trust/contract để vừa source.
3. Tìm capability sở hữu hành vi, kiểm route đã mount và test import. Ghi path đích, operation → public service → repository/owner → test vào spec hiện có. Mở rộng cùng owner trước khi thêm capability. Không sinh thư mục chờ cho các slice sau.
4. Dựng đường đi chính qua repository, service, HTTP và composition root. Khi đã kiểm API và DB theo vùng, xuất [brief Stitch](stitch-workflow.md#regional-handoff), tái dùng component rồi nối UI thật. Chạy được mới gom test. Với worker, kiểm claim, fence, I/O và reconcile trên fixture thật.
5. Ghi evidence, source thực tế và giới hạn theo [quy tắc bàn giao](../../AGENTS.md#sau-khi-code). Dùng generator cho projections. UI-only cần lý do rõ trong metadata, không thêm API giả.

## Backend

**REQUIRED** · Node.js maintained LTS, Express 5, TypeScript strict, REST/OpenAPI, PostgreSQL qua `pg`. Feature-first modular monolith. Dùng npm workspace, một lockfile. Source ES modules theo `apps/api/tsconfig.json` (NodeNext, import tương đối có `.ts`, compiler rewrite lúc build). Thư mục domain/capability dùng kebab-case, file `<capability>.<role>.ts`, hàm/biến camelCase, kiểu PascalCase. Dùng tên command theo operationId khi tương ứng. Tách `import type` cho kiểu. Không dựa vào `dist/` để kết luận hành vi.

Với HTTP capability có nghiệp vụ và DB, bắt buộc đủ **năm file riêng** trong `apps/api/src/modules/<domain>/<capability>/`. Các thao tác chung capability dùng cùng bộ file.

| File | Trách nhiệm và import được phép | Không được làm |
|---|---|---|
| `*.routes.ts` | Đăng ký method/path, thứ tự middleware và controller. Mỗi operation mount một lần | Handler nghiệp vụ, SQL, transaction |
| `*.controller.ts` | Chuyển Request thành input qua schema, lấy context đã kiểm, gọi service, map kết quả thành DTO/status/header/cookie hoặc Problem | Policy, query, KDF, mở/commit transaction |
| `*.schema.ts` | Nhận dữ liệu wire chưa tin cậy, validate và normalize theo contract, trả input có kiểu. Không import Express | Tra DB, quyết định quyền hoặc trạng thái nghiệp vụ |
| `*.service.ts` | Sở hữu use case, authorization theo resource/state, lock order, quyết định commit/rollback, gọi repository và public owner bằng cùng client | SQL, Express Request/Response, cookie HTTP, gọi private repo chéo |
| `*.repository.ts` | Nhận `PoolClient` từ service, SQL tham số hóa, truy vấn có scope, lock/CAS theo lệnh, trả dữ liệu có kiểu và số dòng ảnh hưởng | Tự lấy pool khác, tự commit, policy nghiệp vụ, HTTP, external I/O |

**OPTIONAL** · `*.types.ts` chỉ khi nhiều file cần chia sẻ kiểu. `<domain>.routes.ts` chỉ ghép nhiều router khi cần. Tách helper hoặc use case có tên nghiệp vụ trong capability nếu service khó đọc, giữ service là public entry và SQL ở repository. HTTP không có DB bỏ repository. Worker và internal command bỏ các lớp HTTP không dùng, giữ data access trong repository của owner khi có DB. Không tạo file rỗng, wrapper chuyển tiếp thuần hoặc mỗi hàm một file.

**FORBIDDEN** · Không gom layer global, BaseService/BaseRepository, generic CRUD, bus, DI/CQRS framework, ORM/runner thứ hai, đổi HTTP framework hoặc tách microservice. Chỉ thêm worker chuyên biệt theo nhu cầu thực. Không circular import, kể cả vòng qua barrel. Không dùng type-only để che phụ thuộc runtime. Không import giữa hai app.

### Ownership và transaction

- Service chỉ gọi public service/command/query của capability khác. Không import repository riêng, ghi trực tiếp bảng của owner khác hoặc tự mở transaction lồng. Phân quyền theo [module map](../../ARCHITECTURE.md#4-module-map-and-dependency-rules). Shared chỉ chứa lỗi/helper độc lập domain. Infrastructure chứa adapter kỹ thuật, không import module nghiệp vụ. Ghép dependency cụ thể tại `app.ts`/`server.ts`.
- Service chọn phạm vi atomic. Helper database quản lý BEGIN, role, giới hạn chờ, COMMIT/ROLLBACK, release trong finally, loại client lỗi. Mọi query trong cùng transaction nhận đúng client đó. Ràng buộc DB tại write là bắt buộc. Không dùng check-then-insert thay unique. Không nối input vào SQL.
- S01 theo [protocol](iam-account-delivery.md#transaction-protocol). Lock theo thứ tự owner quy định, xác minh lại sau đợi bằng đồng hồ DB mới. Đếm thất bại hợp lệ và ghi DENIED theo contract trước khi trả lỗi. Chỉ retry toàn command khi chắc chắn abort và trong giới hạn đã chốt. COMMIT bất định cần đọc lại trạng thái bền vững, không phát cookie hay lặp effect mù.
- KDF tốn thời gian, SMTP, provider secret, OpenBao, storage và model chạy ngoài DB transaction. Chụp và kiểm lại binding/version trong transaction quyết định. Với side effect bền vững, commit intent và fence phù hợp trước I/O, kiểm fence khi ghi kết quả. Audit là fact atomic riêng. Không hứa exactly-once cho I/O.

## Express 5 adapter

**REQUIRED** · `app.ts` export `createApp` để ghép router và test HTTP thật. `server.ts` đọc config có kiểu, kiểm DB/migration, khởi động listener, worker và shutdown. Giá trị bắt buộc thiếu hoặc không hợp lệ thì không nhận việc liên quan. Dùng placeholder và secret ngoài repo, chỉ loopback/synthetic cho fixture. Không in env.

1. Chỉ mount operation đã làm dưới `/api/v1`. Phân biệt public, preauth và session. Kiểm method kể cả HEAD/OPTIONS để handler không tự gia hạn session, xử lý 404/method an toàn. Correlation ID do server sinh, no-store cho auth kể cả lỗi. Chỉ tin proxy/network đã cấu hình chính xác, không tin forwarded header tùy ý.
2. Giới hạn admission trước xử lý đắt, Origin chính xác cho mutation, parser theo route. S01 JSON tối đa 8 KiB khi có requestBody, chặn nén, body ngoài hợp đồng, sai content type, field thừa, scalar lặp, cookie mơ hồ. Validate cả path, query, body. Áp quota theo identity đã chuẩn hóa trước lookup. Không áp giới hạn body auth cho PDF.
3. Guard giải quyết danh tính và CSRF theo [IAM](iam-account-delivery.md). Service kiểm quyền, liveness và scope trên trạng thái thật trước hiệu ứng. Cookie `__Host-` có Secure, Path=/, không Domain, SameSite và HttpOnly đúng từng loại. Express maxAge tính bằng ms. Set-Cookie từng trường riêng, clear cùng scope. Không wildcard credentialed CORS, bearer localStorage hoặc session store mặc định.
4. Await/return Promise. Express 5 chuyển rejection đến error middleware cuối có bốn tham số. Lỗi callback/stream qua `next(err)`, nếu headersSent chuyển tiếp đúng một lần. Controller map lỗi dự kiến theo [S01](api-contract.md#s01-operation-behavior). Parser và lỗi bất ngờ trả Problem an toàn theo contract, không tự tạo mã mới. Không trả row thô, HTML/stack, trạng thái tồn tại tài khoản. Log allowlist gồm operationId, correlation, kết quả an toàn và latency. Không log URL thô, SQL params, body, PII, proof, token, key, PDF hay prompt.
5. Khi dừng, bỏ readiness, dừng claim/nhận request, drain có giới hạn, giữ fence để reconcile việc bất định rồi đóng pool. Test lỗi startup, parsing, async, release client, dừng giữa dispatch. Health không chứng minh journey.

## Frontend

**REQUIRED** · React, TypeScript, Vite, Tailwind CSS, shadcn/ui và Lucide. [Cây chuẩn](../../ARCHITECTURE.md#cấu-trúc-source-chuẩn) theo layer rồi domain. Dùng PascalCase cho page/component (`SignInPage.tsx`), `useX.ts` cho hook, `<domain>.api.ts` cho adapter. Một chiều từ route tới API.

| Vị trí dưới `apps/web/src/` | Trách nhiệm |
|---|---|
| `main.tsx`, `App.tsx`, `app/`, `provider/`, `assets/`, `index.css` | Bootstrap, ghép ứng dụng, config, provider thực sự dùng, asset được phép và token toàn cục |
| `routes/guards/`, `routes/layouts/`, `routes/` | Navigation, redirect nội bộ an toàn, guard UX, layout. BE luôn xác minh quyền thật |
| `pages/<domain>/` | Chỉ ghép màn hình từ component và hook, không nhúng orchestration hoặc transport |
| `components/<domain>/` | Form/step và interaction nghiệp vụ. Dùng props hoặc hook của domain |
| `components/ui/` | Primitive shadcn, độc lập feature. Dùng token và trạng thái theo [DESIGN](../../DESIGN.md) |
| `components/atoms/`, `molecules/`, `organisms/`, `common/` dưới components | Atomic Design thực dụng cho thành phần tái sử dụng. Atom đơn, molecule kết hợp control, organism là vùng hoàn chỉnh, common cho tiện ích UI đa domain. Mỗi component có một nơi sở hữu |
| `hooks/<domain>/` | Quản lý tương tác, validation UX, pending/error/retry và gọi API. Chặn submit lặp. Xóa state nhạy cảm khi kết thúc hoặc đổi scope |
| `apis/`, `types/`, `lib/` | Adapter có kiểu dùng chung `apis/http.ts`, DTO tái sử dụng, helper thuần và adapter dùng chung. Same-origin, cookie/CSRF theo contract. Không tự retry mutation |
| `stores/` | Chỉ state client chia sẻ thực sự. State form để cục bộ. Dữ liệu server theo session/workspace/resource/version, invalidate khi logout, revoke hoặc đổi scope |

**OPTIONAL** · Chỉ nâng component lên shared khi có nhu cầu thực. Kiểm primitive → shared → domain trước khi thêm. Ví dụ Logo dùng lại có thể là atom, nhóm label/input/error là molecule nếu chưa có thành phần phù hợp, form đăng nhập vẫn ở `components/auth/`. Đã đối chiếu source local KMAEdu `kmaedu-fe/src/pages/auth/LoginPage.tsx` ghép `components/organisms/auth/signin-form`. Chỉ tham khảo cách page ghép component.

**FORBIDDEN** · Không clone shadcn, dựng page nguyên khối, fetch trong JSX, client riêng từng màn hình, cache song song, global store cho mọi form, lưu secret hoặc hardcode account/thao tác thành công. Không tự thêm Axios, Zustand, TanStack Query, React Hook Form hay dependency khác. Kiểm package hiện tại, nhu cầu và phương án đơn giản trước, Nên thực hiện cài đặt.

## F01-01

**Nối UI đăng ký với BE hiện hành.** [Spec và AC](../features/F01-01_dang-ky-va-xac-minh-email-bang-otp/technical-spec.md) · [ca kiểm thử](../features/F01-01_dang-ky-va-xac-minh-email-bang-otp/technical-spec.md#ca-kiểm-thử) · [source và proof hiện tại](../journals/2026-12-25-s01-registration-refactor.md#f01-01-be).

1. B4 theo vùng S01/S02. `pages/auth/RegistrationPage.tsx` → `components/auth/` → `hooks/auth/useRegistration.ts` → `apis/auth.api.ts` → `apis/http.ts`. Ban đầu chỉ email/displayName. S02 nhập OTP và mật khẩu/tên mới, xác nhận mật khẩu chỉ tại UI.
2. Trong `apps/api/src/modules/iam/registration/`, `registration.routes.ts` đăng ký ba POST và middleware. `registration.controller.ts` dùng `registration.schema.ts` cho từng DTO và cookie. Controller gọi `registration.service.ts`, nhận kết quả đã commit, trả ACK 202 và cookie hoặc VERIFIED/LOGIN 200 và clear cookie. Lỗi theo operation, không lộ tài khoản.
3. `registerAccount` và `resendEmailVerification` qua `registration.repository.ts` dùng cùng client với M18 và M14. Pending không credential/session. Duplicate giữ ACK chung. Resend hợp lệ xoay cả challenge và nonce, hủy intent cũ còn trong hàng đợi. Commit typed ACCOUNT intent cùng challenge và audit trước khi worker gửi. Worker kiểm lại binding, lease và fence, UNKNOWN không tự gửi lại.
4. `verifyEmailProof` kiểm OTP và nonce hiện hành, thả lock trước Argon2id, khóa lại và kiểm đúng proof, epoch, hạn và attempt. Consume một lần, credential mới, ACTIVE, M03 PERSONAL/OWNER và audit cùng commit. Lỗi rollback toàn bộ. Không tự login hay cấp cert. Regression gồm concurrency, pre-hijack, cookie cũ, failure sau consume và worker mất kết quả.

## F01-02

**02-02 đã có [proof T01–03](../journals/2026-12-25-s01-login-proof.md#f01-02-be). [T04](../journals/2026-12-25-s01-enrollment.md#f01-02-be) đã kiểm enrollment. T05–07 còn mở.** [Spec và task](../features/F01-02_dang-nhap-va-mfa-totp/technical-spec.md) · [TC 01–14](../features/F01-02_dang-nhap-va-mfa-totp/technical-spec.md#ca-kiểm-thử). Đọc [Backend](#backend) và [Express](#express-5-adapter). Các file dưới `apps/api/src/modules/iam/` dùng chung cho các endpoint trong từng capability.

```text
authentication/
  authentication.routes.ts       loginPassword, verifyLoginMfa, beginMfaEnrollment, confirmMfaEnrollment
  authentication.controller.ts   DTO, Problem, cookie preauth hoặc session/CSRF theo kết quả
  authentication.schema.ts       body, challengeId, factorId và validation từng operation
  authentication.service.ts      password, preauth, TOTP, enrollment, transaction và audit
  authentication.repository.ts   truy vấn và lock user, credential, challenge, factor
sessions/
  sessions.routes.ts             getAccountSessions
  sessions.controller.ts         input và DTO snapshot/pagination
  sessions.schema.ts             cookie, cursor, limit và shape request
  sessions.middleware.ts         đọc context HTTP, gọi public guard, không query trực tiếp
  sessions.service.ts            live guard, đọc self, issue/rotate/revoke cần cho enrollment
  sessions.repository.ts         query có scope, live snapshot, lock, CAS và lưu session
```

- `app.ts` ghép mỗi router đúng một lần. `server.ts` nối config và provider. Không cần router domain nếu không có logic ghép riêng. Guard chỉ dùng khi operation yêu cầu session, không áp guard session cho login hoặc preauth. Không dựng auth giả, không sửa F01-01 để khớp mẫu.
- Ngoài IAM, dùng `modules/audit/account/account.service.ts` và `account.repository.ts` cùng thư mục cho fact M14 mới. `appendRegistrationFact` trong `account.service.ts` chỉ biết các fact đăng ký. Không tái sử dụng tên sự kiện đăng ký cho đăng nhập. `authentication/enrollment.ts` điều phối T04 qua public service. Fixture dùng `infrastructure/secrets/totp.ts` với otplib 13.6.0.
- `loginPassword` dùng admission và Argon2id thật/dummy ngoài transaction. Kiểm lại password hash/version, auth_version, account và factor dưới lock theo [IAM](iam-account-delivery.md#transaction-protocol). Ghi lỗi đủ điều kiện trước generic denial. Khi tài khoản hợp lệ chưa có ACTIVE TOTP, chỉ cấp PASSWORD cho self scope. Có ACTIVE TOTP thì chỉ challenge và preauth bound, clear session/CSRF theo contract, không cấp quyền.
- `verifyLoginMfa` cần đúng cookie, challenge, purpose, epoch, TTL và budget tích lũy. Kiểm counter mới hơn cả counter enrollment, consume và tạo MFA session đúng một lần cùng audit. Chỉ gửi cookie thành công sau commit. Không suy ra quyền workspace/ký.
- `beginMfaEnrollment` và `confirmMfaEnrollment` yêu cầu session hợp lệ, Origin/CSRF và đúng binding. Reauth mật khẩu khi bắt đầu. Stage secret ngoài transaction, chỉ giữ ref, trả URI một lần no-store. Khi lỗi, reconcile trước cleanup để không xóa secret còn được tham chiếu. Confirm cùng session, counter đầu tiên, activate, đổi epoch, thu hồi và xoay session trong cùng transaction. Không tự viết TOTP.
- Một chiều `authentication.service.ts` → public command `sessions.service.ts` với cùng `tx` → `sessions.repository.ts`. Sessions không import ngược authentication. Snapshot được đọc trong M01 bằng query có scope, không truy cập private repo chéo. M14 ghi fact qua public owner cùng transaction. `getAccountSessions` trả đủ user, currentSession độc lập trang, mfaEnrolled, items và nextCursor thật. Không endpoint bootstrap.
- B4 khi có route thật. S03/S04 `pages/auth/SignInPage.tsx` và S09 `pages/auth/AccountSecurityPage.tsx` → `components/auth/` → `hooks/auth/useSignIn.ts` hoặc `useAccountSecurity.ts` → `apis/auth.api.ts` → `apis/http.ts` → Express → service → PostgreSQL. CHALLENGE tới S04, thành công tới S09 qua live read. 401 xóa state, 503 chặn nội dung riêng và cho thử lại. Không cache seed, OTP hay cookie.

## F01-04

[Spec](../features/F01-04_quan-ly-phien-dang-nhap-va-dang-xuat/technical-spec.md) · [test](../features/F01-04_quan-ly-phien-dang-nhap-va-dang-xuat/technical-spec.md#ca-kiểm-thử). Mở rộng đúng sáu file `sessions/` của [F01-02](#f01-02). Giữ một `getAccountSessions` và guard. `loginPassword` chỉ là dependency và ca regression. Bổ sung `revokeAccountSession` và `logout`, kiểm self, Origin/CSRF, phiên sống, lock có thứ tự, thu hồi đúng scope, epoch và audit theo contract. Clear cookie theo kết quả đã commit. Tái sử dụng S09 tại B4. Không mount lại login, tạo store khác hoặc cấp admin kill.

## Kiểm thử

- Với MVP có UI, mặc định kiểm tra luồng nghiệp vụ, mapping UI → API và kết nối qua đúng origin rồi giao Nên test tay theo [quy trình](../mvp.md#quy-trình). Không tự viết hay chạy test, assertion, Playwright hoặc regression trong lượt này.
- Khi Nên yêu cầu kiểm thử tự động, chọn ca theo rủi ro và phạm vi thay đổi. Chỉ chạy lại proof cũ khi thay đổi ảnh hưởng đến nó. Các lệnh dưới là danh mục dùng cho đợt kiểm thử.
- Nếu thiếu Playwright thì không tự cài. Dùng kết quả browser thật do Nên xác nhận hoặc giữ NOT_RUN. Không suy cookie, quyền hay rollback từ giao diện. [Thực hành Playwright](https://playwright.dev/docs/best-practices)

**Khi viết test backend** · Dùng `node:test` và `node:assert/strict` tại `apps/api/test/*.test.mjs`, import source `.ts` như [P01b](../../apps/api/test/p01b.test.mjs). Giữ [fixture](../../apps/api/scripts/fixture.mjs) synthetic và [migration runner](../../apps/api/scripts/migrate.mjs) duy nhất. Unit kiểm quyết định thuần, integration dùng PostgreSQL thật, API qua `createApp` với HTTP loopback thật. Một file có thể chứa nhiều cấp test có tên phân biệt. Chỉ dùng Mailpit local cho delivery. Không lấy mock thay proof.

| Feature và gate | Unit | Integration, API và phạm vi |
|---|---|---|
| B0/B1 · P01a | Không thay thế proof bằng unit | `p01a.test.mjs` hiện có, catalog, constraint, role, rollback. Kiểm migration/rollback chỉ trên fixture cô lập phù hợp |
| F01-01 · P01b · AC01–04 | `p01b.test.mjs` kiểm encoding và normalization. `registration-boundaries.test.mjs` kiểm schema, giới hạn KDF, startup, transaction và poller | `registration-issue.test.mjs` cho transaction cấp proof. `p01b.test.mjs` cho HTTP, PG, SMTP, race và fence. Xem journal để biết assertion thực sự đã chạy |
| F01-02 · P01c · AC01–03 | `authentication.test.mjs` cho schema, admission, KDF và cursor. `totp.test.mjs` kiểm vector, counter và kho seed | `p01c.test.mjs` cho API + PG, provider enrollment T04, TC 01–07 và 10–14 theo phần BE. TC08 và phần browser chờ B4, TC09/AC04 deferred P1 |
| F01-04 · P01c · AC01 | Đích `sessions.test.mjs` cho validation, cursor và deadline | Mở rộng `p01c.test.mjs` cho TC 01–08 phần BE, hai user, nhiều phiên, CSRF, revoke/logout race, rollback audit. Browser và UI tách riêng |

Từ root, chạy lệnh có thật theo phạm vi thay đổi. Chạy nhóm build/lint/typecheck một lần. Test mới chỉ chạy khi đã có file và fixture. P01c hiện chỉ chạy T01–04.

```powershell
npm.cmd run typecheck
npm.cmd run lint
npm.cmd run build
npm.cmd run test:p01a
npm.cmd run test:registration-issue -w @trustsign/api
npm.cmd run test:p01b -w @trustsign/api
npm.cmd run test:p01c -w @trustsign/api
```

Test API phải kiểm method, parse/size, Origin, CSRF khi áp dụng, cookie, error path, role/scope, revocation, expiry sau lock, race và rollback. Đối chiếu route thực với các operation thuộc checkpoint. Tách HTTP headers khỏi browser enforcement. B4 cần người dùng kiểm thật. [Gate](vertical-slices.md) P01a/b/c và browser claim áp dụng phải đủ trước khi đóng S01. Chỉ reuse proof cùng checkout còn đúng revision và phạm vi. Ghi claim → file/symbol → test, fixture và expected/observed → verdict trong [journal](implementation-status.md#completion-evidence). Index xanh chỉ kiểm tài liệu.

## Mapping refactor

Đã tách source theo [kiến trúc](../../ARCHITECTURE.md#cấu-trúc-source-chuẩn). Các đường dẫn dưới đây tính từ `apps/api/src/`. Xem [journal gốc](../journals/2026-12-25-s01-registration.md) và [kết quả sau refactor](../journals/2026-12-25-s01-registration-refactor.md#f01-01-be) theo đúng revision.

| Phạm vi | Trách nhiệm sau refactor |
|---|---|
| `app.ts` và `server.ts` | App mount ba POST khi có config. Server ghép pool, public query IAM, SMTP loopback, poller và thời hạn shutdown. |
| `config/registration.ts` và `infrastructure/database/readiness.ts` | Cấu hình có kiểu, kiểm migration 001 và 002 cùng các grant cập nhật intent khi bật đăng ký. |
| `modules/iam/registration/` | Năm lớp như [F01-01](#f01-01). `registration.types.ts` chia sẻ input. `issueRegistration` và `rotateRegistrationProof` dùng transaction do service mở. `completeRegistration` kiểm proof trước và sau Argon2id. |
| `modules/iam/registration/dispatch-proof.ts` | `createDispatchProof` cấp hàm đọc có khóa và tạo nội dung sau khi kiểm fence. `email-proof.ts` giữ thuật toán nội bộ IAM. M18 không nhận key hoặc import IAM. |
| `modules/notifications/email-verification/` | `email-verification.service.ts` quản lý queue, claim, lease và reconcile. SQL ở `email-verification.repository.ts`. `registration-mail-worker.ts` điều phối SMTP sau commit. [Audit SERVICE còn thiếu](implementation-status.md#chênh-lệch-khi-rà-soát-source-s01). |
| `modules/workspace/membership/` | `createPersonalOwner` ở `membership.service.ts` ghi qua `membership.repository.ts` với client do IAM truyền. |
| `modules/audit/account/` | `appendRegistrationFact` ở `account.service.ts` chọn event theo allowlist. `account.repository.ts` nhận cùng client và ghi INSERT. |
| `infrastructure/database/registration-transaction.ts` và `infrastructure/mail/mailpit.ts` | Adapter quản lý transaction và SMTP cục bộ. Không import domain. |

Khi sửa tiếp, kiểm regression theo đúng trách nhiệm trong [bảng test](#kiểm-thử). Không sửa digest/journal lịch sử hoặc biến refactor thành rank chặn F01-02.
