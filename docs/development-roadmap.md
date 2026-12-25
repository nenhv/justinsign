# TrustSign — single implementation roadmap

<!-- BEGIN CURRENT STATE -->
## CURRENT STATE

Foundation SETUP_VERIFIED (B0/B1 · P01a). BE có bằng chứng theo phạm vi 1/148, UI nghiệm thu 0/148. [Foundation](../plans/2026-12-24-s01-registration/phase-01-foundation-proof.md) [BE](../docs/journals/2026-12-25-s01-foundation.md#foundation_setup-be) · [F01-01 Đăng ký và xác minh email bằng OTP](features/F01-01_dang-ky-va-xac-minh-email-bang-otp/technical-spec.md) [BE](../docs/journals/2026-12-25-s01-registration-refactor.md#f01-01-be) · [UI](../docs/journals/2026-12-25-s01-registration-ui.md#f01-01-ui) (P01a, P01b)

DETAILED 41 · LOGICAL 105 · READY_FOR_IMPLEMENTATION 1 · READY_FOR_POC 1.

### NEXT ACTION

[MVP](mvp.md) · BUILD_UI · [F01-01 Đăng ký và xác minh email bằng OTP](features/F01-01_dang-ky-va-xac-minh-email-bang-otp/technical-spec.md) · S01 `/register`, S02 `/register/verify`

### BLOCKERS

F01-01 · Audit SERVICE của worker M18 tại claim và reconcile còn thiếu, cần kiểm trước khi đóng Slice S01. F01-02 · Chờ proof verifyLoginMfa và tổng kiểm P01c T06. Browser chờ B4. Recovery AC04 để P1.

### NEXT DESIGN WORK

[F01-04 Quản lý phiên đăng nhập và đăng xuất](features/F01-04_quan-ly-phien-dang-nhap-va-dang-xuat/technical-spec.md) · Kiểm live guard, pagination và rotation thực tế từ F01-02 trước khi mở 02-03.

### NEXT BACKEND WORK

02-02 · P01c T05–06. Chạy verifyLoginMfa trên fixture với provider T04, rồi kiểm binding, expiry sau khóa, quota nhiều challenge, replay counter enrollment, audit atomic và regression P01c. Kiểm gate trước T07. Gate P01c. Phụ thuộc F01-01.

### NEXT UI WORK

[F01-01 Đăng ký và xác minh email bằng OTP](features/F01-01_dang-ky-va-xac-minh-email-bang-otp/technical-spec.md) · Screen S01, S02 · [ ] Pending · DESIGN_DRAFT. [Từ API đến UI](system/stitch-workflow.md#regional-handoff). `python scripts/feature-context.py F01-01 --stitch`.
<!-- END CURRENT STATE -->

**Bắt đầu** — Chạy `python scripts/feature-context.py --mvp` từ root. Xem [mục tiêu demo và thứ tự test](mvp.md). `--next --brief` chỉ chọn BE. Dùng ID với `--stage design`, `backend`, `ui` hoặc `test` khi cần. [Quy trình](../AGENTS.md) · [Quy ước trạng thái](system/implementation-status.md#design-readiness).

**Đọc tay khi thiếu Python** — Chọn đúng ID ở [worklist](#ordered-worklist-rank-00-then-1148). Mở mục Quyết định nghiệp vụ, Kịch bản nghiệp vụ, AC và mục Giao diện hoặc Ca kiểm thử khi cần trong cùng một technical-spec. Chỉ tra BR/SEC, flow, owner, bảng và operation liên quan. Không tự tick hoặc bỏ qua rank.

**Namespace.** `Slice S01` là đợt nền tảng IAM. `Screen S01` là đăng ký, `Screen S02` là xác minh. `Slice S02` mới là workspace. Jxx là hành trình sản phẩm. Chỉ cột Phase/Slice quyết định đợt giao, không suy từ screen. [Hành trình](#product-journey-and-technical-slices).

## Quick links — mở tài liệu từ đây, không lục folder

| Cần xem | File |
|---|---|
| Quy tắc agent / quy trình | [AGENTS.md](../AGENTS.md) · [Cách làm với AI](ai-workflow.md) · [Cài và chạy](run.md) |
| Kiến trúc, module, tech stack | [ARCHITECTURE.md](../ARCHITECTURE.md) · [Engineering](system/engineering.md) |
| DB đang thiết kế vật lý | [DB schema / ERD / migration](system/database-schema.md) · [Registry](system/schema-registry.json) |
| API chính xác | [OpenAPI](system/openapi.yaml) · [IAM protocol](system/iam-account-delivery.md) |
| Setup và task đang làm | [Plan S01](../plans/2026-12-24-s01-registration/plan.md) · [Gate](system/vertical-slices.md) |
| Các chức năng theo module | [Feature index](features/README.md) (link mỗi feature cũng có ngay ở worklist bên dưới) |
| UI bản chạy thử và duyệt hình ảnh | [DESIGN](../DESIGN.md) · [Stitch workflow](system/stitch-workflow.md) |
| Evidence đã chạy | [Implementation status](system/implementation-status.md) (journal linked từng feature) |

## Product journey and technical slices

J là hành trình người dùng. [MVP](mvp.md) bắt đầu với J02. S00 ở J01 không chặn đăng ký. Giữ rank và dependency BE, ghép từng vùng UI ngay khi dùng được API thật. S09 bổ sung khả năng sau.

| Journey | Goal & deliverable order | Slice | Mandatory gate / prerequisites | Active screen regions | Final manual outcome |
|---|---|---|---|---|---|
| J00 Foundation | New backend workspace / PostgreSQL + local Mailpit; no FE/unused services | S01 | P01a before scoped BE; P01b for F01-01, P01c scoped F01-02/04; high-risk P05/P06 spike optional | none required | Actual service start, migrations and health/proof evidence |
| J01 Public website | [S00](screens/S00_public-landing/spec.md) giới thiệu nguyên mẫu, dẫn tới đăng ký | S01 technical PUBLIC_ENTRY | [Build và lint đạt](journals/2026-12-25-s00-public-entry.md), chờ kiểm tra trình duyệt và duyệt hình ảnh | S00 `/` | Desktop, mobile, bàn phím, kiểm tra đích liên kết |
| J02 Authentication | F01-01 registration/verification first, then F01-02 login/MFA, F01-04 sessions/logout; password recovery P1, SSO P3 later | S01; S09 extensions | P01a then scoped P01b/P01c | [S01/S02 đã có UI](journals/2026-12-25-s01-registration-ui.md), chờ kiểm tra HTTPS, S03/S04, S09 theo vùng. S05 sau | Mailpit OTP + final credential and atomic account/OWNER; Screen S02 confirmed state, CTA only if login exists; later login to real own-session S09, revoke/logout |
| J03 Workspace | Protected shell; personal workspace/list/create/switch, org invitations and member roles; personal profile/dashboard/report enhancements later after data available | S02; S09 later improvements | P02 after S01 | S06, S10; later S08/dashboard | Two independent users/workspaces; actual create/switch/invite, unrelated tenant denied, no mock counts |
| J04 Documents | Private upload v1 with ACL, repo list/preview/download, immutable subsequent versions | S03; S09 enhancements | P03 after S02 | S11, S12 (S13 comparison deferred) | Matching uploaded/downloaded checksum, immutable previous bytes, cross-tenant deny |
| J05 Signing preparation | Draft → recipients/order → field editor/save/preview → frozen SEND → assigned read/eligibility | S04; S09 extended authoring | P04 after S03 | S15–S19, S22/S23 | One PDF/two sequential recipients, scoped read/turn, no actual signing until trust gates |
| J06 Sign & PKI | Enrollment, exact cert/key/CRL lifecycle, paired consent/grant, independent validator core, PAdES append, commit/verify | S05/S06; S09 extensions | P05 + P06; independent validator mandatory before signed publish | S26/S44, S24/S25 and S27/S28 | Two actual synthetic signatures pass independent checks; denied stale/replay/tamper, fail closed on uncertain outcome |
| J07 Verification/evidence | Complete independent report and scoped audit/evidence/export + committed-event delivery, not proof of legal qualification | S06 verifier, S07 full evidence; S09 enhancements | P06/P07 | S27–S29, S19/S25, S32 | Verify supplied PDF+trust pack sans app DB; matching evidence/export, unauthorized deny; email failure not false completion |
| J08 Document Intelligence | Native exact-version parse/extract/summary/cited local RAG; OCR later P1; real sensitive local activation separately gated | S08; S09 enhancements | P08 | S12/S23, S30 | Fresh synthetic PDF via normal upload, citation exact version/page, stale ACL denial/abstention; no data egress |
| J09 Advanced | Templates, bulk, advanced routing, forms, agreement/obligations, automation and scoped adapters after actual prerequisite | S09 | P09 per capability; P3 provider/policy proof | Exact mapped screen prompt | Real scoped outcome + negative cases, no enterprise/legal parity claim |

Dùng [DESIGN](../DESIGN.md) cho bản chạy thử. Khi nghiệm thu, đối chiếu [quy trình duyệt giao diện](system/stitch-workflow.md). Không giả chức năng chưa triển khai.

## BACKEND WORKLIST — 148 feature ID theo đúng thứ tự thực hiện

**Bảng duy nhất để điều phối triển khai.** Rank 00 là setup/P01a, rank 1–148 là feature order theo dependency. Module Mxx và tên feature rõ ràng; mỗi hàng dẫn thẳng đến nghiệp vụ, backend spec, test và plan khi đã activate. Không tự lục các folder hoặc đọc toàn bộ manifest.

- **BE** chỉ tick khi đã kiểm chứng phạm vi. **UI** chuyển qua bản chạy thử, kiểm thử rồi Nên nghiệm thu. S02a subset chỉ chứng minh phần đã nêu. Dấu — là không áp dụng.
- **Agent cập nhật [status + evidence](system/implementation-status.md#completion-evidence) trong metadata hiện có và journal, chạy python scripts/docs-index.py để bảng tự tick.** BE_VERIFIED/BE_VERIFIED_S02A_SUBSET cần backend_evidence là journal thật; UI_ACCEPTED cần ui_evidence là user acceptance ghi journal. Không tick thủ công chỉ vì code đã sinh, không chỉnh bảng generated riêng. FOUNDATION_SETUP status SETUP_VERIFIED chỉ khi P01a thật và startup đã kiểm chứng.
- Khi đổi phiên, mở AGENTS.md và CURRENT STATE, chạy `python scripts/feature-context.py --mvp`. Chỉ đọc journal và phần liên quan. Giữ rank và các blocker.
- Khi thiếu runtime, đưa lệnh PowerShell ở root để Nên cài và khởi động. Sau khi chạy được, agent dùng Playwright có sẵn với dữ liệu synthetic local, kiểm phần bị ảnh hưởng. Nên duyệt UI và xác nhận nghiệm thu.

**Không bỏ quên phần deferred AC:** ✓ backend ở hàng đầu chỉ nghĩa là phạm vi đang triển khai đã có evidence, không đóng mọi P1/P2. F01-02 backup/recovery code AC04 xem lại cùng credential/recovery F01-03; F03-01 S02a chỉ context, ACL/live release phải test khi S02b/S03/S08; F03-03 signed evidence/recipient regression test tại S03/S04/S06–S07; F11-05 phần tối thiểu independent review trước S05, full queue sau theo rank. Tương tự mọi feature: người code đọc AC/edge scope và ghi phần deferred, trả lại test tại đúng slice, không đánh dấu DONE cả feature khi chỉ scoped BE PASS. Không tạo feature ID mới chỉ để phân task.

<!-- BEGIN BACKEND WORKLIST -->
### Ordered worklist (rank 00 then 1–148)

| Rank | Module | Feature ID · context | Phase/Slice | Design readiness | BE | UI · Stitch | Dependencies | Gate | Evidence |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 00 | — | [Foundation](../plans/2026-12-24-s01-registration/phase-01-foundation-proof.md) | Slice S01 | B0/B1 | [x] Setup proof | — | — | P01a | [BE](../docs/journals/2026-12-25-s01-foundation.md#foundation_setup-be) |
| 1 | M01 | [F01-01 Đăng ký và xác minh email bằng OTP](features/F01-01_dang-ky-va-xac-minh-email-bang-otp/technical-spec.md) | P0 · Slice S01 | READY_FOR_IMPLEMENTATION | [x] BE (scoped) | [ ] Pending · DESIGN_DRAFT | — | P01a, P01b | [BE](../docs/journals/2026-12-25-s01-registration-refactor.md#f01-01-be) · [UI](../docs/journals/2026-12-25-s01-registration-ui.md#f01-01-ui) |
| 2 | M01 | [F01-02 Đăng nhập và MFA/TOTP](features/F01-02_dang-nhap-va-mfa-totp/technical-spec.md) | P0 · Slice S01 | READY_FOR_POC | [ ] In progress | [ ] Pending · chưa duyệt | F01-01 | P01c | [BE](../docs/journals/2026-12-25-s01-enrollment.md#f01-02-be) |
| 3 | M01 | [F01-04 Quản lý phiên đăng nhập và đăng xuất](features/F01-04_quan-ly-phien-dang-nhap-va-dang-xuat/technical-spec.md) | P0 · Slice S01 | DETAILED | [ ] P01 candidate | [ ] Pending · chưa duyệt | F01-02 | P01c | — |
| 4 | M03 | [F03-01 Workspace cá nhân, tạo tổ chức và chuyển ngữ cảnh](features/F03-01_workspace-ca-nhan-tao-to-chuc-va-chuyen-ngu-canh/technical-spec.md) | P0 · Slice S02 | DETAILED | [ ] Planned | [ ] Pending · chưa duyệt | F01-01, F01-02, F01-04 | P01a, P01b, P01c, P02 (full later feature) | — |
| 5 | M03 | [F03-02 Mời và chấp nhận thành viên](features/F03-02_moi-va-chap-nhan-thanh-vien/technical-spec.md) | P1 · Slice S02 | DETAILED | [ ] Planned | [ ] Pending · chưa duyệt | F01-01, F01-02, F03-01 | P02 | — |
| 6 | M03 | [F03-03 Quản lý membership, RBAC và lifecycle](features/F03-03_quan-ly-membership-rbac-va-lifecycle/technical-spec.md) | P1 · Slice S02 | DETAILED | [ ] Planned | [ ] Pending · chưa duyệt | F03-01, F03-02 | P02 | — |
| 7 | M05 | [F05-01 Tải lên PDF và tạo DocumentVersion đầu tiên](features/F05-01_tai-len-pdf-va-tao-documentversion-dau-tien/technical-spec.md) | P0 · Slice S03 | DETAILED | [ ] Planned | [ ] Pending · chưa duyệt | F03-01, F03-03 | P03 | — |
| 8 | M03 | [F03-04 ACL tài liệu và kiểm soát quyền chia sẻ](features/F03-04_acl-tai-lieu-va-kiem-soat-quyen-chia-se/technical-spec.md) | P0 · Slice S03 | DETAILED | [ ] Planned | [ ] Pending · chưa duyệt | F03-01, F03-03, F05-01 | P03 | — |
| 9 | M05 | [F05-02 Danh sách, tìm kiếm và tổ chức tài liệu](features/F05-02_danh-sach-tim-kiem-va-to-chuc-tai-lieu/technical-spec.md) | P0 · Slice S03 | DETAILED | [ ] Planned | [ ] Pending · chưa duyệt | F03-04, F05-01 | P03 | — |
| 10 | M05 | [F05-03 Xem trước và tải xuống phiên bản cụ thể](features/F05-03_xem-truoc-va-tai-xuong-phien-ban-cu-the/technical-spec.md) | P0 · Slice S03 | DETAILED | [ ] Planned | [ ] Pending · chưa duyệt | F03-04, F05-01 | P03 | — |
| 11 | M05 | [F05-04 Thêm phiên bản và lịch sử thay đổi](features/F05-04_them-phien-ban-va-lich-su-thay-doi/technical-spec.md) | P0 · Slice S03 | DETAILED | [ ] Planned | [ ] Pending · chưa duyệt | F03-04, F05-01 | P03 | — |
| 12 | M06 | [F06-01 Khởi tạo nháp, chọn tài liệu và thứ tự hiển thị](features/F06-01_khoi-tao-nhap-chon-tai-lieu-va-thu-tu-hien-thi/technical-spec.md) | P0 · Slice S04 | DETAILED | [ ] Planned | [ ] Pending · chưa duyệt | F03-04, F05-01, F05-03, F05-04 | P04 | — |
| 13 | M06 | [F06-02 Người nhận, vai trò, tài liệu và signing order](features/F06-02_nguoi-nhan-vai-tro-tai-lieu-va-signing-order/technical-spec.md) | P0 · Slice S04 | DETAILED | [ ] Planned | [ ] Pending · chưa duyệt | F06-01 | P04 | — |
| 14 | M07 | [F07-01 PDF Canvas, điều hướng và chọn recipient/item](features/F07-01_pdf-canvas-dieu-huong-va-chon-recipient-item/technical-spec.md) | P0 · Slice S04 | DETAILED | [ ] Planned | [ ] Pending · chưa duyệt | F05-03, F06-01 | P04 | — |
| 15 | M07 | [F07-02 Đặt và gán trường ký/nhập liệu](features/F07-02_dat-va-gan-truong-ky-nhap-lieu/technical-spec.md) | P0 · Slice S04 | DETAILED | [ ] Planned | [ ] Pending · chưa duyệt | F06-02, F07-01 | P04 | — |
| 16 | M07 | [F07-03 Field properties, required và constraints](features/F07-03_field-properties-required-va-constraints/technical-spec.md) | P0 · Slice S04 | DETAILED | [ ] Planned | [ ] Pending · chưa duyệt | F07-02 | P04 | — |
| 17 | M07 | [F07-04 Lưu nháp và preview trước gửi](features/F07-04_luu-nhap-va-preview-truoc-gui/technical-spec.md) | P0 · Slice S04 | DETAILED | [ ] Planned | [ ] Pending · chưa duyệt | F06-01, F07-01, F07-02, F07-03 | P04 | — |
| 18 | M06 | [F06-04 Preflight, khóa snapshot và gửi yêu cầu](features/F06-04_preflight-khoa-snapshot-va-gui-yeu-cau/technical-spec.md) | P0 · Slice S04 | DETAILED | [ ] Planned | [ ] Pending · chưa duyệt | F06-01, F06-02, F07-01, F07-02, F07-03, F07-04 | P04 | — |
| 19 | M06 | [F06-05 Danh sách và chi tiết envelope](features/F06-05_danh-sach-va-chi-tiet-envelope/technical-spec.md) | P0 · Slice S04 | DETAILED | [ ] Planned | [ ] Pending · chưa duyệt | F06-04 | P04 | — |
| 20 | M09 | [F09-01 Điều phối thứ tự và song song](features/F09-01_dieu-phoi-thu-tu-va-song-song/technical-spec.md) | P0 · Slice S04 | DETAILED | [ ] Planned | [ ] Pending · chưa duyệt | F06-02, F06-04 | P04, P06 (actual signing integration) | — |
| 21 | M09 | [F09-02 Phê duyệt hoặc từ chối](features/F09-02_phe-duyet-hoac-tu-choi/technical-spec.md) | P0 · Slice S04 | DETAILED | [ ] Planned | [ ] Pending · chưa duyệt | F09-01 | P04 | — |
| 22 | M09 | [F09-03 Hủy, hết hạn yêu cầu](features/F09-03_huy-het-han-yeu-cau/technical-spec.md) | P0 · Slice S04 | DETAILED | [ ] Planned | [ ] Pending · chưa duyệt | F09-01 | P04, P06 (actual signing integration) | — |
| 23 | M10 | [F10-01 Truy cập invite và xác thực recipient](features/F10-01_truy-cap-invite-va-xac-thuc-recipient/technical-spec.md) | P0 · Slice S04 | DETAILED | [ ] Planned | [ ] Pending · chưa duyệt | F01-02, F01-04, F09-01 | P04 | — |
| 24 | M10 | [F10-02 Đọc và điền trường](features/F10-02_doc-va-dien-truong/technical-spec.md) | P0 · Slice S04 | DETAILED | [ ] Planned | [ ] Pending · chưa duyệt | F09-01, F10-01 | P04 | — |
| 25 | M11 | [F11-01 Identity enrollment nội bộ](features/F11-01_identity-enrollment-noi-bo/technical-spec.md) | P0 · Slice S05 | DETAILED | [ ] Planned | [ ] Pending · chưa duyệt | F01-02, F10-01 | P05 | — |
| 26 | M11 | [F11-02 Sinh khóa và cấp chứng thư](features/F11-02_sinh-khoa-va-cap-chung-thu/technical-spec.md) | P0 · Slice S05 | DETAILED | [ ] Planned | [ ] Pending · chưa duyệt | F11-01 | P05 | — |
| 27 | M11 | [F11-03 Trạng thái, thu hồi và gia hạn](features/F11-03_trang-thai-thu-hoi-va-gia-han/technical-spec.md) | P0 · Slice S05 | DETAILED | [ ] Planned | [ ] Pending · chưa duyệt | F11-02 | P05 | — |
| 28 | M11 | [F11-04 Trust anchors và public metadata](features/F11-04_trust-anchors-va-public-metadata/technical-spec.md) | P0 · Slice S05 | DETAILED | [ ] Planned | [ ] Pending · chưa duyệt | F11-02, F11-03 | P05 | — |
| 29 | M10 | [F10-03 Xác nhận ý chí ký và step-up](features/F10-03_xac-nhan-y-chi-ky-va-step-up/technical-spec.md) | P0 · Slice S06 | DETAILED | [ ] Planned | [ ] Pending · chưa duyệt | F10-02, F11-02, F11-03 | P06 | — |
| 30 | M12 | [F12-01 Signature Authorization & Signing Gateway](features/F12-01_signature-authorization-signing-gateway/technical-spec.md) | P0 · Slice S06 | DETAILED | [ ] Planned | [ ] Pending · chưa duyệt | F10-03, F11-02, F11-03 | P06 | — |
| 31 | M13 | [F13-02 Chi tiết cert, revision, trust, time](features/F13-02_chi-tiet-cert-revision-trust-time/technical-spec.md) | P0 · Slice S06 | DETAILED | [ ] Planned | [ ] Pending · chưa duyệt | F11-03, F11-04 | P06 | — |
| 32 | M12 | [F12-02 Tạo CMS/PAdES, multi-sign incremental](features/F12-02_tao-cms-pades-multi-sign-incremental/technical-spec.md) | P0 · Slice S06 | DETAILED | [ ] Planned | [ ] Pending · chưa duyệt | F11-04, F12-01 | P06 | — |
| 33 | M12 | [F12-03 Verify output, commit và retry an toàn](features/F12-03_verify-output-commit-va-retry-an-toan/technical-spec.md) | P0 · Slice S06 | DETAILED | [ ] Planned | [ ] Pending · chưa duyệt | F09-03, F12-02 | P06 | — |
| 34 | M13 | [F13-01 Verify độc lập từ PDF](features/F13-01_verify-doc-lap-tu-pdf/technical-spec.md) | P0 · Slice S06 | DETAILED | [ ] Planned | [ ] Pending · chưa duyệt | F11-04, F13-02 | P06 | — |
| 35 | M09 | [F09-04 Hoàn thành và phân phối](features/F09-04_hoan-thanh-va-phan-phoi/technical-spec.md) | P0 · Slice S06 | DETAILED | [ ] Planned | [ ] Pending · chưa duyệt | F12-03 | P06 | — |
| 36 | M10 | [F10-04 Kết quả và tải bản cuối](features/F10-04_ket-qua-va-tai-ban-cuoi/technical-spec.md) | P0 · Slice S06 | DETAILED | [ ] Planned | [ ] Pending · chưa duyệt | F09-04, F13-01 | P06 | — |
| 37 | M14 | [F14-01 Audit Trail nghiệp vụ và an toàn](features/F14-01_audit-trail-nghiep-vu-va-an-toan/technical-spec.md) | P0 · Slice S07 | DETAILED | [ ] Planned | [ ] Pending · chưa duyệt | F09-01, F12-03 | P01a, P01b, P01c, P07 (full later feature) | — |
| 38 | M14 | [F14-02 Signing Evidence và completion manifest](features/F14-02_signing-evidence-va-completion-manifest/technical-spec.md) | P0 · Slice S07 | DETAILED | [ ] Planned | [ ] Pending · chưa duyệt | F09-04, F12-03, F14-01 | P07 | — |
| 39 | M18 | [F18-01 Email sự kiện ký/hoàn tất](features/F18-01_email-su-kien-ky-hoan-tat/technical-spec.md) | P0 · Slice S07 | DETAILED | [ ] Planned | [ ] Pending · chưa duyệt | F09-04, F10-04, F14-01, F14-02 | P01a, P01b, P01c, P07 (full later feature) | — |
| 40 | M15 | [F15-01 Trích văn bản PDF theo trang](features/F15-01_trich-van-ban-pdf-theo-trang/technical-spec.md) | P0 · Slice S08 | DETAILED | [ ] Planned | [ ] Pending · chưa duyệt | F03-04, F05-01, F05-03 | P08 | — |
| 41 | M15 | [F15-03 Tóm tắt, phân loại, trích xuất có xác nhận](features/F15-03_tom-tat-phan-loai-trich-xuat-co-xac-nhan/technical-spec.md) | P0 · Slice S08 | DETAILED | [ ] Planned | [ ] Pending · chưa duyệt | F15-01 | P08 | — |
| 42 | M16 | [F16-01 Hỏi đáp theo một tài liệu](features/F16-01_hoi-dap-theo-mot-tai-lieu/technical-spec.md) | P0 · Slice S08 | DETAILED | [ ] Planned | [ ] Pending · chưa duyệt | F15-01 | P08 | — |
| 43 | M16 | [F16-02 AI trong Signing Portal](features/F16-02_ai-trong-signing-portal/technical-spec.md) | P0 · Slice S08 | DETAILED | [ ] Planned | [ ] Pending · chưa duyệt | F15-01, F16-01, F10-02 | P08 | — |
| 44 | M01 | [F01-03 Khôi phục mật khẩu / quản lý credential](features/F01-03_khoi-phuc-mat-khau-quan-ly-credential/technical-spec.md) | P1 · Slice S09 | LOGICAL | [ ] Planned | [ ] Pending · chưa duyệt | F01-01, F01-02, F01-04 | P09 | — |
| 45 | M02 | [F02-01 Hồ sơ cá nhân và ảnh đại diện](features/F02-01_ho-so-ca-nhan-va-anh-dai-dien/technical-spec.md) | P1 · Slice S09 | LOGICAL | [ ] Planned | [ ] Pending · chưa duyệt | F01-01, F01-04 | P09 | — |
| 46 | M02 | [F02-02 Thiết lập chữ ký hiển thị](features/F02-02_thiet-lap-chu-ky-hien-thi/technical-spec.md) | P1 · Slice S09 | LOGICAL | [ ] Planned | [ ] Pending · chưa duyệt | F02-01 | P09 | — |
| 47 | M02 | [F02-03 Tùy chọn cá nhân và truy cập bảo mật](features/F02-03_tuy-chon-ca-nhan-va-truy-cap-bao-mat/technical-spec.md) | P1 · Slice S09 | LOGICAL | [ ] Planned | [ ] Pending · chưa duyệt | F01-04 | P09 | — |
| 48 | M02 | [F02-04 Sổ địa chỉ và nhóm liên hệ](features/F02-04_so-dia-chi-va-nhom-lien-he/technical-spec.md) | P1 · Slice S09 | LOGICAL | [ ] Planned | [ ] Pending · chưa duyệt | F02-01, F03-03, F06-02 | P09 | — |
| 49 | M04 | [F04-01 Tổng quan công việc ký theo workspace và hộp thư ký](features/F04-01_tong-quan-cong-viec-ky-theo-workspace-va-hop-thu-ky/technical-spec.md) | P1 · Slice S09 | LOGICAL | [ ] Planned | [ ] Pending · chưa duyệt | F03-01, F03-04, F09-01 | P09 | — |
| 50 | M04 | [F04-02 Hoạt động gần đây và thao tác nhanh](features/F04-02_hoat-dong-gan-day-va-thao-tac-nhanh/technical-spec.md) | P1 · Slice S09 | LOGICAL | [ ] Planned | [ ] Pending · chưa duyệt | F03-04, F14-01 | P09 | — |
| 51 | M05 | [F05-05 Chia sẻ nội bộ, quyền truy cập và lưu trữ](features/F05-05_chia-se-noi-bo-quyen-truy-cap-va-luu-tru/technical-spec.md) | P1 · Slice S09 | LOGICAL | [ ] Planned | [ ] Pending · chưa duyệt | F05-01, F03-04 | P09 | — |
| 52 | M05 | [F05-06 Import nhiều định dạng và chuyển sang PDF](features/F05-06_import-nhieu-dinh-dang-va-chuyen-sang-pdf/technical-spec.md) | P1 · Slice S09 | LOGICAL | [ ] Planned | [ ] Pending · chưa duyệt | F05-01, F05-03, F05-04, F06-01, F14-01 | P09 | — |
| 53 | M05 | [F05-09 Watermark bản nháp và xem kiểm soát](features/F05-09_watermark-ban-nhap-va-xem-kiem-soat/technical-spec.md) | P1 · Slice S09 | LOGICAL | [ ] Planned | [ ] Pending · chưa duyệt | F05-03, F06-04, F09-04, F12-02 | P09 | — |
| 54 | M06 | [F06-03 Cấu hình yêu cầu ký và lưu nháp](features/F06-03_cau-hinh-yeu-cau-ky-va-luu-nhap/technical-spec.md) | P1 · Slice S09 | LOGICAL | [ ] Planned | [ ] Pending · chưa duyệt | F06-01 | P09 | — |
| 55 | M03 | [F03-08 Branding workspace và hồ sơ gửi/ký](features/F03-08_branding-workspace-va-ho-so-gui-ky/technical-spec.md) | P1 · Slice S09 | LOGICAL | [ ] Planned | [ ] Pending · chưa duyệt | F03-03, F06-03, F18-01 | P09 | — |
| 56 | M06 | [F06-09 Tài liệu bổ sung, per-document visibility và acknowledgement](features/F06-09_tai-lieu-bo-sung-per-document-visibility-va-acknowledgement/technical-spec.md) | P1 · Slice S09 | LOGICAL | [ ] Planned | [ ] Pending · chưa duyệt | F06-01, F06-02, F06-04, F10-02, F14-01 | P09 | — |
| 57 | M07 | [F07-05 Thư viện trường eSign và nhập liệu mở rộng](features/F07-05_thu-vien-truong-esign-va-nhap-lieu-mo-rong/technical-spec.md) | P1 · Slice S09 | LOGICAL | [ ] Planned | [ ] Pending · chưa duyệt | F07-02, F07-03, F10-02, F10-03 | P09 | — |
| 58 | M08 | [F08-01 Tạo mẫu, danh sách và quản lý metadata](features/F08-01_tao-mau-danh-sach-va-quan-ly-metadata/technical-spec.md) | P1 · Slice S09 | LOGICAL | [ ] Planned | [ ] Pending · chưa duyệt | F05-01, F06-01 | P09 | — |
| 59 | M08 | [F08-02 Thiết kế mẫu, role slots và xuất bản phiên bản](features/F08-02_thiet-ke-mau-role-slots-va-xuat-ban-phien-ban/technical-spec.md) | P1 · Slice S09 | LOGICAL | [ ] Planned | [ ] Pending · chưa duyệt | F07-01, F08-01 | P09 | — |
| 60 | M07 | [F07-06 Trường prefill/read-only, custom field library](features/F07-06_truong-prefill-read-only-custom-field-library/technical-spec.md) | P1 · Slice S09 | LOGICAL | [ ] Planned | [ ] Pending · chưa duyệt | F07-02, F07-03, F07-05, F08-02 | P09 | — |
| 61 | M08 | [F08-03 Dùng mẫu tạo envelope mới](features/F08-03_dung-mau-tao-envelope-moi/technical-spec.md) | P1 · Slice S09 | LOGICAL | [ ] Planned | [ ] Pending · chưa duyệt | F06-01, F08-01, F08-02 | P09 | — |
| 62 | M08 | [F08-04 Archive, phục hồi và phạm vi sử dụng mẫu](features/F08-04_archive-phuc-hoi-va-pham-vi-su-dung-mau/technical-spec.md) | P1 · Slice S09 | LOGICAL | [ ] Planned | [ ] Pending · chưa duyệt | F08-01 | P09 | — |
| 63 | M08 | [F08-06 Xuất bản mẫu dùng chung có quản lý version và constraints](features/F08-06_xuat-ban-mau-dung-chung-co-quan-ly-version-va-constraints/technical-spec.md) | P1 · Slice S09 | LOGICAL | [ ] Planned | [ ] Pending · chưa duyệt | F03-03, F07-06, F08-01, F08-02, F08-03, F08-04 | P09 | — |
| 64 | M09 | [F09-05 Vai trò recipient mở rộng: CC, cần xem, điền/điều phối](features/F09-05_vai-tro-recipient-mo-rong-cc-can-xem-dien-dieu-phoi/technical-spec.md) | P1 · Slice S09 | LOGICAL | [ ] Planned | [ ] Pending · chưa duyệt | F06-02, F06-09, F09-01, F09-02, F10-01, F14-01 | P09 | — |
| 65 | M10 | [F10-07 Tự ký hồ sơ và trải nghiệm host ký trực tiếp](features/F10-07_tu-ky-ho-so-va-trai-nghiem-host-ky-truc-tiep/technical-spec.md) | P1 · Slice S09 | LOGICAL | [ ] Planned | [ ] Pending · chưa duyệt | F06-01, F06-02, F10-01, F10-03, F11-02, F12-02 | P09 | — |
| 66 | M10 | [F10-08 Guided/responsive signing, accessibility và offline draft](features/F10-08_guided-responsive-signing-accessibility-va-offline-draft/technical-spec.md) | P1 · Slice S09 | LOGICAL | [ ] Planned | [ ] Pending · chưa duyệt | F07-04, F07-05, F10-02, F10-03 | P09 | — |
| 67 | M10 | [F10-10 Điều khoản sử dụng hồ sơ ký và tái chấp thuận](features/F10-10_dieu-khoan-su-dung-ho-so-ky-va-tai-chap-thuan/technical-spec.md) | P1 · Slice S09 | LOGICAL | [ ] Planned | [ ] Pending · chưa duyệt | F09-02, F10-03, F14-01 | P09 | — |
| 68 | M11 | [F11-05 Hàng đợi enrollment/renewal và duyệt danh tính nội bộ](features/F11-05_hang-doi-enrollment-renewal-va-duyet-danh-tinh-noi-bo/technical-spec.md) | P1 · Slice S09 | LOGICAL | [ ] Planned | [ ] Pending · chưa duyệt | F11-01, F11-02, F11-03, F14-01, F18-01 | P09 | — |
| 69 | M13 | [F13-03 Xuất report kiểm tra](features/F13-03_xuat-report-kiem-tra/technical-spec.md) | P1 · Slice S09 | LOGICAL | [ ] Planned | [ ] Pending · chưa duyệt | F13-01 | P09 | — |
| 70 | M13 | [F13-04 Xác minh bằng bộ công cụ độc lập/offline và package](features/F13-04_xac-minh-bang-bo-cong-cu-doc-lap-offline-va-package/technical-spec.md) | P1 · Slice S09 | LOGICAL | [ ] Planned | [ ] Pending · chưa duyệt | F11-04, F13-01, F13-02, F13-03, F14-02 | P09 | — |
| 71 | M14 | [F14-03 Đối soát integrity, retention và điều tra](features/F14-03_doi-soat-integrity-retention-va-dieu-tra/technical-spec.md) | P1 · Slice S09 | LOGICAL | [ ] Planned | [ ] Pending · chưa duyệt | F14-01 | P09 | — |
| 72 | M05 | [F05-08 Thùng rác logic, khôi phục và chính sách ẩn](features/F05-08_thung-rac-logic-khoi-phuc-va-chinh-sach-an/technical-spec.md) | P1 · Slice S09 | LOGICAL | [ ] Planned | [ ] Pending · chưa duyệt | F05-05, F06-05, F09-03, F14-03 | P09 | — |
| 73 | M15 | [F15-02 OCR dự phòng](features/F15-02_ocr-du-phong/technical-spec.md) | P1 · Slice S09 | LOGICAL | [ ] Planned | [ ] Pending · chưa duyệt | F15-01 | P09 | — |
| 74 | M17 | [F17-01 Kho hợp đồng hoàn tất và metadata](features/F17-01_kho-hop-dong-hoan-tat-va-metadata/technical-spec.md) | P1 · Slice S09 | LOGICAL | [ ] Planned | [ ] Pending · chưa duyệt | F09-04 | P09 | — |
| 75 | M17 | [F17-04 Import hợp đồng đã thực hiện từ bên ngoài, duplicate & ingestion jobs](features/F17-04_import-hop-dong-da-thuc-hien-tu-ben-ngoai-duplicate-ingestion/technical-spec.md) | P1 · Slice S09 | LOGICAL | [ ] Planned | [ ] Pending · chưa duyệt | F05-01, F05-04, F13-01, F15-01, F17-01 | P09 | — |
| 76 | M18 | [F18-02 Nhắc ký và cảnh báo hết hạn](features/F18-02_nhac-ky-va-canh-bao-het-han/technical-spec.md) | P1 · Slice S09 | LOGICAL | [ ] Planned | [ ] Pending · chưa duyệt | F18-01 | P09 | — |
| 77 | M18 | [F18-03 Hộp thông báo và thiết lập cá nhân](features/F18-03_hop-thong-bao-va-thiet-lap-ca-nhan/technical-spec.md) | P1 · Slice S09 | LOGICAL | [ ] Planned | [ ] Pending · chưa duyệt | F18-01 | P09 | — |
| 78 | M04 | [F04-03 Báo cáo vận hành ký và xuất dữ liệu](features/F04-03_bao-cao-van-hanh-ky-va-xuat-du-lieu/technical-spec.md) | P1 · Slice S09 | LOGICAL | [ ] Planned | [ ] Pending · chưa duyệt | F04-01, F06-05, F09-04, F14-01, F18-03 | P09 | — |
| 79 | M06 | [F06-07 Metadata nghiệp vụ cấu hình trên envelope](features/F06-07_metadata-nghiep-vu-cau-hinh-tren-envelope/technical-spec.md) | P1 · Slice S09 | LOGICAL | [ ] Planned | [ ] Pending · chưa duyệt | F04-03, F06-03, F06-04, F06-05, F14-01 | P09 | — |
| 80 | M10 | [F10-06 Trao đổi comment trên hồ sơ ký](features/F10-06_trao-doi-comment-tren-ho-so-ky/technical-spec.md) | P1 · Slice S09 | LOGICAL | [ ] Planned | [ ] Pending · chưa duyệt | F06-05, F06-09, F10-01, F14-01, F18-03 | P09 | — |
| 81 | M14 | [F14-04 Gói tải hồ sơ ký, chứng từ và dữ liệu form theo lô](features/F14-04_goi-tai-ho-so-ky-chung-tu-va-du-lieu-form-theo-lo/technical-spec.md) | P1 · Slice S09 | LOGICAL | [ ] Planned | [ ] Pending · chưa duyệt | F04-03, F06-09, F09-04, F13-03, F14-02 | P09 | — |
| 82 | M18 | [F18-04 Theo dõi delivery, bounce và xử lý gửi lại an toàn](features/F18-04_theo-doi-delivery-bounce-va-xu-ly-gui-lai-an-toan/technical-spec.md) | P1 · Slice S09 | LOGICAL | [ ] Planned | [ ] Pending · chưa duyệt | F09-01, F14-01, F18-01, F18-02 | P09 | — |
| 83 | M19 | [F19-01 Quản trị trạng thái tài khoản](features/F19-01_quan-tri-trang-thai-tai-khoan/technical-spec.md) | P1 · Slice S09 | LOGICAL | [ ] Planned | [ ] Pending · chưa duyệt | F01-04, F03-03 | P09 | — |
| 84 | M19 | [F19-02 Theo dõi vận hành và xử lý sự cố tối thiểu](features/F19-02_theo-doi-van-hanh-va-xu-ly-su-co-toi-thieu/technical-spec.md) | P1 · Slice S09 | LOGICAL | [ ] Planned | [ ] Pending · chưa duyệt | F01-04 | P09 | — |
| 85 | M03 | [F03-05 Nhóm người dùng, permission profile và phân quyền linh hoạt](features/F03-05_nhom-nguoi-dung-permission-profile-va-phan-quyen-linh-hoat/technical-spec.md) | P2 · Slice S09 | LOGICAL | [ ] Planned | [ ] Pending · chưa duyệt | F03-02, F03-03, F03-04, F14-01 | P09 | — |
| 86 | M03 | [F03-06 Shared access quản lý/gửi envelope thay owner (không ký thay)](features/F03-06_shared-access-quan-ly-gui-envelope-thay-owner-khong-ky-thay/technical-spec.md) | P2 · Slice S09 | LOGICAL | [ ] Planned | [ ] Pending · chưa duyệt | F03-04, F06-01, F06-04, F09-03, F14-01 | P09 | — |
| 87 | M03 | [F03-07 Chuyển chủ sở hữu/quản lý hồ sơ sau ký](features/F03-07_chuyen-chu-so-huu-quan-ly-ho-so-sau-ky/technical-spec.md) | P2 · Slice S09 | LOGICAL | [ ] Planned | [ ] Pending · chưa duyệt | F03-04, F05-05, F09-04, F14-01, F14-02 | P09 | — |
| 88 | M06 | [F06-06 Bulk send và quản lý batch](features/F06-06_bulk-send-va-quan-ly-batch/technical-spec.md) | P2 · Slice S09 | LOGICAL | [ ] Planned | [ ] Pending · chưa duyệt | F06-04, F06-05, F08-03, F09-03, F14-01, F18-01 | P09 | — |
| 89 | M06 | [F06-08 Correct/reissue hồ sơ đang gửi theo revision an toàn](features/F06-08_correct-reissue-ho-so-dang-gui-theo-revision-an-toan/technical-spec.md) | P2 · Slice S09 | LOGICAL | [ ] Planned | [ ] Pending · chưa duyệt | F06-04, F06-05, F09-03, F12-01, F12-03, F14-01 | P09 | — |
| 90 | M06 | [F06-10 Khóa chỉnh sửa và kiểm soát cộng tác](features/F06-10_khoa-chinh-sua-va-kiem-soat-cong-tac/technical-spec.md) | P2 · Slice S09 | LOGICAL | [ ] Planned | [ ] Pending · chưa duyệt | F06-01, F06-04, F06-08, F07-04, F14-01 | P09 | — |
| 91 | M07 | [F07-07 Vị trí anchor tự động theo văn bản](features/F07-07_vi-tri-anchor-tu-dong-theo-van-ban/technical-spec.md) | P2 · Slice S09 | LOGICAL | [ ] Planned | [ ] Pending · chưa duyệt | F05-03, F07-02, F07-04, F15-01 | P09 | — |
| 92 | M07 | [F07-08 Phát hiện trường AcroForm và đề xuất chuyển đổi](features/F07-08_phat-hien-truong-acroform-va-de-xuat-chuyen-doi/technical-spec.md) | P2 · Slice S09 | LOGICAL | [ ] Planned | [ ] Pending · chưa duyệt | F05-01, F05-06, F07-02, F07-05 | P09 | — |
| 93 | M07 | [F07-09 Conditional, calculated, linked field rules](features/F07-09_conditional-calculated-linked-field-rules/technical-spec.md) | P2 · Slice S09 | LOGICAL | [ ] Planned | [ ] Pending · chưa duyệt | F07-03, F07-05, F07-06, F10-02, F10-03 | P09 | — |
| 94 | M07 | [F07-10 Field/document markup có kiểm soát và phê duyệt sửa](features/F07-10_field-document-markup-co-kiem-soat-va-phe-duyet-sua/technical-spec.md) | P2 · Slice S09 | LOGICAL | [ ] Planned | [ ] Pending · chưa duyệt | F06-08, F07-03, F09-02, F10-03, F14-01 | P09 | — |
| 95 | M08 | [F08-05 Ghép nhiều template và tài liệu thành nháp](features/F08-05_ghep-nhieu-template-va-tai-lieu-thanh-nhap/technical-spec.md) | P2 · Slice S09 | LOGICAL | [ ] Planned | [ ] Pending · chưa duyệt | F06-01, F06-02, F07-04, F08-02, F08-03 | P09 | — |
| 96 | M09 | [F09-06 Điều kiện, lịch gửi, delay và pause/resume bước](features/F09-06_dieu-kien-lich-gui-delay-va-pause-resume-buoc/technical-spec.md) | P2 · Slice S09 | LOGICAL | [ ] Planned | [ ] Pending · chưa duyệt | F06-02, F07-09, F09-01, F09-03, F12-03, F14-01, F18-01 | P09 | — |
| 97 | M09 | [F09-07 Nhóm người ký (any-one-of group)](features/F09-07_nhom-nguoi-ky-any-one-of-group/technical-spec.md) | P2 · Slice S09 | LOGICAL | [ ] Planned | [ ] Pending · chưa duyệt | F03-05, F06-02, F09-01, F10-01, F11-02, F12-03, F14-01 | P09 | — |
| 98 | M09 | [F09-08 Đổi người chịu trách nhiệm/delegated signer có bằng chứng](features/F09-08_doi-nguoi-chiu-trach-nhiem-delegated-signer-co-bang-chung/technical-spec.md) | P2 · Slice S09 | LOGICAL | [ ] Planned | [ ] Pending · chưa duyệt | F06-08, F09-01, F09-03, F10-01, F11-01, F12-01, F14-01, F18-01 | P09 | — |
| 99 | M10 | [F10-05 Signer attachments và drawing có kiểm soát](features/F10-05_signer-attachments-va-drawing-co-kiem-soat/technical-spec.md) | P2 · Slice S09 | LOGICAL | [ ] Planned | [ ] Pending · chưa duyệt | F06-09, F07-05, F10-02, F10-03, F12-01, F14-02 | P09 | — |
| 100 | M10 | [F10-09 Access-code bổ sung theo risk policy](features/F10-09_access-code-bo-sung-theo-risk-policy/technical-spec.md) | P2 · Slice S09 | LOGICAL | [ ] Planned | [ ] Pending · chưa duyệt | F01-02, F10-01, F10-03, F11-01, F14-01 | P09 | — |
| 101 | M12 | [F12-04 Timestamp chuẩn và nâng cấp bằng chứng dài hạn (conditional)](features/F12-04_timestamp-chuan-va-nang-cap-bang-chung-dai-han-conditional/technical-spec.md) | P2 · Slice S09 | LOGICAL | [ ] Planned | [ ] Pending · chưa duyệt | F11-04, F12-02, F12-03, F13-02, F14-02 | P09 | — |
| 102 | M14 | [F14-06 Authoritative internal reference và đối soát bản sao](features/F14-06_authoritative-internal-reference-va-doi-soat-ban-sao/technical-spec.md) | P2 · Slice S09 | LOGICAL | [ ] Planned | [ ] Pending · chưa duyệt | F03-07, F12-03, F13-01, F14-02, F14-03 | P09 | — |
| 103 | M15 | [F15-04 So sánh nội dung giữa hai phiên bản](features/F15-04_so-sanh-noi-dung-giua-hai-phien-ban/technical-spec.md) | P2 · Slice S09 | LOGICAL | [ ] Planned | [ ] Pending · chưa duyệt | F15-01 | P09 | — |
| 104 | M15 | [F15-05 Schema trích xuất trường tùy chỉnh và batch reprocess](features/F15-05_schema-trich-xuat-truong-tuy-chinh-va-batch-reprocess/technical-spec.md) | P2 · Slice S09 | LOGICAL | [ ] Planned | [ ] Pending · chưa duyệt | F03-04, F15-01, F15-02, F15-03, F17-01 | P09 | — |
| 105 | M15 | [F15-06 AI đề xuất field/loại agreement cho Editor và Template Builder](features/F15-06_ai-de-xuat-field-loai-agreement-cho-editor-va-template-builder/technical-spec.md) | P2 · Slice S09 | LOGICAL | [ ] Planned | [ ] Pending · chưa duyệt | F05-04, F07-01, F08-02, F15-01 | P09 | — |
| 106 | M16 | [F16-03 Tìm kiếm ngữ nghĩa trên kho được phép](features/F16-03_tim-kiem-ngu-nghia-tren-kho-duoc-phep/technical-spec.md) | P2 · Slice S09 | LOGICAL | [ ] Planned | [ ] Pending · chưa duyệt | F15-01 | P09 | — |
| 107 | M16 | [F16-04 Hỏi đáp nhiều tài liệu](features/F16-04_hoi-dap-nhieu-tai-lieu/technical-spec.md) | P2 · Slice S09 | LOGICAL | [ ] Planned | [ ] Pending · chưa duyệt | F16-01 | P09 | — |
| 108 | M17 | [F17-02 Theo dõi nghĩa vụ đã xác nhận](features/F17-02_theo-doi-nghia-vu-da-xac-nhan/technical-spec.md) | P2 · Slice S09 | LOGICAL | [ ] Planned | [ ] Pending · chưa duyệt | F17-01 | P09 | — |
| 109 | M17 | [F17-03 Theo dõi ngày hết hạn/gia hạn](features/F17-03_theo-doi-ngay-het-han-gia-han/technical-spec.md) | P2 · Slice S09 | LOGICAL | [ ] Planned | [ ] Pending · chưa duyệt | F17-01, F18-02 | P09 | — |
| 110 | M17 | [F17-05 Party registry & agreement hierarchies](features/F17-05_party-registry-agreement-hierarchies/technical-spec.md) | P2 · Slice S09 | LOGICAL | [ ] Planned | [ ] Pending · chưa duyệt | F03-04, F15-03, F17-01, F17-04 | P09 | — |
| 111 | M17 | [F17-06 Agreement sets, smart filters và quyền chia sẻ theo phạm vi](features/F17-06_agreement-sets-smart-filters-va-quyen-chia-se-theo-pham-vi/technical-spec.md) | P2 · Slice S09 | LOGICAL | [ ] Planned | [ ] Pending · chưa duyệt | F03-03, F15-03, F16-03, F17-01 | P09 | — |
| 112 | M17 | [F17-07 Worksheets phân tích danh mục hợp đồng (AI generated columns)](features/F17-07_worksheets-phan-tich-danh-muc-hop-dong-ai-generated-columns/technical-spec.md) | P2 · Slice S09 | LOGICAL | [ ] Planned | [ ] Pending · chưa duyệt | F15-05, F16-04, F17-01, F17-06 | P09 | — |
| 113 | M17 | [F17-08 Portfolio dashboards, saved reports và CSV/export có quyền](features/F17-08_portfolio-dashboards-saved-reports-va-csv-export-co-quyen/technical-spec.md) | P2 · Slice S09 | LOGICAL | [ ] Planned | [ ] Pending · chưa duyệt | F03-04, F15-03, F17-01 | P09 | — |
| 114 | M17 | [F17-09 Calendar/milestone view và reminder subscriptions](features/F17-09_calendar-milestone-view-va-reminder-subscriptions/technical-spec.md) | P2 · Slice S09 | LOGICAL | [ ] Planned | [ ] Pending · chưa duyệt | F15-03, F17-02, F18-02, F17-03 | P09 | — |
| 115 | M19 | [F19-03 Thiết lập chính sách an toàn toàn hệ thống](features/F19-03_thiet-lap-chinh-sach-an-toan-toan-he-thong/technical-spec.md) | P2 · Slice S09 | LOGICAL | [ ] Planned | [ ] Pending · chưa duyệt | F01-01 | P09 | — |
| 116 | M14 | [F14-05 Retention/purge, hold nội bộ và export trước xóa](features/F14-05_retention-purge-hold-noi-bo-va-export-truoc-xoa/technical-spec.md) | P2 · Slice S09 | LOGICAL | [ ] Planned | [ ] Pending · chưa duyệt | F05-08, F14-01, F14-03, F14-04, F18-02, F19-03 | P09 | — |
| 117 | M19 | [F19-04 Phân cấp quản trị và feature access policy](features/F19-04_phan-cap-quan-tri-va-feature-access-policy/technical-spec.md) | P2 · Slice S09 | LOGICAL | [ ] Planned | [ ] Pending · chưa duyệt | F03-03, F03-05, F14-01, F19-03 | P09 | — |
| 118 | M19 | [F19-05 Quản lý nhiều workspace/account được ủy quyền và thao tác quản trị theo lô](features/F19-05_quan-ly-nhieu-workspace-account-duoc-uy-quyen-va-thao-tac-quan/technical-spec.md) | P2 · Slice S09 | LOGICAL | [ ] Planned | [ ] Pending · chưa duyệt | F03-01, F03-02, F03-03, F19-01, F19-04 | P09 | — |
| 119 | M19 | [F19-06 Trang trạng thái công khai và thông báo sự cố](features/F19-06_trang-trang-thai-cong-khai-va-thong-bao-su-co/technical-spec.md) | P2 · Slice S09 | LOGICAL | [ ] Planned | [ ] Pending · chưa duyệt | F14-01, F18-03, F19-02, F19-03 | P09 | — |
| 120 | M20 | [F20-01 Quy tắc chuyển bước nghiệp vụ có cấu hình](features/F20-01_quy-tac-chuyen-buoc-nghiep-vu-co-cau-hinh/technical-spec.md) | P2 · Slice S09 | LOGICAL | [ ] Planned | [ ] Pending · chưa duyệt | F18-01 | P09 | — |
| 121 | M20 | [F20-04 Workflow instance monitoring, pause/resume/cancel/reconcile](features/F20-04_workflow-instance-monitoring-pause-resume-cancel-reconcile/technical-spec.md) | P2 · Slice S09 | LOGICAL | [ ] Planned | [ ] Pending · chưa duyệt | F09-03, F14-01, F18-01, F20-01 | P09 | — |
| 122 | M20 | [F20-07 Automation execution analytics và audit/reliability views](features/F20-07_automation-execution-analytics-va-audit-reliability-views/technical-spec.md) | P2 · Slice S09 | LOGICAL | [ ] Planned | [ ] Pending · chưa duyệt | F14-01, F19-02, F20-04 | P09 | — |
| 123 | M21 | [F21-01 Web Forms builder, schema nhiều trang và điều kiện hiển thị](features/F21-01_web-forms-builder-schema-nhieu-trang-va-dieu-kien-hien-thi/technical-spec.md) | P2 · Slice S09 | LOGICAL | [ ] Planned | [ ] Pending · chưa duyệt | F01-02, F03-03, F08-01 | P09 | — |
| 124 | M21 | [F21-02 Tạo form từ template/native PDF và AI schema proposal](features/F21-02_tao-form-tu-template-native-pdf-va-ai-schema-proposal/technical-spec.md) | P2 · Slice S09 | LOGICAL | [ ] Planned | [ ] Pending · chưa duyệt | F08-02, F15-01, F15-06, F21-01 | P09 | — |
| 125 | M21 | [F21-03 Form instances, link/email, prefill và standalone submissions](features/F21-03_form-instances-link-email-prefill-va-standalone-submissions/technical-spec.md) | P2 · Slice S09 | LOGICAL | [ ] Planned | [ ] Pending · chưa duyệt | F01-04, F03-04, F18-01, F21-01 | P09 | — |
| 126 | M21 | [F21-04 Map dữ liệu form sang envelope/template draft và handoff signing](features/F21-04_map-du-lieu-form-sang-envelope-template-draft-va-handoff-signi/technical-spec.md) | P2 · Slice S09 | LOGICAL | [ ] Planned | [ ] Pending · chưa duyệt | F06-01, F08-02, F10-01, F21-03 | P09 | — |
| 127 | M21 | [F21-05 Dynamic Document Generation template, typed placeholders và tables](features/F21-05_dynamic-document-generation-template-typed-placeholders-va-tab/technical-spec.md) | P2 · Slice S09 | LOGICAL | [ ] Planned | [ ] Pending · chưa duyệt | F05-01, F08-01, F21-01 | P09 | — |
| 128 | M21 | [F21-06 DocGen render jobs & preview to immutable version](features/F21-06_docgen-render-jobs-preview-to-immutable-version/technical-spec.md) | P2 · Slice S09 | LOGICAL | [ ] Planned | [ ] Pending · chưa duyệt | F05-01, F06-01, F07-01, F21-03, F21-05 | P09 | — |
| 129 | M22 | [F22-01 Agreement Desk request intake, task board và assignment](features/F22-01_agreement-desk-request-intake-task-board-va-assignment/technical-spec.md) | P2 · Slice S09 | LOGICAL | [ ] Planned | [ ] Pending · chưa duyệt | F03-03, F05-01, F18-01, F21-03 | P09 | — |
| 130 | M16 | [F16-05 In-context assistant cho request/related agreements và brief](features/F16-05_in-context-assistant-cho-request-related-agreements-va-brief/technical-spec.md) | P2 · Slice S09 | LOGICAL | [ ] Planned | [ ] Pending · chưa duyệt | F16-01, F16-04, F17-05, F22-01 | P09 | — |
| 131 | M16 | [F16-06 Action proposal và handoff cho human follow-up](features/F16-06_action-proposal-va-handoff-cho-human-follow-up/technical-spec.md) | P2 · Slice S09 | LOGICAL | [ ] Planned | [ ] Pending · chưa duyệt | F15-03, F16-01, F17-02, F22-01 | P09 | — |
| 132 | M20 | [F20-05 Workflow trigger và step data mapping/allowlist](features/F20-05_workflow-trigger-va-step-data-mapping-allowlist/technical-spec.md) | P2 · Slice S09 | LOGICAL | [ ] Planned | [ ] Pending · chưa duyệt | F20-01, F20-04, F21-03, F22-01 | P09 | — |
| 133 | M22 | [F22-02 Clause library & versioned review playbooks](features/F22-02_clause-library-versioned-review-playbooks/technical-spec.md) | P2 · Slice S09 | LOGICAL | [ ] Planned | [ ] Pending · chưa duyệt | F03-03, F05-04, F15-01, F15-03 | P09 | — |
| 134 | M15 | [F15-07 AI review contract theo playbook phiên bản hóa](features/F15-07_ai-review-contract-theo-playbook-phien-ban-hoa/technical-spec.md) | P2 · Slice S09 | LOGICAL | [ ] Planned | [ ] Pending · chưa duyệt | F15-01, F15-03, F22-01, F22-02 | P09 | — |
| 135 | M22 | [F22-03 Negotiation workspace, comment/redline và revision comparison](features/F22-03_negotiation-workspace-comment-redline-va-revision-comparison/technical-spec.md) | P2 · Slice S09 | LOGICAL | [ ] Planned | [ ] Pending · chưa duyệt | F03-04, F05-04, F15-04, F22-01 | P09 | — |
| 136 | M15 | [F15-08 Gợi ý sửa clause/redline có nguồn và duyệt từng thay đổi](features/F15-08_goi-y-sua-clause-redline-co-nguon-va-duyet-tung-thay-doi/technical-spec.md) | P2 · Slice S09 | LOGICAL | [ ] Planned | [ ] Pending · chưa duyệt | F15-04, F15-07, F22-02, F22-03 | P09 | — |
| 137 | M22 | [F22-04 Human approvals, finalization & handoff to signing lifecycle](features/F22-04_human-approvals-finalization-handoff-to-signing-lifecycle/technical-spec.md) | P2 · Slice S09 | LOGICAL | [ ] Planned | [ ] Pending · chưa duyệt | F06-01, F09-02, F14-01, F22-01 | P09 | — |
| 138 | M01 | [F01-05 Đăng nhập federated/SSO tổ chức](features/F01-05_dang-nhap-federated-sso-to-chuc/technical-spec.md) | P3 · Slice S09 | LOGICAL | [ ] Planned | [ ] Pending · chưa duyệt | F01-01, F01-02, F01-04, F03-03, F14-01 | P09 | — |
| 139 | M05 | [F05-07 Import tài liệu từ kho ngoài có quyền](features/F05-07_import-tai-lieu-tu-kho-ngoai-co-quyen/technical-spec.md) | P3 · Slice S09 | LOGICAL | [ ] Planned | [ ] Pending · chưa duyệt | F03-04, F05-01, F05-06, F06-01 | P09 | — |
| 140 | M10 | [F10-11 Embedded portal trong ứng dụng ngoài](features/F10-11_embedded-portal-trong-ung-dung-ngoai/technical-spec.md) | P3 · Slice S09 | LOGICAL | [ ] Planned | [ ] Pending · chưa duyệt | F10-01, F10-03, F12-01, F14-01 | P09 | — |
| 141 | M11 | [F11-06 Adapter nhà cung cấp định danh/chứng thư ngoài](features/F11-06_adapter-nha-cung-cap-dinh-danh-chung-thu-ngoai/technical-spec.md) | P3 · Slice S09 | LOGICAL | [ ] Planned | [ ] Pending · chưa duyệt | F10-01, F11-01, F11-02, F11-04, F12-01, F13-02 | P09 | — |
| 142 | M18 | [F18-05 Delivery nhiều kênh SMS/WhatsApp và fallback email](features/F18-05_delivery-nhieu-kenh-sms-whatsapp-va-fallback-email/technical-spec.md) | P3 · Slice S09 | LOGICAL | [ ] Planned | [ ] Pending · chưa duyệt | F10-01, F18-01, F18-02, F18-04 | P09 | — |
| 143 | M18 | [F18-06 Lưu trữ email có kiểm soát](features/F18-06_luu-tru-email-co-kiem-soat/technical-spec.md) | P3 · Slice S09 | LOGICAL | [ ] Planned | [ ] Pending · chưa duyệt | F03-03, F14-01, F14-05, F18-04 | P09 | — |
| 144 | M20 | [F20-02 Tự động hóa hậu ký/ tích hợp webhook](features/F20-02_tu-dong-hoa-hau-ky-tich-hop-webhook/technical-spec.md) | P3 · Slice S09 | LOGICAL | [ ] Planned | [ ] Pending · chưa duyệt | F18-01 | P09 | — |
| 145 | M20 | [F20-03 No-code designer/agent thao tác tự động](features/F20-03_no-code-designer-agent-thao-tac-tu-dong/technical-spec.md) | P3 · Slice S09 | LOGICAL | [ ] Planned | [ ] Pending · chưa duyệt | F20-05 | P09 | — |
| 146 | M20 | [F20-06 Agent Studio mô phỏng: cấu hình playbook, multi-step proposal, human review](features/F20-06_agent-studio-mo-phong-cau-hinh-playbook-multi-step-proposal-hu/technical-spec.md) | P3 · Slice S09 | LOGICAL | [ ] Planned | [ ] Pending · chưa duyệt | F15-07, F16-05, F20-03, F22-02, F16-06 | P09 | — |
| 147 | M22 | [F22-05 Connector/Connected Fields & extension adapter (source data snapshot + export control)](features/F22-05_connector-connected-fields-extension-adapter-source-data-snaps/technical-spec.md) | P3 · Slice S09 | LOGICAL | [ ] Planned | [ ] Pending · chưa duyệt | F03-04, F14-01, F20-02, F21-06, F22-01 | P09 | — |
| 148 | M22 | [F22-06 Scoped Agreement APIs / MCP-compatible read/proposal adapter](features/F22-06_scoped-agreement-apis-mcp-compatible-read-proposal-adapter/technical-spec.md) | P3 · Slice S09 | LOGICAL | [ ] Planned | [ ] Pending · chưa duyệt | F01-04, F03-04, F16-06, F20-05, F22-05 | P09 | — |

### Module progress (read-only summary; execute by rank above)

| Module | Name | Features | BE tick | UI tick |
| --- | --- | --- | --- | --- |
| M01 | Authentication | 5 | 1 | 0 |
| M02 | Personal Account | 4 | 0 | 0 |
| M03 | Organization & Workspace | 8 | 0 | 0 |
| M04 | Dashboard & Reports | 3 | 0 | 0 |
| M05 | Document Management | 9 | 0 | 0 |
| M06 | Envelope Management | 10 | 0 | 0 |
| M07 | Document Editor | 10 | 0 | 0 |
| M08 | Template Management | 6 | 0 | 0 |
| M09 | Signing Workflow | 8 | 0 | 0 |
| M10 | Signing Portal | 11 | 0 | 0 |
| M11 | PKI & Key Management | 6 | 0 | 0 |
| M12 | Digital Signature | 4 | 0 | 0 |
| M13 | Document Verification | 4 | 0 | 0 |
| M14 | Evidence & Audit | 6 | 0 | 0 |
| M15 | Document Intelligence | 8 | 0 | 0 |
| M16 | AI Assistant | 6 | 0 | 0 |
| M17 | Agreement Management | 9 | 0 | 0 |
| M18 | Notification | 6 | 0 | 0 |
| M19 | System Administration | 6 | 0 | 0 |
| M20 | Advanced Automation | 7 | 0 | 0 |
| M21 | Web Forms & Document Generation | 6 | 0 | 0 |
| M22 | Agreement Desk, CLM & Integrations | 6 | 0 | 0 |
<!-- END BACKEND WORKLIST -->

## Work prompts

- Mặc định dùng `Đọc AGENTS.md và CURRENT STATE. Chạy python scripts/feature-context.py --mvp. Làm một luồng có UI và API thật, chạy được rồi test. Báo URL, cách thử và kết quả.`
- Khi chỉ làm BE dùng `python scripts/feature-context.py --next --brief`. Giữ scope PoC và kiểm gate trước khi mở capability.
- Chỉ thay feature ID hoặc `Làm backend đầu việc tiếp theo theo worklist, dừng nếu gate chưa đủ.`. Không tự chạy xuyên nhiều nhóm, không design DB tương lai, không stage/commit/push nếu chưa yêu cầu.

State and evidence separate. Do not bypass a mandatory gate or mark full feature DONE from backend-only proof. Preserve reported local evidence. 
