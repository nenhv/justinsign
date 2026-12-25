# TrustSign · Rà soát nghiệp vụ và context ngày 25/12/2026

Đây là báo cáo tại thời điểm kiểm tra. [Roadmap](../development-roadmap.md#current-state) là nơi duy nhất để chọn việc và xem tiến độ hiện hành. Checkout chưa có Git HEAD. Bằng chứng dưới đây chỉ dành cho tài liệu, script và đối chiếu source tĩnh.

## Phạm vi và kết quả

Trước khi sửa đã kiểm kê AGENTS, README, ARCHITECTURE, DESIGN, index và roadmap, 32 tệp system, 23 tệp generated, 4 journal, README của plans và plan Slice S01 có ba phase. Đối chiếu scripts, npm workspace, lockfile, Compose, cấu hình mẫu, API, hai migration, runner và test. Có 22 module, 148 feature, 205 AC, 47 workflow, 60 Screen gồm S00 và 224 UIAC. Không nhập evidence ngoài checkout.

Đã rà soát nghiệp vụ ở cấp feature theo bốn nhóm. M01–04 có 20 feature về account, workspace và dashboard. M05–08 có 35 về tài liệu, soạn và mẫu. M09–14 cùng M18 có 45 về điều phối, ký, xác minh, bằng chứng và thông báo. M15–17 cùng M19–22 có 48 về AI, hồ sơ, quản trị và mở rộng. Đối chiếu quyết định actor, lệnh/query, dữ liệu, chuyển trạng thái, nhánh bị từ chối và điểm cần chốt với AC và tình huống synthetic. Kiểm chéo các ranh giới ở dưới. Không coi việc kiểm đủ ID là duyệt nghiệp vụ thay chủ dự án.

### Khoảng trống theo rank

Dùng [worklist theo rank](../development-roadmap.md#ordered-worklist-rank-00-then-1148) để mở danh sách ID, rồi đọc “Cần chốt” trong từng entry. Phân loại tại mốc audit như sau.

- Rank 1 F01-01 là READY_FOR_IMPLEMENTATION cho phạm vi đã có implementation, chỉ sửa hoặc hồi quy khi có yêu cầu. Bằng chứng BE không bao gồm toàn bộ browser, audit worker và UI.
- Rank 2 F01-02 là READY_FOR_POC. Một đầu việc mới có thể bắt đầu proof sau khi kiểm tiền đề, giới hạn T01–03. Không feature mới nào đủ điều kiện triển khai toàn bộ ngay. AC04 recovery ở P1. P01c chưa chạy.
- Rank 3–43 gồm 41 DETAILED còn cần chốt điều kiện implementation. F01-04 đã có wire và schema nhưng chờ guard, rotation và evidence F01-02. Rank 4–6 cần P02a/b. Rank 7–43 cần kích hoạt đúng slice, gate, quyết định và contract vật lý tối thiểu.
- Rank 44–148 gồm 105 LOGICAL còn thiếu thiết kế chi tiết và hợp đồng vật lý. Không tự tạo bảng, API hay kế hoạch triển khai cho các nhóm này.
- Cả 41 P0 đã được review chi tiết, cùng increment tối thiểu F03-02/03 của P1. Tổng 146 DESIGN_ONLY, 0 record BLOCKED ở mức thiết kế hoặc BE. Các gate chưa đạt vẫn chặn mở việc kế tiếp. Foundation có proof, BE theo phạm vi 1/148 và UI nghiệm thu 0/148.

## Findings

| Loại và mức | Vị trí và bằng chứng | Tác động | Xử lý và trạng thái |
|---|---|---|---|
| Stale status · cao | [Roadmap](../development-roadmap.md) và [manifest](../generated/feature-context-manifest.json) có mô tả greenfield dễ lẫn với journal đã có proof. Cờ code_ready và design_status cấp feature lặp trạng thái | Có thể setup lại hoặc coi thiết kế là PASS | Đã tách readiness, status BE/UI, duyệt theo Screen và sinh summary từ cùng record |
| Contradiction · cao | [Worker](../../apps/api/src/modules/notifications/registration-mail-worker.ts) `deliverRegistrationMail`, `settle` cập nhật intent và attempt. [Audit facts](../system/iam-account-delivery.md#audit-facts-by-command) yêu cầu fact SERVICE tại fence và reconcile | Mất dấu vết nghiệp vụ khi có lỗi hoặc UNKNOWN | Mở ở source. Bổ sung TC-F01-01-14 và TC-F14-01-S01-03. Xem [phạm vi](../system/implementation-status.md#chênh-lệch-khi-rà-soát-source-s01) trước khi đóng Slice S01 |
| Security issue · vừa | [createApp](../../apps/api/src/app.ts) và [registrationRouter](../../apps/api/src/modules/iam/registration/registration-router.ts) chưa thấy loại query ngoài contract của ba POST | Có thể xử lý input lẽ ra phải từ chối | Mở ở source. TC-F01-01-13 kiểm cả query lặp, Problem và không ghi DB. Chưa thử runtime |
| Missing requirement · cao | [F10-01](../features/README.md#m10--signing-portal) và F16-02 cần phân biệt được xem, được hỏi AI, được ký | Có thể đòi cert khi chỉ đọc hoặc cho đọc nhầm preview | Đã tách guard theo assignment, scope và digest. Stale preview dừng phản hồi. Chờ P04, P06 và P08 |
| Missing technical design · cao | [F01-02](../features/F01-02_dang-nhap-va-mfa-totp/technical-spec.md#giới-hạn-proof-02-02), [manifest API](../../apps/api/package.json) chưa có thư viện TOTP và adapter lưu seed. 105 tiêu đề Future technical design che phần logic đã có | Có thể dựng MFA giả hoặc suy ra hợp đồng tương lai | Đã ghi giới hạn PoC và quyết định riêng từng feature. Provider, vector, restart và cleanup còn mở trước T04 |
| Ambiguous ownership · cao | [Mapping](../system/engineering.md#mapping-refactor) và [command](../system/iam-account-delivery.md#transaction-protocol) cho thấy router cũ gộp nhiều trách nhiệm, M03/M14/M18 mới phục vụ một phần đăng ký. Session read dùng chung | Dễ viết lại luồng đã kiểm hoặc tạo hai endpoint | Đã tách path quan sát, đích đề xuất và support có giới hạn. F01-02 dùng getAccountSessions của F01-04. Không refactor source trong lượt này |
| Invalid dependency · cao | [Đồ thị](../system/dependency-graph.md#kiểm-tra-dependency-theo-hành-vi) thiếu tám tiền đề, gồm template publish, portal preview, reminder và proposal | Có thể kích hoạt consumer trước owner | Đã thêm 8 cạnh, 473 → 481. Mỗi cạnh đi tới rank nhỏ hơn, giữ nguyên thứ tự và phân loại dependency gốc |
| Overengineering · vừa | [Mô hình](../system/domain-model.md#logical-erd), [quyết định D03-03](../system/decisions.md) và [app](../../apps/api/src/app.ts) cần phân biệt ranh giới logic với route và bảng | Dễ tạo HTTP nội bộ, event bus hoặc table theo từng feature | Đã thu hẹp về owner command và typed intent. Chỉ Slice S01 có contract vật lý, 10 bảng và 10 HTTP candidate. Source hiện chỉ ghép router đăng ký với 3 POST |
| Duplicate documentation · vừa | Các technical-spec có 235 link trỏ lại chính tên tệp, AC lặp cuối nhóm chi tiết, kịch bản nằm cả ở business và spec | Đọc vòng và lệch nội dung | Đã tách kịch bản, giữ một bảng AC trong spec, TC tại edge-cases, Screen canonical. Generator chỉ sửa đoạn có marker trong entry |
| Context inefficiency · vừa | [Selector](../../scripts/feature-context.py) thiếu stage design/test, quy tắc dạng bullet như BR12-02 không xuất hiện khi chỉ đọc bảng và các vùng của Screen S09 dùng chung | Bỏ lỡ quy tắc giữ revision hoặc lẫn logout với enrollment | Đã bổ sung stage, rule ID từ văn bản gốc, quyền, proof_start, lọc region và chế độ brief. Đã kiểm lại từng nhóm bên dưới |
| Contradiction · vừa | [WF-02](../flows/WF-02_dang-nhap-mfa-m01-m02.md) gợi ý phải là MEMBER để đăng nhập và dễ lẫn S02 với màn OTP | Có thể bắt chọn tenant trước login | Đã ghi account ACTIVE toàn cục, Screen S09 sau session, Slice S02 chỉ sau khi đóng Slice S01 |

## Kiểm tra chéo các luồng nhạy cảm

- **IAM.** F01-01 chỉ lưu tên tạm khi đăng ký. OTP và browser nonce hiện hành, tên mới và mật khẩu do người chứng minh email nhập mới cho phép chuyển ACTIVE. M01 cùng M03 và M14 commit một lần. Đăng nhập có factor chỉ tạo preauth. Counter, session và epoch phải được kiểm lại dưới khóa. Origin, CSRF, cookie và rotation theo [giao thức](../system/iam-account-delivery.md#transaction-protocol). Khôi phục tài khoản không được tự bỏ qua MFA.
- **Workspace.** Tách OWNER cá nhân khỏi quyền quản trị tổ chức. Invite khóa đúng org, email đã xác minh, role, generation, issuer còn quyền. Chặn replay, nhầm tenant, tự nâng quyền, mất OWNER và hồi sinh grant đã thu hồi. Scope đổi thì bỏ cả kết quả muộn ở UI. [Predicate matrix](../system/permissions.md) là điều kiện trước read và mutation.
- **Tài liệu và envelope.** Upload có staging, readback và digest, mỗi version bất biến. Kiểm ACL trước khi công bố. SEND dùng revision đã xem, khóa snapshot và R0 theo item. Chỉ đúng lượt được mở. Decline, void, expiry và commit cạnh tranh phải giữ revision đã công bố. Mất SMTP không rollback SEND và không mở lượt tiếp theo. Kiểm [Slice S03–S04](../system/vertical-slices.md) với retry khác payload, stale head và account B.
- **Ký và xác minh.** Tách email, identity, chứng thư, consent và grant một lần. P05 cần chứng minh CSR, key version và cert khớp với OpenBao. P06 ghim đúng bytes, ByteRange và DER, fence trước gọi key, UNKNOWN phải đối soát. Chỉ sau verify độc lập mới được CAS head, signature và evidence. Không tự tin root nhúng, không đồng nhất thời gian ký với bằng chứng thời gian tin cậy. [PKI](../system/pki-and-signing.md) vẫn chờ PoC.
- **AI.** P08 chỉ lấy nguồn được phép, OCR theo nhu cầu, chunk gắn trang, span, hash và phiên bản. Kiểm trước retrieval và sau generation. Thử tài liệu chứa chỉ thị, citation sai, thiếu nguồn, thu hồi quyền giữa chừng, cache cũ và retention. Kiểm grounding, abstention và egress với fixture. Không cấp AI quyền ký, gửi thư hay sửa ACL. [AI và RAG](../system/ai-rag.md) chưa chốt model, OCR engine hay nhu cầu vector index.

## Dry-run từ roadmap

Thực hiện bằng CLI với Python 3.12.10, từ root không cần chat cũ. Chọn từng ID qua dòng rank trong worklist, chạy `python scripts/feature-context.py F01-02 --stage backend` thay ID theo hàng, đối chiếu entry, mở ba file theo thứ tự selector, kiểm lệnh, quyền, blocker, AC và case. Đọc tiếp đoạn liên quan theo ID. Bảng là kết quả đo tại thời điểm audit, không điều hành tiến độ.

**Cách đo.** Đọc UTF-8 và chuẩn hóa CRLF thành LF, chia số byte cho 1024, làm tròn 0,1 KiB. L0 gồm hai tệp với toàn AGENTS và đoạn giữa hai marker CURRENT STATE, 9.107 byte. L1 cộng technical-spec, business-context và edge-cases. JSON là stdout CLI độc lập. L2 đo riêng tổng phần trích `api_lines`, `db_lines`, `task_lines` và `engineering_lines` theo khoảng 1-based gồm cả hai đầu. Không cộng toàn manifest, schema, OpenAPI, UI, journal, source hay các phần tra thêm bằng ID vào L1/L2. Dấu — nghĩa là không có khoảng dòng vật lý, vẫn phải tra BR, SEC, quyền, gate, flow và quyết định liên quan. Đây không phải số token hay trần context.

| ID | Rank | L1 · 3 tệp KiB | JSON KiB | L2 · tệp / KiB | Bảng / HTTP tham chiếu | Đánh giá từ góc nhìn agent mới |
|---|---|---|---|---|---|---|
| F01-01 | 1 | 28,9 | 8,2 | 4 / 68,4 | 8 / 3 | REVIEW_EVIDENCE. Giữ registration hiện có. TC13 kiểm query và TC14 kiểm audit. Chưa có proof browser |
| F01-02 | 2 | 24,3 | 8,1 | 4 / 84,5 | 6 / 5 | SCOPED_POC. T01–03 ở iam/authentication và iam/sessions, loginPassword và read thật. TC01–03,08,12. Dừng trước enrollment khi thiếu provider |
| F01-04 | 3 | 16,7 | 7,1 | 4 / 59,1 | 5 / 4 | Chờ F01-02. Dùng loginPassword làm fixture, giữ một read. Kiểm revoke chéo user, logout all, cursor và rollback audit |
| F03-01 | 4 | 15,3 | 6,4 | 2 / 20,0 | 4 / 1 | Chỉ là support cũ. Không tạo lại PERSONAL. P02a kiểm tổ chức, OWNER atomic và không rò tenant khi switch |
| F03-02 | 5 | 11,4 | 4,1 | — | 0 / 0 | P02b sau P02a. Invite chưa có wire. Race reissue và redeem, kiểm Mailpit, membership và generation |
| F03-03 | 6 | 11,3 | 4,1 | — | 0 / 0 | Sau invite. Giới hạn admin, proof theo revision, khóa membership và bảo toàn OWNER. Chưa cho transfer |
| F05-01 | 7 | 8,7 | 4,3 | — | 0 / 0 | M05 upload dùng quota và DOC_CREATE. TC02 revoke trong lúc readback. P03 còn chọn storage và giới hạn PDF |
| F06-04 | 18 | 9,2 | 5,1 | — | 0 / 0 | M06 gửi đúng draft đã preflight. Gửi lặp, SMTP lỗi phải giữ một snapshot, một R0, một intent lượt đầu. P04 cần proof binding |
| F12-02 | 32 | 9,5 | 4,5 | — | 0 / 0 | M12 chỉ chuẩn bị và nhúng. P06 kiểm cả R1 và R2, không cho hai job cùng base thắng. Chờ policy thay đổi incremental, F12-03 giữ publish |
| F13-01 | 34 | 8,0 | 3,7 | — | 0 / 0 | M13 kiểm PDF với trust pack khi không có DB hoặc key. Thử malformed, sửa byte, thiếu status. Chưa chốt TTL receipt |
| F16-01 | 42 | 10,8 | 4,3 | — | 0 / 0 | M16 hỏi sau F15-01. Kiểm citation và abstain khi thiếu nguồn, không ghi chat trái scope. Chờ benchmark P08 |
| F16-02 | 43 | 11,4 | 4,6 | — | 0 / 0 | Cần cả preview F10-02. Đổi head hoặc revoke trong khi sinh phải hủy output. Chốt tuổi preview |
| F22-06 | 148 | 7,2 | 3,9 | — | 0 / 0 | M22 read/proposal với grant giao ACL. Thử đổi tenant, thu hồi client, yêu cầu approve. P09 chưa chọn DTO, không cấp quyền ký |

Các hàng từ rank 3 trong mẫu đều trả DESIGN_ONLY. Cột 0/0 biểu thị chưa freeze vật lý. Mỗi mẫu tìm được owner, file đích hoặc domain dự kiến, luồng, điều kiện deny, test và giới hạn. F01-04 không tự mở dù đã có contract. F03-01 không dùng verifyEmailProof làm API tạo org. F22-06 chưa có tên file cụ thể cho adapter, dừng ở thiết kế. Không cần đọc feature lân cận để đoán wire. Khi chuẩn bị activation vẫn phải đọc đúng journal và xác minh source thực tế.

**Tối ưu lần đọc đầu.** `--next` trả F01-02 với 9.073 byte. `--next --brief` trả cùng rank, giới hạn proof và blocker với 1.516 byte. Chỉ hai khoảng operation bắt đầu của F01-02 là 19.270 byte so với toàn OpenAPI 89.209 byte. Vẫn đọc servers, components, Problem, transaction protocol và policy cần thiết. Không cắt guard để giảm context.

**Thử stage và lỗi.** F01-02 design trả 2 file, backend và test 3, UI 4. `--screen S02 --features F01-01` có verify và resend. Screen S09 với F01-02 có read và enrollment, với F01-04 có read, revoke và logout. Screen S24 với F01-02 chỉ REFERENCE_ONLY. S00 tra được độc lập. F99-99, Screen S02 ghép F12-02 và `--next --stage test` bị từ chối đúng dự kiến, exit 2.

## Kiểm chứng và giới hạn

**Kết quả tĩnh.** Cả ba lệnh kiểm tra và sinh tài liệu bên dưới trả exit 0. Có 314 projection khớp, 34.592 kiểm tra tĩnh, 0 lỗi, `runtime=NOT_RUN` và `baseline_compared=false`. Lần đầu phát hiện link báo cáo còn thiếu và sau đó một dòng diễn giải thứ tự khóa lệch chuỗi registry. Đã thêm báo cáo, giữ nguyên constraint gốc, ghi riêng thứ tự account trước challenge theo protocol và kiểm lại.

**Thử sai có kiểm soát.** Gọi `validate_progress` trên các bản sao trong bộ nhớ. Cả 7 biến thể đều bị từ chối gồm BE thiếu evidence, UI thiếu evidence, readiness không xác định, cờ code_ready cũ, nâng support chưa kích hoạt, dependency BE chưa đạt và proof không có scope. Với bản sao đánh dấu F01-02 BLOCKED có lý do, `next_rank` vẫn chọn F01-02 và `disposition` giữ BLOCKED. Không ghi các bản thử vào manifest.

- So SHA-256 chuẩn hóa LF của migration 001 với [Foundation](2026-12-25-s01-foundation.md#foundation_setup-be) và năm digest trong [F01-01](2026-12-25-s01-registration.md#f01-01-be). Khớp 6/6 gồm 001, 002, router, complete-email-proof, worker và test P01b. Bản trước có lệnh P01a migrate, rollback và reapply. Journal sau có test registration-issue, P01b và regression P01a. Không dùng lần trước để khẳng định down/up 002.
- So fingerprint của manifest với snapshot đầu lượt sau khi loại đúng tám cạnh bổ sung trong bản đọc tạm. Trùng `caf39d94feacfa2630be16bc` trên ID, rank, dependency cũ, AC ID, phase, trạng thái và evidence BE/UI, gate, operation ID cùng record Foundation. Tệp ứng dụng, test, migration, package, lock, Compose, plan và journal cũ không thay đổi trong snapshot. Không có checkout baseline riêng cho `--baseline`.
- `python scripts/docs-index.py` sinh lại projection. `python scripts/docs-index.py --check` kiểm drift. `python scripts/verify-docs.py --js-yaml` dùng js-yaml đã có vì Python thiếu PyYAML. Để tái lập trên máy này đặt `$env:NODE_PATH="$env:USERPROFILE\.vscode\extensions\ritwickdey.liveserver-5.7.10\node_modules"` trong PowerShell. Không cài package.
- Kiểm tĩnh gồm bốn stage cho từng feature, ID và owner, thứ tự dependency, đường dẫn, anchor nội bộ, mapping hiện có và dự kiến, BR, SEC, quyền, AC, khai báo TC, OpenAPI, registry, FK và scope Screen. 244 định danh TC là kịch bản thiết kế, không phải số test đã chạy.
- Phạm vi audit không chạy app, DB, SMTP, TOTP, browser, build/lint, parser, signer, verifier hoặc AI. Không duyệt Stitch, không xác nhận UX hay kiểm link ngoài. Chưa chứng minh provider, hiệu năng, độ an toàn khi dùng dữ liệu thật hoặc độ đúng của mọi hành vi chỉ qua tài liệu.

## Điểm tiếp tục và quyết định của Nên

Xem [D05 disposition](../system/decisions.md#d05-disposition). Chưa cần thay đổi trust để bắt đầu T01–03. Nên duyệt phiên bản Stitch theo vùng và thực hiện cài dependency nếu chọn thêm thư viện. Cần quyết định riêng khi mở chuyển/khôi phục OWNER cuối, chính sách xóa và lưu bằng chứng, trust root và phạm vi xác minh, kích hoạt dữ liệu thực hoặc egress. Các lựa chọn storage, thư viện, OCR, retrieval và model cần số liệu từ proof tương ứng trước khi chốt. Không tự thêm hạ tầng.

**Prompt dùng ở phiên sau**

> Đọc AGENTS.md và CURRENT STATE. Chạy python scripts/feature-context.py --next, đối chiếu journal, source và gate. Chỉ làm checkpoint được phép theo work_mode và proof_start, chạy test đúng phạm vi rồi cập nhật evidence và sinh lại roadmap. Chưa làm FE.
