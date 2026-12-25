# D01.07 — Non-functional Requirements

Tất cả các chỉ tiêu là **đề xuất để kiểm thử D08**, không phải số đã đo. Baseline dự kiến: 1 môi trường demo, cấu hình ghi trong báo cáo, PDF tiếng Việt tổng hợp 1–10 trang / dưới 10 MB, 10 người dùng thử đồng thời; thay đổi giới hạn chỉ sau đo.

| ID | Thuộc tính | Yêu cầu & tiêu chí nghiệm thu đề xuất |
|---|---|---|
| NFR-01 | Availability & recovery | Nếu signing/AI worker không hoạt động, UI báo pending/degraded, không báo hoàn tất giả. Restart từ job đã lưu; replay một request không tạo chữ ký, notification hoặc bản trùng. |
| NFR-02 | Performance | Với baseline tại chỗ, list/detail p95 ≤ 2s (không gồm upload), PDF preview trang đầu p95 ≤ 5s; ký trả trạng thái pending ngay khi vượt thời hạn UI; hoàn tất p95 mục tiêu ≤ 30s nếu dependency bình thường. Báo cấu hình & sample n. |
| NFR-03 | AI latency | Q&A/tóm tắt async; chỉ progress/status streaming hoặc polling, buffer toàn bộ nội dung và kiểm cite/ACL/policy trước release (không token streaming S08); mục tiêu p95 ≤ 30s với PDF text đã index; timeout có retry/cancel; không hiển thị kết quả cũ như mới. |
| NFR-04 | Integrity & consistency | Version immutable; transaction/queue semantics đảm bảo completed chỉ khi mọi signature/revision được kiểm tra và lưu. Test cancel/timeout/concurrency. |
| NFR-05 | Authorization | Cross-tenant/IDOR, revoked access, inactive account, wrong recipient, stale version đều bị chặn ở backend; 0 bypass trong bộ kiểm thử xác định. |
| NFR-06 | Key protection | Application DB/export/log không chứa private key; Signing Gateway kiểm soát quyền, giới hạn key use; AI service không thể gọi ký/đọc khóa. |
| NFR-07 | Privacy | Dữ liệu hợp đồng và nội dung AI tối thiểu; không chứa access token/OTP/key/ toàn bộ PDF trong log; retention/delete/index invalidation được định nghĩa D02. |
| NFR-08 | Accessibility | Các flow đăng nhập, gửi, đọc, ký, verify có keyboard navigation, focus rõ, nhãn, lỗi văn bản và không dùng màu đơn độc; mục tiêu WCAG 2.2 AA cho UI core. PDF drag-drop có thao tác thay thế keyboard/nhập tọa độ hoặc thông báo giới hạn. |
| NFR-09 | Usability | Demo người dùng đi qua onboarding, gửi/ ký / kiểm tra; hành động nguy hiểm có xác nhận; trạng thái thông báo rõ. Mục tiêu 4/5 người thử hoàn tất 3 nhiệm vụ không trợ giúp (thực tế còn đo). |
| NFR-10 | Observability | Correlation ID cho envelope/job/authorization/verification; trạng thái truy vết theo sự kiện; redaction. |
| NFR-11 | Portability | Có thể triển khai môi trường demo lặp lại; không đòi hạ tầng CA hoặc blockchain công cộng; cấu hình dependency tách khỏi code. |
| NFR-12 | Maintainability | D01 traceability không dangling IDs; tài liệu/kiểm thử giữ cùng ID; thay phạm vi có quyết định và version. |
| NFR-13 | Backup & deletion | Xác định retention, backup/restore và xóa khi không có hold; demo restore bản đã ký và metadata không đổi digest; xóa/revoke ACL làm index inaccessible. |
| NFR-14 | Localization | UI tiếng Việt, email/filename/Unicode/OCR tiếng Việt; ngày giờ lưu UTC, hiển thị có timezone; không cắt chữ tên. |
| NFR-15 | Interoperability | PDF sử dụng CMS/PAdES theo profile chốt D02; có test với verifier độc lập và trust store công bố. Không khẳng định LTV/QES/qualified nếu chưa chứng minh. |
| NFR-16 | AI quality | Với test synthetic có answerable/unanswerable và hai phiên bản: mọi source hợp lệ đúng page/version/ACL; trong 40 query records: ≥26/28 answerable đúng, retrieval hit@5 ≥24/28, 8/8 câu thiếu căn cứ abstain, 4/4 conflict nêu mâu thuẫn/cite nguồn; 0 leak trong bộ ACL/injection test. Ghi mẫu và phương pháp, không gọi kết quả tổng quát hóa. |

Nguồn tiêu chuẩn mục tiêu accessibility: https://www.w3.org/TR/WCAG22/ (mục tiêu nội bộ, không tự tuyên bố đã đạt). Các giới hạn hiệu năng, tỷ lệ AI và môi trường phải được duyệt tại DEC-07/08 trước benchmark.

## D01/D02 v1.0 phạm vi
P0 AI 1–10 trang native text ≤10 MiB, max 3 admitted AI jobs per workspace (queued + active); initially one globally active model inference on the local 8GB development profile, bounded parser separately, separate 10 simultaneous app users; advanced OCR, multi-doc/bulk và enterprise connectors sau P0 có limit/benchmark riêng ở D03/D08. Không coi target là đo được. Các mục tiêu áp dụng theo phase, không tự extrapolate P0.
