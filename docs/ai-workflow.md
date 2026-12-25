# Dùng AI để giao một luồng chạy được

**Chốt luồng trước, làm DB và API vừa đủ, giao Stitch một lần theo vùng, rồi tích hợp và kiểm lại ngay.** Với TrustSign, đây là cách làm đề xuất cho một người. Không có bằng chứng rằng một thứ tự hay model luôn nhanh nhất. Đo thời gian từ lúc chọn việc tới khi người dùng thực hiện được hành động đầu tiên và tới khi có kết quả kiểm chứng.

## Những gì nghiên cứu thay đổi trong repo

| Quan sát | Áp dụng |
|---|---|
| DORA khuyến nghị [lô nhỏ](https://dora.dev/capabilities/working-in-small-batches/) và [phản hồi sớm](https://dora.dev/capabilities/continuous-integration/). | Một lần làm một kết quả người dùng nhìn thấy. Khi trang chạy được, kiểm luôn luồng này. Không chờ tới cuối 148 feature mới kiểm tích hợp. |
| [OpenAI](https://openai.com/index/harness-engineering/) dùng AGENTS như bản đồ. [Anthropic](https://www.anthropic.com/research/effective-context-engineering-for-ai-agents) nạp ngữ cảnh khi cần. | Một spec cho mỗi feature, selector trỏ tới các dòng liên quan. Quy tắc lặp có thể kiểm tự động thì đưa vào script. Không đưa cả JSON hay lịch sử vào prompt. |
| Hai nghiên cứu về AGENTS cho kết quả khác nhau. Một nghiên cứu đo [thời gian và token](https://arxiv.org/abs/2601.20404), nghiên cứu khác xem [tỷ lệ thành công và chi phí](https://arxiv.org/abs/2602.11988). [METR](https://metr.org/blog/2026-02-24-uplift-update/) cũng nêu vấn đề chọn mẫu khi ước lượng tốc độ. | Không quy đổi dung lượng xóa thành tiền hoặc token tiết kiệm. Sau vài luồng tương đương, so thời gian, token nếu có, số lượt sửa UI và lỗi phải mở lại. |
| [Microsoft](https://learn.microsoft.com/en-us/azure/architecture/best-practices/api-design) tách API khỏi cấu trúc lưu trữ. PostgreSQL có [ràng buộc](https://www.postgresql.org/docs/18/ddl-constraints.html) và [transaction](https://www.postgresql.org/docs/18/tutorial-transactions.html) để bảo toàn dữ liệu. | Đối chiếu actor, lệnh, lỗi, tính nguyên tử và dữ liệu trả về từ đầu. Giao Stitch tên trường người dùng thấy và các trạng thái. Không giao cột DB, token hay khóa. |
| [Stitch](https://blog.google/innovation-and-ai/models-and-research/google-labs/stitch-ai-ui-design/) hỗ trợ prototype. [DESIGN.md](https://blog.google/innovation-and-ai/models-and-research/google-labs/stitch-design-md/) giúp tái sử dụng quy tắc. [Hướng dẫn React của Google Labs](https://github.com/google-labs-code/stitch-skills/blob/main/plugins/stitch-build/skills/react-components/SKILL.md) tách component khi chuyển từ thiết kế sang code. | Dùng chung shell và token, chỉ tạo màn hình mới hoặc trạng thái còn thiếu. Đối chiếu export với DTO thật, nối hook, form và API theo repo. |
| [Anthropic](https://www.anthropic.com/research/harness-design-long-running-apps) dùng tiêu chí cụ thể để đánh giá UI và ứng dụng. [Playwright](https://playwright.dev/docs/best-practices) khuyến nghị kiểm hành vi nhìn thấy, tách trạng thái giữa các test. | Đưa ca thành công và ca từ chối vào brief. Sau tích hợp, kiểm trên browser với dữ liệu giả, rồi test quyền và transaction ở tầng thích hợp. |

## Dùng trong một phiên làm việc

1. **Nên** chọn kết quả cụ thể, ví dụ khách xác minh xong email. Nếu quy tắc đã chốt, chỉ cần nhắn “làm tiếp theo MVP”. [Selector](../scripts/feature-context.py) tìm ID. Giữ một agent và một worktree cho việc này.
2. **Agent** đọc actor, lệnh, kết quả, giới hạn và mã nguồn liên quan. Phác luồng màn hình bằng vài dòng ngay lúc chốt API để phát hiện thiếu dữ liệu từ sớm. Với chức năng mới, kiểm quyền, trạng thái, constraint, lock, audit và rollback. Dùng migration có phiên bản cho thay đổi đã duyệt. Không thiết kế toàn bộ DB của các chức năng sau.
3. **Agent** viết phần BE còn thiếu, chạy với fixture, đối chiếu response và lỗi. Scope đã có bằng chứng thì chỉ kiểm phần thay đổi. Nếu chưa có API thật hay chỉ có PoC, ghi giới hạn. Khi đủ điều kiện, xuất [brief cho Stitch](system/stitch-workflow.md#regional-handoff) và map thao tác ↔ API riêng cho người code.
4. **Nên** duyệt bố cục và các trạng thái liên quan trong một lượt. **Agent** tái sử dụng component, nối đường đi chính và lỗi đã chốt. Bỏ qua vòng thiết kế mới khi component hiện tại đã đáp ứng và có thiết kế phù hợp. Không tự gửi source hay tài liệu thật ra dịch vụ ngoài.
5. **Agent** chạy thử, kiểm có mục tiêu, báo URL, kết quả và phần chưa làm. **Nên** xác nhận giao diện. Sau khi đáp ứng AC và gate tương ứng thì chuyển tiếp. Chỉ sửa lại màn đã chốt khi có lỗi, thay đổi contract/quyền, vấn đề mobile hoặc accessibility, hay yêu cầu mới.

Muốn bớt chờ, có thể chốt mẫu giao diện trong lúc hoàn thiện code phía server khi hợp đồng đã rõ. Không coi UI nháp là bằng chứng API đã chạy. Mỗi lần giao chỉ ghi journal và cập nhật trạng thái một lần. [Cách chạy](run.md) · [Mục tiêu demo](mvp.md).
