# TrustSign MVP · Từ PDF đến bản ký kiểm chứng được

**Đích demo local** — Người gửi tải một biên bản nghiệm thu PDF giả lập, chỉ định hai người ký lần lượt, đặt ô ký, gửi và thấy đang chờ ai. Mỗi người mở đúng phiên bản khi đến lượt, kiểm tra và ký. Người gửi tải bản hoàn tất và kiểm chứng độc lập. Dùng tài khoản synthetic, Mailpit và CA nội bộ. Chưa có chữ ký thật thì demo dừng ở bước cuối có thể quan sát và ghi rõ phần chưa chạy.

[Roadmap](development-roadmap.md#current-state) giữ tiến độ và rank. Tài liệu này chọn trải nghiệm cần làm trước trong phạm vi đã duyệt. Các ID sau S01 vẫn cần chốt thiết kế và mở đúng slice. Số màn hình và số slice là hai hệ riêng.

## Quy trình

[Chạy local](run.md) · [Nghiên cứu và cách làm với AI](ai-workflow.md) · [Chuyển từ API sang UI](system/stitch-workflow.md)

1. Chạy `python scripts/feature-context.py --mvp` từ root. Đọc `action`, rồi dùng lệnh `context` nếu cần. Chỉ mở đúng actor, kết quả mong đợi, quyền, vùng màn hình, API và code liên quan. Tận dụng journal còn hiệu lực. Khi được yêu cầu riêng BE, dùng `--next --brief`.
2. Chốt actor, kết quả, trạng thái lỗi và trường UI cùng hợp đồng API. Làm DB và BE đủ cho luồng, xác nhận route thực. Nếu đã có proof đúng phạm vi, tái sử dụng. Khi BE đã xác minh, ghi [UI handoff](system/stitch-workflow.md#regional-handoff) ngay trong mục Giao diện, gồm màn cần code, data binding, control, validation và trạng thái. Khi cần thiết kế mới, dùng [brief Stitch](system/stitch-workflow.md#regional-handoff) để chốt bố cục một lần rồi ghép React với API thật. Chưa có export vẫn có thể chạy thử bằng [DESIGN](../DESIGN.md). Không tự thêm schema, bỏ guard hoặc dựng nút giả. Thiếu quyết định nghiệp vụ quan trọng thì ghi DESIGN_GAP.
3. Rà luồng thao tác và dữ liệu từ UI đến API. Kiểm route qua đúng origin người dùng mở, kết nối DB và dịch vụ liên quan. Phân biệt server đang nghe cổng với tính năng đã bật. Nếu thiếu runtime, giao lệnh PowerShell và tín hiệu sẵn sàng. Nên tự setup và khởi động.
4. Khi UI và kết nối sẵn sàng, dừng để Nên test tay. Giao URL, dữ liệu synthetic, các thao tác chính và kết quả mong đợi. Không tự thêm hoặc chạy assertion, test tự động, Playwright hay regression trong lượt code MVP. Chỉ thực hiện khi Nên yêu cầu. Giữ [bằng chứng bắt buộc](system/engineering.md#kiểm-thử) còn thiếu ở NOT_RUN, không mở gate dựa trên kiểm tra kết nối.
5. Chốt một lần ở cuối luồng hoặc khi thực sự bị chặn. Ghi ngắn kết quả, phần chưa test, bước sau vào journal và cập nhật metadata thay đổi. Nếu dừng ở bản chạy thử, `TEST_FLOW` là chờ kết quả test tay tại URL đã ghi. Chỉ ghi UI_RUNNABLE khi đã quan sát đường đi thật. Chỉ nghiệm thu sau khi đủ AC, gate, kiểm tra browser áp dụng và xác nhận của Nên. Quy tắc [trạng thái](system/implementation-status.md#completion-evidence) vẫn áp dụng.

## Làm gì trước

Có thể trình diễn từng mốc riêng theo [rank](development-roadmap.md#ordered-worklist-rank-00-then-1148). Rank 1 có tài khoản, 10 mở lại PDF, 17 xem trước nháp, 19 gửi và xem trạng thái, 24 người nhận điền trường, 36 tải bản ký cuối. Đến 39 có thêm audit, gói chứng cứ và email sự kiện. Chỉ đưa mốc vào demo khi đã quan sát được kết quả thật.

| Mốc demo | Thao tác có giá trị | Phạm vi đã có trong roadmap |
|---|---|---|
| J02 · Tạo tài khoản | Từ [đăng ký](screens/S01_dang-ky/spec.md) nhập email và tên, nhận OTP ở Mailpit, [xác minh](screens/S02_xac-minh-email/spec.md) cùng mật khẩu và tên mới trên đúng trình duyệt. Kết thúc bằng xác nhận thành công, không tự đăng nhập. | F01-01 · `/register` → `/register/verify`. Kiểm [server](../apps/api/src/server.ts) và [route](../apps/api/src/app.ts) với cấu hình đăng ký, worker Mailpit và HTTPS cùng origin qua `/api/v1`. Chưa cần landing hay dashboard. |
| J02 · Vào tài khoản | Đăng nhập, hoàn tất MFA khi cần, tải lại thấy phiên thật, đăng xuất. | F01-02, F01-04 · S03/S04/S09. Chỉ hiện hành động khi route thật đã mở. PoC đăng nhập riêng không cấp quyền mount. |
| J03–04 · Có tài liệu | Chọn workspace, tải lên một PDF, mở lại từ danh sách và xem đúng bản. | F03-01…03, F05-01, F03-04, F05-02…04 · S06/S10/S11/S12. Giữ phân quyền từng tài liệu. |
| J05 · Gửi và theo dõi | Tạo nháp, chọn hai người và thứ tự, đặt ô cho đúng người, xem trước, gửi. Tải lại thấy trạng thái, người đến lượt và hành động được phép. | F06-01/02, F07-01…04, F06-04/05, F09-01…03, F10-01/02 · S15–S19, S22/S23. Bản đã gửi phải giữ nguyên. |
| J06–07 · Ký và kiểm chứng | Hai người ký đúng lượt. Tải PDF và đối chiếu chứng cứ sau khi hoàn tất. Đổi một byte phải bị phát hiện. | M11, F10-03, M12, M13, F09-04, F10-04, M14, F18-01 theo rank và [gate P05–P07](system/vertical-slices.md). Chỉ công bố sau kiểm chứng độc lập. |

## Chọn tính năng từ DocuSign

DocuSign dùng IAM cho quản lý vòng đời thỏa thuận gồm tạo, cam kết và quản lý. M01 của TrustSign phụ trách danh tính và truy cập. Với đồ án, ưu tiên hoàn thành một giao dịch trước khi đầu tư vào khai thác cả kho hợp đồng. [DocuSign Intelligent Agreement Management](https://www.docusign.com/en-sg/intelligent-agreement-management)

| Điều đáng học | Quyết định cho TrustSign |
|---|---|
| Tải tài liệu, gửi ký, ký trên thiết bị di động và dùng lại mẫu. [DocuSign eSignature](https://www.docusign.com/en-sg/products/electronic-signature) | Ưu tiên gửi một PDF và trang người nhận đọc được trên điện thoại. Dùng lại mẫu F08-01…03 sau khi luồng gửi ổn định. |
| Đặt trường kéo thả, thứ tự ký, nhắc hạn, lịch sử và chứng nhận hoàn tất. [Tính năng eSignature](https://www.docusign.com/en-sg/products/electronic-signature/features) | Đặt ô thủ công, ký tuần tự và xem ai còn phải ký. Ưu tiên lịch sử và kết quả kiểm chứng. Chứng cứ hoàn tất giao dịch khác chứng thư của người ký. Để gợi ý ô F15-06, nhắc hạn F18-02 và routing nâng cao cho sau. |
| Kho tập trung, trích xuất và tìm kiếm bằng AI, theo dõi gia hạn, biểu mẫu và tự động hóa. [DocuSign IAM](https://www.docusign.com/en-sg/intelligent-agreement-management) | Trước mắt dùng danh sách và tìm tài liệu theo quyền. Khi có PDF thật trong luồng synthetic, ưu tiên trích xuất F15-03 và hỏi đáp có nguồn theo trang/phiên bản F16-01/02 ở J08. Gia hạn F17-03 và biểu mẫu F21-02 ở J09. |

Đây là lựa chọn sản phẩm cho demo. Giữ nguyên hợp đồng API, schema và các điều kiện [IAM](system/iam-account-delivery.md), [ký](system/pki-and-signing.md), [AI](system/ai-rag.md). Không suy ra giá trị pháp lý từ tính năng của nhà cung cấp.

## Lệnh giao việc ngắn

> Đọc AGENTS.md và CURRENT STATE. Chạy `python scripts/feature-context.py --mvp`. Làm một luồng đến khi bấm được trên web với API thật, sau đó test phần vừa làm. Báo URL, cách thử, kết quả và blocker. Không tự cài, không tự đổi trust hoặc schema.
