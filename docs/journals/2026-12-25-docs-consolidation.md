# 2026-12-25 · Gộp tài liệu và kiểm quy trình AI

Checkout chưa có HEAD. Snapshot cục bộ trước khi gộp ở `.local-docs-backup/before-cleanup.zip` (SHA-256 rút gọn d7dc9f49e5e837e4, Git bỏ qua). Không có .env, node_modules hoặc source ứng dụng trong ZIP. Không ghi đè công việc mới khi cần tra bản cũ.

## Phạm vi

- Một technical-spec cho mỗi feature. Đã gộp kịch bản, liên kết vùng UI và ca kiểm thử, xóa 444 tệp thành phần và 13 bảng/JSON trùng. Giữ các nguồn nghiên cứu, journal, thiết kế tham chiếu, trust và contract. Xóa prompt lặp theo màn. Chỉ soạn brief cho luồng cần thiết kế.
- 782 tệp trước, 328 sau tính cả journal này. Dung lượng từ 5,59 MB xuống khoảng 3,60 MB. Không có số đo chi phí model.
- Python 3.12.10. SHA-256 rút gọn của scripts tại lần kiểm gồm docs-index.py dbbfd3f5f0acd2dc, progress.py bed5ab0c970614ab, feature-context.py 8c07d29a8cc46a68 và verify-docs.py 9863974737d231ac.

## Quan sát

- Đối chiếu ZIP trước và sau bằng Python. Giữ 148 feature, 47 flow, 60 màn kể cả S00, 205 AC, 224 UIAC, 244 ca TC. Rank, dependency, gate, vùng active, bảng AC, ID ca thử và trạng thái bằng chứng khớp. Nội dung các journal cũ, OpenAPI, registry DB/API, token, SEC, IAM, PKI, AI không đổi.
- `python scripts/docs-index.py` và `python scripts/docs-index.py --check` tái tạo và đối chiếu 153 đầu ra. `python scripts/verify-docs.py --js-yaml --baseline .local-docs-backup` dùng snapshot danh mục để kiểm bản chuyển đổi. Kiểm thông thường bỏ cờ baseline. Kiểm selector theo từng giai đoạn, phạm vi API và nội dung brief thay cho so sánh các bảng trùng.
- `python scripts/feature-context.py --mvp` → F01-01 BUILD_UI. `--next --brief` → F01-02 SCOPED_POC. `F01-01 --stage ui --brief` trả 1.641 byte so với 7.622 byte cho bản đầy đủ trên PowerShell. `F01-01 --stitch` chỉ S01/S02, không xuất S03. `F01-02 --stitch` bị từ chối đúng vì chưa có proof BE.
- Dùng Node v24.11.0 parse mẫu trong bộ nhớ, kiểm hai nhánh serverConfig với khóa trống và khóa ngẫu nhiên riêng. npm 11.6.1, Docker Compose v5.8.1 đọc được hai tên dịch vụ, cảnh báo không đọc được config Docker người dùng. Chưa kiểm daemon. [Cách chạy](../run.md).
- Chênh lệch đã xử lý ở brief đăng ký gồm giới hạn email 254 theo validator thay cho metadata 320 lỗi thời. Không suy ra đã mount login hoặc xử lý mọi lỗi chỉ từ registry. [Bàn giao](../system/stitch-workflow.md) ghi riêng giới hạn 409. Audit M18 còn mở trước đóng Slice S01.

Kết quả kiểm tĩnh đạt. Không cài dependency, chạy dịch vụ, migration, test ứng dụng, Playwright hay tạo export qua Stitch. Không thay đổi PASS/FAIL cho sản phẩm.
