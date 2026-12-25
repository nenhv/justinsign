# TrustSign · Rà soát thiết kế và context · 2026-12-25

Phạm vi DOCS_STATIC_ONLY. Không triển khai app, tạo migration, cài gói, khởi động dịch vụ, mở browser, chụp màn hình hay thay đổi trạng thái BE/UI. Không có bằng chứng runtime mới. [Roadmap](../development-roadmap.md) vẫn là bảng điều khiển duy nhất.

## Kiểm kê và thẩm quyền

- Root E:\x\justinsign có AGENTS, ARCHITECTURE, DESIGN, CLAUDE, README, docs, plans, scripts và skill. Không tìm thấy DOCS-HANDOFF.md, app package/lock, Compose, migration, source hoặc test ứng dụng. skills-lock.json chỉ quản lý skill. TSX trong tài liệu AdminView là tham chiếu tĩnh.
- Lúc đầu Git báo không phải repository. Lúc kiểm tra lại đã có .git, git status --short báo các thư mục untracked, git diff --cached --name-status trống, git rev-parse --verify HEAD chưa có revision. Không khởi tạo Git, stage, commit hoặc sửa checkout khác. So sánh nội dung trước/sau bằng SHA-256 chuẩn hóa LF, loại .git và .agents. Không có baseline checkout để chạy --baseline. Giữ [nhật ký ban đầu](2026-12-25-greenfield-design.md) độc lập.
- Stack do Nên chọn tại [kiến trúc](../../ARCHITECTURE.md#stack-đã-chọn). Express 5 là adapter duy nhất, xóa tham chiếu Hono còn lại trong quyết định đang dùng. Không có route cũ cần port. Schema và HTTP S01 vẫn là candidate. Đã phân biệt thiết kế được chọn, đề xuất kỹ thuật, hiện trạng source và proof.
- Dùng architecture-patterns cho ownership, postgresql-table-design cho PK/FK/nullability, supabase-postgres-best-practices cho thứ tự khóa, SKIP LOCKED và FK index, nodejs-backend-patterns cho Express lifecycle và api-design-principles cho OpenAPI và Problem. Đã đọc năm SKILL.md, ba reference PostgreSQL về khóa và FK, phần error middleware của Node. Không thực thi snippet hay truyền credential. Không áp dụng repository bắt buộc, Supabase runtime, tự thêm index cho mọi FK, claim queue trước khóa user, wrapper async, log stack/URL thô hoặc trả lỗi tiết lộ email. Các skill không chứng minh PKI, PAdES hay hành vi runtime.

## Findings và quyết định

| Mức | Evidence và nguyên nhân | Hệ quả, chỉnh sửa và giới hạn | Kiểm chứng |
|---|---|---|---|
| CRITICAL nếu triển khai sai | [Schema](../system/database-schema.md) ràng buộc cùng tài khoản, nhưng cùng user vẫn có thể có LOGIN_MFA. Một số tiêu chí P01a gộp sai purpose với lỗi FK. | Không thể suy quyền gửi từ FK. Phân tách kiểm tra SQL và kiểm tra tại owner/worker, dùng giờ sau khóa, kiểm tra lại trước SMTP. Giữ một intent làm outbox và attempt riêng. Cần thêm công kiểm tra ở service, không tạo bảng mới. | B1-02 bắt FK khác tài khoản. TC-F01-01-11 bắt cùng tài khoản sai purpose và lease. Cả hai NOT_RUN. |
| MAJOR | F01-01 có mô tả gửi lại trong cooldown, thiếu hai operationId ở spec. Trộn lỗi nonce với proof hết hạn và từng coi tab mới như browser mới. | Đồng bộ [IAM](../system/iam-account-delivery.md#transaction-protocol), generic denial/decoy, trạng thái trước và sau KDF, audit, cookie và activation. Có thể phải resend thủ công. Không tuyên bố chống sao chép đồng thời cả mã và cookie. | TC-F01-01-01..12 và browser B4. So tĩnh DTO và mapping đã chạy. |
| MAJOR | S09 đòi getAccountSessions từ F01-02, metadata chỉ trỏ F01-04. Mô tả snapshot read-only không thể đồng thời cập nhật idle. F02-03 chỉ điều hướng nhưng từng được tính vào enrollment. | Một session owner cho cả hai rank. GET có đầy đủ DTO ngay lần mount đầu, đọc factor và thực hiện CAS renewal trong transaction ngắn. Sửa x-feature-ids và projection, giữ nguyên phương thức, path, DTO, security và status. Không tạo bootstrap endpoint. | TC-F01-02-12..14, TC-F01-04-06..08. P01c phải đo tranh chấp và từ chối sau revoke. |
| MAJOR | Selector từng chấp nhận file bất kỳ, generator kiểm đường dẫn khác và cho phép sai feature dùng subset. Dẫn đến bỏ qua rank hoặc tick thiếu chứng cứ. | Dùng chung [quy tắc](../../scripts/progress.py), đúng ID, stage, kết quả, AC/gate, journal và dependency. Có chi phí định dạng journal. Cấu trúc hợp lệ vẫn cần đối chiếu lần chạy thật. | Mô phỏng metadata trong bộ nhớ đã kiểm cả chấp nhận và từ chối. Không ghi fixture vào manifest hay journal thật. |
| MAJOR | Registry và spec màn hình trỏ hai cây source khác nhau. Selector Windows lỗi UnicodeEncodeError khi pipe cp1252, bỏ qua source/test/DoD và một số screen support. | Chuẩn hóa đường dẫn đề xuất, UTF-8, section ranges, UI theo region, S00 riêng. Ranges được tính lại theo file, không còn hiệu lực sau khi sửa nếu chưa chạy lại. | Kiểm 148 context, 325 liên kết feature–screen, S00 và S09 có chọn vùng. |
| MINOR | Chỉ dẫn đọc cả catalog, test runner và stack AI/storage cũ gây lệch giữa plan và kiến trúc. | Rút gọn AGENTS, chọn đúng record. Ưu tiên Vitest/Supertest. Ghi [lựa chọn còn mở](../system/decisions.md#library-decisions). | Kiểm đường dẫn và tài liệu active. Chưa xác minh package compatibility. |
| ACCEPTABLE | Không có consumer độc lập ở S01. Tách credential, proof, factor, session, audit, intent và attempt theo lifecycle. | Giữ 10 bảng, 138 cột, 12 FK đơn + 3 composite, 10 HTTP, 0 internal HTTP. Bổ sung owner, hành vi tham chiếu đề xuất, truy vấn, lưu giữ và lý do index. Không chốt vật lý phần sau. | So registry, ERD, cột và OpenAPI, chưa có DDL thực thi. |
| UNVERIFIED | Không có database fixture, startup, SMTP hoặc browser proof. | Không thừa kế kết quả cũ. Không thay đổi chính sách trust, retention, quyền owner hay release. | P01a/b/c đến P09 NOT_RUN. |

## Thay đổi theo file

- Root AGENTS.md, ARCHITECTURE.md, DESIGN.md, README.md. docs/index.md và development-roadmap.md. Bốn file [plan S01](../../plans/2026-12-24-s01-registration/plan.md). Scripts docs-index.py, feature-context.py, verify-docs.py và progress.py chỉ làm việc trên tài liệu.
- docs/system gồm architecture-detail, overview, decisions, engineering, domain-model, database-schema, schema-registry, api-contract, openapi, operation-registry, iam-account-delivery, quality-gates, vertical-slices, implementation-status, business-rules, security-invariants, threat-register-detail, ai-rag, ui-contract và stitch-workflow. WF-01/02/23. Screen spec S00/01/02/03/04/09.
- docs/features gồm business-context, technical-spec và edge-cases của F01-01/02/04, screens của F01-02. Chỉnh đường dẫn UI trong technical-spec của các rank 4–43, không tạo file ứng dụng. Thêm fixture logic cho workspace, upload, draft, ký, xác minh và Q&A tại edge-cases tương ứng.
- docs/generated gồm feature-context-manifest, feature-data-api-registry, screens, screen-contracts, screen-inventory, api-map và entities. Không thay danh mục features.json, ID, AC, phase hoặc thứ tự phụ thuộc.

## Dry-run từ AGENTS và roadmap

Đọc phần đầu và dòng rank thay cho toàn bảng. Chạy `python scripts/feature-context.py --next`, sau đó chọn ID bằng `python scripts/feature-context.py F01-01 --stage backend` hoặc thay ID. Kiểm tra business-context, technical-spec, edge-cases, dependency, service/table hoặc phạm vi logic, source đề xuất, security, skill theo nhiệm vụ, gate, tests và DoD. Mọi path ứng dụng trong bảng là đề xuất bên dưới apps/api/src/modules. Cột độ dài tính tổng ký tự Unicode ba tệp level 1, dùng Python len sau khi đọc UTF-8 với newline chuẩn hóa. Không có tiktoken trong hai môi trường Python đã kiểm tra. Không tính token, UI hay file tham chiếu level 2–4.

| Rank / feature | Depth · ký tự | Owner đề xuất và điều kiện tìm được |
|---|---|---|
| 1 F01-01 | ACTIVE · 25.448 | iam/registration, 8 bảng, 3 operation, SEC-01/10, P01a/b, chống pre-hijack |
| 2 F01-02 | ACTIVE · 22.111 | iam/authentication + sessions, 6 bảng, 5 operation gồm shared read, P01c, AC04 P1 |
| 3 F01-04 | ACTIVE · 14.563 | iam/sessions, 5 bảng, 4 operation liên quan gồm login tái sử dụng, 3 operation session |
| 4 F03-01 | UPCOMING · 16.993 | workspace, 4 bảng và verifyEmailProof chỉ hỗ trợ S01. Create/list/switch đợi P02a, tenant negatives |
| 7 F05-01 | FUTURE · 11.932 | document, P03, private v1 và kiểm tenant/readback, ACL tối thiểu trong lần upload đầu |
| 12 F06-01 | FUTURE · 11.531 | envelope, P04, DRAFT pin version và ACL, xử lý stale edit |
| 32 F12-02 | FUTURE · 13.704 | signing, P06, exact head, hai cert và candidate, F12-03 mới publish |
| 34 F13-01 | FUTURE · 11.562 | verification, P06, DB offline và trust pack, phân biệt integrity/trust/time |
| 42 F16-01 | FUTURE · 14.095 | assistant, P08, ACL/version, citation, abstain và thu hồi lúc xử lý |

Level 0 đầy đủ gồm AGENTS 6.573 ký tự và roadmap 85.421. Đọc AGENTS, phần trước Quick links, dòng 00, dòng F01-01 và ba file level 1 là 34.377 ký tự trên năm file, chưa tính output selector. FUTURE tìm được ý định, test và vị trí chốt contract sau này. Không có API/table vật lý cho các feature FUTURE này.

## Kiểm tra và giới hạn

- Python 3.12.10, Node v24.11.0, npm 11.6.1. `python scripts/docs-index.py` và `python scripts/docs-index.py --check` kiểm tra 18 projection. Selector xuất UTF-8 qua pipe, trả FOUNDATION_SETUP, feature đầu tiên F01-01. 148 ID, 22 module, 473 cạnh hard có rank nhỏ hơn, 205 feature AC, 224 UI AC, 60 screen, 47 flow. Không có tick BE/UI.
- `python scripts/verify-docs.py` mặc định thiếu PyYAML. Đã dùng js-yaml 3.14.1 có sẵn qua NODE_PATH của phiên lệnh, safeLoad với JSON_SCHEMA, không cài package. Kiểm tra tĩnh bằng `python scripts/verify-docs.py --js-yaml`, gồm local links/anchors, DTO, security, status, mapping, ERD, AC, selector và drift. Không có lỗi ở lần kiểm tra cuối. Không phải OpenAPI conformance suite, kiểm tra URL bên ngoài hay proof runtime.
- Mô phỏng in-memory cho selector và label gồm setup → blocked feature → feature kế, journal thiếu, sai nơi, sai ID, sai stage, lặp section, thiếu AC/gate, NOT_RUN, thiếu manual acceptance, sai screen, subset sai feature và dependency chưa hoàn thành. Đã sửa lỗi regex tên journal phát hiện trong mô phỏng. Không lưu PASS giả.
- `docker context show` và `docker version` trong sandbox báo default và access denied với config/pipe. Kiểm tra chỉ đọc ngoài sandbox xác nhận desktop-linux, Docker client/server 29.10.2. `docker ps` không có container đang chạy. Không tìm thấy psql trong PATH, dịch vụ PostgreSQL local hoặc cấu hình DB test riêng của dự án. Không start service, không sử dụng DB ngoài scope.
- Kiểm tra lại tại E:\x\justinsign trong PowerShell với Node và package có sẵn trên máy này. NODE_PATH chỉ cần trong phiên kiểm tra.

```powershell
$env:NODE_PATH = "$env:USERPROFILE\.vscode\extensions\ritwickdey.liveserver-5.7.10\node_modules"
python scripts/verify-docs.py --js-yaml
```

Nếu cần chạy verifier mặc định ở môi trường thiếu PyYAML, Nên có thể chạy `python -m pip install PyYAML` trong Python environment đã chọn tại root để import yaml. Không cần cài để dùng kết quả hiện tại. Chưa chạy npm install. B0 chuẩn bị manifest trước, sau đó Nên mới chạy `npm.cmd install` tại root để có lockfile và start PG/Mailpit cô lập theo config thực tế.

## Gate còn mở

Rank 00 B0/B1 là việc hợp lệ tiếp theo. Chưa có feature production được phép bỏ qua P01a. Sau đó F01-01 và P01b bằng PostgreSQL, Express, Mailpit, rồi P01c theo rank 2–3. B4 cần xác nhận cookie/CSRF/Origin trên browser thật. Không tự duyệt UI. Trước các slice tương ứng phải xét [quyết định còn mở](../system/decisions.md) về OWNER cuối, step-up, vai trò PKI, trust pack, input ký, retention và dữ liệu thật. P05/P06 cần CSR đúng key, CMS/PAdES nhiều revision và verifier độc lập. P08 cần ACL/egress/citation thật trên fixture synthetic. Không có quyết định đổi nghiệp vụ hoặc trust nào cần thông qua để bắt đầu B0.
