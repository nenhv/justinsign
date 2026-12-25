# 2026-12-25 · Quy trình MVP và bộ chọn việc

Phạm vi kiểm tra gồm [quy trình](../mvp.md), bộ chọn và [roadmap](../development-roadmap.md). Checkout chưa có HEAD. Python 3.12.10 và Node v24.11.0.

| File | Revision theo SHA-256 rút gọn | Nội dung kiểm |
|---|---|---|
| scripts/progress.py | A2F5CA49B56EF421 | next_mvp, validate_progress |
| scripts/feature-context.py | 3278FC7235BF81F3 | select |
| scripts/docs-index.py | 0E5B53A7BB24C6AF | board_summary |
| scripts/verify-docs.py | 296C43FE02A501D8 | check_mvp_selection |

- `python scripts/feature-context.py --mvp` chọn đúng F01-01 BUILD_UI, chỉ hai route đăng ký và xác minh. `python scripts/feature-context.py --next --brief` giữ F01-02 SCOPED_POC, nhóm T05–06, kiểm gate trước T07.
- `python scripts/docs-index.py` rồi `python scripts/docs-index.py --check` khớp 314 projections. `python scripts/verify-docs.py --js-yaml` kiểm trạng thái giả lập trong bộ nhớ gồm chạy thử, chờ test, chờ duyệt, blocker, giới hạn PoC, thiết kế và setup. Đã sửa fixture setup dùng đúng bằng chứng Foundation. Các lệnh kết thúc với mã 0.
- Kết quả kiểm tài liệu và bộ chọn đạt. Ứng dụng, Playwright, PostgreSQL và SMTP trong lần này đều NOT_RUN. Không đổi kết quả AC, không đánh dấu UI đã chạy. Còn kiểm audit M18 trước khi đóng S01.
