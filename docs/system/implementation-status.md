# Implementation and verification evidence

**Greenfield checkout.** B0/B1 and F01-01 scoped backend evidence are recorded in the current journals. Browser behavior and UI approval remain NOT_RUN. Previous project results, even if once recorded, do not establish a PASS here. The S01 physical/wire candidate has 10 tables, 138 columns and 10 HTTP operations. Typed direct delivery intent is the transactional outbox (no materialized event table or event FK). It is a design, not the count of an actual deployed DB/API. All later schema/API are logical only until activated by their own bounded plan and proof.

[Roadmap](../development-roadmap.md#current-state) ghép trạng thái với [Foundation](../journals/2026-12-25-s01-foundation.md#foundation_setup-be), [đăng ký ban đầu](../journals/2026-12-25-s01-registration.md#f01-01-be), [regression sau refactor](../journals/2026-12-25-s01-registration-refactor.md#f01-01-be) và [proof đăng nhập](../journals/2026-12-25-s01-login-proof.md#f01-02-be). Dùng đúng revision, fixture, thao tác đã kiểm và phần loại trừ của từng journal.

## Design readiness

Trường `specification_status` của feature trong manifest là đầu vào duy nhất cho mức thiết kế. Không dùng `code_ready`. `status` giới hạn hợp đồng hiện hành hoặc phần hỗ trợ. `delivery_slice` mới là đợt thực hiện feature. `implementation_status` và `verification_status` mô tả quan sát hiện có, không tổng hợp thành tick. `backend_status` và `ui_delivery_status` đi kèm journal riêng. `screens.json` sở hữu `design_status` theo Screen. Duyệt bản vẽ chưa chứng minh tích hợp. Chỉ UI_ACCEPTED có xác nhận của Nên mới tick UI.

| Mức | Phạm vi được hiểu | Điều kiện đi tiếp |
|---|---|---|
| LOGICAL | L1 có actor, owner, flow, quyền, quyết định, AC và tình huống kiểm tra | Chốt lệnh, dữ liệu, trạng thái, lỗi, tích hợp và chiến lược kiểm chứng |
| DETAILED | L2 có trình tự, guard, data flow, hợp đồng logic, test, UI và task | Chốt quyết định còn mở, schema/wire tối thiểu, mapping, kế hoạch, gate và fixture. Chưa code |
| READY_FOR_POC | L3 chỉ trong `design_scope` đã khoanh cho proof | Chỉ code proof theo task sau khi kiểm tiền đề. Chưa mở phần cần quyết định/provider |
| READY_FOR_IMPLEMENTATION | L3 trong phạm vi có contract, đường dẫn, migration, khóa, AC, rollback và gate rõ | Kiểm rank, dependency, source và proof bắt buộc. Với BE đã tick chỉ xem evidence và hồi quy có lý do |
| BLOCKED | Chưa thể chốt thiết kế vì `review_gap` | Gỡ lý do tại nguồn. Blocker BE có thể độc lập |

`--mvp` ưu tiên vùng UI đang mở theo rank trước hoặc tại rank BE đầu tiên chưa xong. `BUILD_UI` cần API thật đã mở hoặc BE_IMPLEMENTED_UNVERIFIED đủ điều kiện triển khai local. `TEST_FLOW` chờ Nên kiểm tra tay bản đã chạy. Chỉ chạy test tự động khi có yêu cầu riêng. Không tự mở PoC thành route. Nếu không có vùng phù hợp thì quay về việc BE. `--next` chọn rank chưa xong đầu tiên sau Foundation, không nhảy qua blocker. `stage_action` hướng dẫn lần đọc hiện tại. `work_mode` trả SETUP, DESIGN_ONLY, SCOPED_POC, CHECK_IMPLEMENTATION_GATES, REVIEW_EVIDENCE, WAIT_RANK, WAIT_ACTIVATION hoặc BLOCKED. Khi thiếu bằng chứng, giữ gate mở dù metadata hợp lệ. Chỉ lấy `observed_scope` của support theo journal gốc. Không suy từ proof tạo OWNER sang quản trị tổ chức hay từ delivery sang đủ audit.

**Source mapping.** [Cây chuẩn](../../ARCHITECTURE.md#cấu-trúc-source-chuẩn) áp dụng cho code mới. [Mapping F01-01](engineering.md#mapping-refactor) ghi source đã tách. Metadata `source_paths` và `test_paths` phân biệt actual/proposed. Path dự kiến không chứng minh đã mount route hay chạy test. Khi `test_paths.proposed` trống, chốt tên file theo [quy ước test](engineering.md#kiểm-thử) lúc kích hoạt.

Trong manifest, `active_screen_ids` chỉ gồm vùng của feature được phép nối. `all_screen_ids` gồm cả đích điều hướng và vùng dự kiến. `screens.json` giữ route dùng chung. Đọc mục Giao diện trong technical-spec hoặc chạy `--stage ui --brief` cho đúng ID. [Brief Stitch](stitch-workflow.md#regional-handoff) lấy nội dung đã biên tập cho vùng có proof, không phải điều kiện để tick BE.

### Chênh lệch khi rà soát source S01

**High · CONTRADICTION ở source, runtime NOT_RUN cho claim này.** [Audit facts by command](iam-account-delivery.md#audit-facts-by-command) yêu cầu fact SERVICE của `notifications.email` tại fence và khi reconcile. [Service M18](../../apps/api/src/modules/notifications/email-verification/email-verification.service.ts) trong `claimNotificationDelivery` và `reconcileNotificationAttempt` ghi intent/attempt, chưa thấy gọi M14 hoặc ghi audit cho hai chuyển trạng thái này. [Writer hiện có](../../apps/api/src/modules/audit/account/account.service.ts) bao phủ issuance, verification, loginPassword và [enrollment](../journals/2026-12-25-s01-enrollment.md#f01-02-be). Grant INSERT trong 001 chỉ cấp khả năng ghi. [Test P01b](../../apps/api/test/p01b.test.mjs) chưa assert các fact worker. Không suy ra proof này từ PASS của delivery.

Khi được giao xử lý, kiểm tra M14 cùng transaction của từng bước và bổ sung regression P01b cho PENDING, SUCCESS, FAILED, UNKNOWN, rollback khi append lỗi, stale fence và không lộ OTP. Kiểm tra trước khi đóng S01. Giữ nguyên journal lịch sử và trạng thái của phạm vi đã chạy.

**Đã sửa và kiểm TC-F01-01-13.** [Controller](../../apps/api/src/modules/iam/registration/registration.controller.ts) gọi [validateTarget](../../apps/api/src/modules/iam/registration/registration.schema.ts) trước body parser và admission. P01b đã quan sát cả ba POST từ chối query ngoài contract, đơn và lặp, với 422 VALIDATION_ERROR, no-store và không phát cookie. Xem [hồi quy](../journals/2026-12-25-s01-registration-refactor.md#f01-01-be).

## Status axes

[feature-context manifest](../generated/feature-context-manifest.json) owns feature status and evidence paths; roadmap provides stable ordered entry to it. Record backend status separately from UI delivery and approval. BE_VERIFIED requires all applicable scoped BE AC observations and mandatory technical proof executed in this new checkout; a verified support subset may unblock a dependent backend command, but does not mark the parent feature DONE. No backend PASS from static docs, old journals, screenshots, mock runtime, HTTP-only checks of browser-enforced behavior, or a design reference. Missing actual browser-dependent technical evidence stays NOT_RUN; use local Playwright after the flow runs or record actual manual observations. Full feature DONE only after all applicable runtime + manual UI acceptance, or all technical-only AC where no UI applies.

At flow handoff or a blocker, update changed axes only and write one concise journal; for manual UI approval also ui_delivery_status=UI_ACCEPTED + ui_evidence. Foundation technical increment SETUP_VERIFIED requires valid P01a journal. Run docs-index.py to update the single roadmap checkbox/generated projections (never manually mark PASS). Update impacted docs only: actual paths and manifest status, relevant table/operation/screen mapping, code/commit, command and tool versions, AC→test results, synthetic fixture/digest, evidence, limitation/next, ADR/journal where material. Write new project-specific journals only after execution. Never include OTP, password, token, raw private files or private key. Do not relax requirement to conceal failure. No implementation status is promoted until observed. Preserve any genuinely new valid evidence when continuing the *same* new checkout; no imported results from a prior project.

## Completion evidence

Edit only the exact record in [the existing manifest](../generated/feature-context-manifest.json). Foundation lives under technical_increments.FOUNDATION_SETUP. Each journal pointer is a repository-relative `docs/journals/<file>.md`. One journal can hold multiple subjects. Use one level-2 heading per pair, e.g. `## FOUNDATION_SETUP BE`, `## F01-01 BE` or `## F01-01 UI`. Do not copy a passing example. Only record observed outcomes.

- Each section has separate lines beginning with `Revision:`, `Fixture:`, `Observed:` and `Result:`. Name the actual source symbol and revision or file digest, expected versus observed result, remaining limitations and next action. The result line is PASS only for the stated scope. Keep unresolved subclaims visible.
- BE includes `Command:` with tooling/version, invocation and exit, `Gate:` with applicable names and per-claim results, and all stable AC IDs with test references or explicit deferral. Foundation requires P01a. Describe support separately. Use `backend_evidence`. Explicitly distinguish synthetic DB/SMTP proof from HTTP test doubles and browser observations.
- Với `UI_RUNNABLE`, trỏ `ui_evidence` tới `## Fxx-yy UI`. Ghi `URL:` local không chứa bí mật cùng Revision, Fixture, Observed và `Result: NOT_RUN` cho kiểm thử còn chờ hoặc `Result: FAIL` nếu có lỗi. Chạy thử thành công chưa đủ nghiệm thu. Khi đủ kiểm tra tích hợp thì chuyển `UI_INTEGRATED`, chờ Nên xác nhận. Chỉ cập nhật nguồn và projections một lần khi bàn giao.
- UI_ACCEPTED includes `Design:` for approved export version, `Manual acceptance:` for Nên’s actual confirmation, tested UIAC IDs for each active screen region, steps, URL and affected browser proof. Use `ui_evidence`. Only accept the tested region. No approval from source or a design reference.
- The selector and generator share [progress rules](../../scripts/progress.py). Invalid metadata or missing proof stops regeneration. Static validation of a section cannot establish the truth, freshness or completeness of the run. Inspect actual artifacts and scope before promotion. Invalidate affected claims when their evidence becomes stale.

| Metadata | Meaning |
|---|---|
| SETUP_NOT_RUN, SPEC_CANDIDATE_P01_NOT_RUN, SPEC_LOGICAL_NOT_RUN | Not started. Only ACTIVE has a candidate for PoC. |
| BE_READY | Scope, prerequisites and entry gates checked. No completion implied. |
| BE_IN_PROGRESS, BLOCKED | State the precise missing condition and safe independent work in backend_scope_note or the journal for BLOCKED. Do not advance automatically. |
| BE_IMPLEMENTED_UNVERIFIED | Source exists, verification incomplete. Keep the tick empty. |
| SETUP_VERIFIED, BE_VERIFIED | Actual startup/P01a or scoped BE criteria and mandatory proofs passed respectively. |
| BE_VERIFIED_S02A_SUBSET | F03-01 only, S02a outcome. Later ACL and membership checks stay open. |
| UNKNOWN_NOT_STARTED, UI_PENDING, UI_RUNNABLE, UI_INTEGRATED, UI_PENDING_APPROVAL, UI_ACCEPTED | Chưa làm → nối UI → đã chạy, cần test → đã kiểm tích hợp → chờ duyệt → nghiệm thu. Chỉ UI_ACCEPTED được tick. BLOCKED giữ nguyên lý do trong journal. |
| BACKEND_NOT_APPLICABLE, UI_NOT_APPLICABLE | Explicit reason in backend_scope_note or ui_scope_note. Do not invent routes or tick inapplicable work. |

Use [the roadmap](../development-roadmap.md) to resume. B0/B1 comes first. F01-01 BE needs P01a and scoped P01b. Within S01, visual approval does not gate backend work. Before promoting S01 or activating S02, review remaining P01c and real browser-specific proof under [B4](../../plans/2026-12-24-s01-registration/phase-03-verify-and-promote.md). No status in this document is a second control board.
