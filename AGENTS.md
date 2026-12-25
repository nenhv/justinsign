# TrustSign · hướng dẫn cho agent

Đồ án KMA. Một người, một luồng mỗi lượt. Tôn trọng phạm vi Nên giao. [Roadmap](docs/development-roadmap.md#current-state) là bảng tiến độ duy nhất. [Index](docs/index.md) phân xử thẩm quyền.

## Nạp context từng bước

1. Đọc CURRENT STATE tới NEXT UI WORK. Từ root chạy `python scripts/feature-context.py --mvp`. Chỉ làm BE dùng `--next --brief`. Khi thiếu Python, theo ID đầu tiên trên roadmap.
2. Đọc `action`, `work_mode`, journal liên quan. Nếu cần thêm, chạy lệnh `context`. Chọn ID cụ thể bằng `python scripts/feature-context.py F01-01 --stage ui --brief`. Mở đúng `spec_lines` trong một technical-spec. Bỏ `--brief` để tra các đoạn BR/SEC, quyền, flow, DB/API, gate, protocol theo ID. Không nạp toàn registry.
3. Giữ rank, dependency, support và gate. DESIGN_ONLY chỉ thiết kế. SCOPED_POC giữ design_scope, proof_start và stop_before. REVIEW_EVIDENCE không làm lại BE đã đạt, vẫn cho phép BUILD_UI. WAIT/BLOCKED giữ rank. Chỉ ACTIVE có candidate vật lý. Đóng Slice S01 trước Slice S02. [Mức thiết kế](docs/system/implementation-status.md#design-readiness).

## Trước khi code

- Kiểm `git status --short`, `git diff --cached --name-status`, `git rev-parse HEAD`, package/lock, config an toàn, migration, route, source/test và dịch vụ liên quan. Không ghi đè việc người khác, stage, commit, push, stash, reset hoặc phá dữ liệu. Không mang PASS từ checkout cũ.
- Nên tự cài dependency, setup và start theo [hướng dẫn local](docs/run.md). Khi thiếu môi trường, đưa manifest/config mẫu, lệnh PowerShell và tín hiệu sẵn sàng. Không tự cài, upgrade, in secret, gửi mail thật, deploy, reset Docker/WSL, xóa DB/volume. Được kiểm health chỉ đọc và test synthetic khi sẵn sàng.
- Thiếu quyết định quan trọng thì ghi DESIGN_GAP. Hỏi Nên trước thay đổi nghiệp vụ, trust, kiến trúc, schema/API đã duyệt hoặc dữ liệu thật.

## Khi thực hiện

- Theo [MVP](docs/mvp.md#quy-trình). Chốt actor, quyền, trạng thái, lỗi và DTO theo thao tác. [Kiến trúc](ARCHITECTURE.md#cấu-trúc-source-chuẩn) chốt owner. [Engineering](docs/system/engineering.md) là nguồn coding conventions. Không scaffold trước.
- Express 5, đủ routes/controller/schema/service/repository với HTTP nghiệp vụ có DB. Service giữ transaction, SQL ở repository. Một PostgreSQL, một runner. Gọi owner command cùng client, đúng thứ tự khóa, kiểm lại quyền và hạn sau chờ. Không I/O ngoài trong transaction. Intent, attempt fence riêng, audit atomic. UNKNOWN không tự gửi lại.
- Khi BE vùng đã có proof, ghi ngay UI handoff trong mục Giao diện của technical-spec (màn cần code, data binding, control, validation, trạng thái và CTA), xuất [brief Stitch](docs/system/stitch-workflow.md) từ route thật. Tái sử dụng [DESIGN](DESIGN.md) và component, nối API thật. Cho phép bản chạy thử trước duyệt hình ảnh. Không dựng UI nếu chỉ được giao BE. Không gửi source hay dữ liệu ra ngoài.

## Trust bắt buộc

- [SEC](docs/system/security-invariants.md) và protocol từng feature. Server xác định principal, tenant, ACL, resource, state và exact version mỗi lần. Deny by default, validate strict, cookie + Origin/CSRF. Không bearer trong localStorage, không log credential, OTP, PII, tài liệu hoặc prompt.
- [IAM](docs/system/iam-account-delivery.md) đăng ký chỉ email/tên. OTP + browser proof + mật khẩu/tên mới cùng request. Consume, credential, ACTIVE, PERSONAL/OWNER và audit atomic. Không tự login/cấp cert. Preauth chưa là session. Không bypass MFA. Invite không cấp membership.
- [PKI](docs/system/pki-and-signing.md) internal CA demo, không blockchain, không tuyên bố public/legal/HSM. Key không export. Tách identity, consent, authorization một lần, job và evidence. Giữ version/snapshot, kiểm bytes/head/fence, verifier độc lập trước CAS publish. Không retry mù khi kết quả bất định.
- [AI](docs/system/ai-rag.md) chỉ đọc đúng ACL/version, trích nguồn, không có quyền workflow/ký. Synthetic local. Dữ liệu thật cần opt-in và release gate. Hosted chỉ fixture/câu hỏi synthetic đã duyệt, không tự fallback.

## Skills

Đọc `.agents/skills/<tên>/SKILL.md` khi chạm đúng việc. Ownership dùng architecture-patterns, ERD dùng postgresql-table-design, khóa/index dùng supabase-postgres-best-practices, Express dùng nodejs-backend-patterns, DTO/OpenAPI dùng api-design-principles. Chỉ mở reference cần thiết. Ưu tiên quyết định TrustSign.

## Sau khi code

- MVP có UI thì rà luồng nghiệp vụ, đối chiếu request/response với route đang chạy và kiểm kết nối UI → API → dịch vụ liên quan. Giao ngay URL, cách thử ngắn và kết quả mong đợi để Nên test tay. Không tự viết/chạy test tự động, assertion, Playwright hoặc regression trong lượt bàn giao MVP. Chỉ chạy khi Nên yêu cầu riêng. Giữ các [gate](docs/system/engineering.md#kiểm-thử) chưa kiểm ở NOT_RUN. Không lưu ảnh/trace chứa bí mật.
- Khi giao hoặc bị chặn, ghi [journal và metadata](docs/system/implementation-status.md#completion-evidence) một lần. Chạy `python scripts/docs-index.py`, `python scripts/docs-index.py --check`, `python scripts/verify-docs.py --js-yaml` hoặc dùng PyYAML đã có. Không tick tay.
- Báo URL, cách thử, kết quả, phần còn thiếu. UI_RUNNABLE chưa phải PASS. Chỉ đóng khi đủ AC, gate, bằng chứng thực và nghiệm thu tay của Nên nếu có UI. Dừng sau một luồng.
