# F06-03 — Cấu hình yêu cầu ký và lưu nháp

<!-- BEGIN FEATURE CONTEXT -->
Rank 54 · M06 Envelope Management · P1 · Slice S09 · [LOGICAL](../../system/implementation-status.md#design-readiness)

- Phụ thuộc F06-01 · [gate](../../system/vertical-slices.md) P09 · [support](../../system/dependency-graph.md) —
- [BR](../../system/business-rules.md) BR-06, BR05-03, BR06-01, BR06-04, BR07-03 · [Security](../../system/security-invariants.md) SEC-02, SEC-04, SEC-08, SEC-10, SEC-11 · [quyền](../../system/permissions.md) · [WF-06](../../flows/WF-06_tao-envelope-nhieu-tai-lieu-m06.md), [WF-07](../../flows/WF-07_recipient-field-m06-m07.md)
- [Mô hình logic](../../system/domain-model.md#logical-erd) · BE dự kiến apps/api/src/modules/envelope/. Chưa mở DDL, HTTP mới hoặc code cho toàn feature.
<!-- END FEATURE CONTEXT -->

## Quyết định nghiệp vụ

- Chủ thể và quyền: Người gửi có ENV_EDIT trên nháp, không có quyền hạ chính sách xác thực hệ thống.
- Lệnh và dữ liệu: M06 · `saveDraftSettings` nhận tiêu đề, lời nhắn, hạn có múi giờ và revision. Trả hạn UTC và cấu hình hiệu lực.
- Chuyển trạng thái: Ghi cấu hình và tăng revision một lần, chưa phát email. SEND dùng bản đã lưu và kiểm lại hạn với giờ server.
- Từ chối: Hạn đã qua, revision cũ hoặc override MFA yếu hơn không ghi một phần.
- Cần chốt: Hạn mặc định, biên tối đa và cách xử lý giờ địa phương không tồn tại.

## Kịch bản nghiệp vụ

**Phạm vi** · Advanced settings/email P1, hard draft persistence belongs F06-01/F07-04; expiry/send defaults F06-04/F09-03.

- Mô tả/giá trị: Cài subject/message, deadline, access/auth policy bắt buộc, lưu để tiếp tục.
- Actor/quyền: MEMBER/SENDER ENV_EDIT. Pre: DRAFT.
- Main: điền title, subject/message, expireAt (timezone hiển thị), phương thức notify email, đọc policy xác thực/ký do hệ thống áp dụng → lưu revision draft. Alt: default subject, expiry cấu hình; mở lại draft. Exception: expiry quá khứ, ký auth policy bị downgrade, lỗi save; giá trị chưa lưu đánh dấu unsaved, không gửi khi chưa save.
- Post: metadata draft và revision cập nhật; không phát email. Rules BR06-01, BR06-04, BR07-03; security: sanitize user messages, không cho tắt MFA bắt buộc hoặc chèn link tùy ý mạo danh; timezone UTC lưu và timezone người dùng hiển thị.
- Dep F06-01/02, M01/M10/M18. [Vùng UI](#giao-diện).

## Stable acceptance criteria
| AC ID | Kết quả cần quan sát | Phạm vi |
|---|---|---|
| AC-F06-03-01 | mở lại draft đúng metadata; invalid expiry blocked; retry save xác định revision; reload không mất bản save; confirm mà chưa send không email. | P1 proposed |

## Backend logical implementation (activation-gated)

- **Lệnh nghiệp vụ:** đọc/lưu settings trên envelope DRAFT, input expected draft revision, subject/message/title, hạn UTC và kênh email hiện hỗ trợ; kiểm ENV_EDIT và membership sống. Hạn phải sau giờ server và trong policy; sanitizer giới hạn ký tự/độ dài, không tự chèn đường dẫn giả danh; auth policy bắt buộc chỉ read-only, mọi override yếu hơn bị từ chối.
- **Transaction/dữ liệu:** reuse draft settings và revision F06-01/F07-04, CAS một lần; conflict trả revision hiện hành theo ACL, không ghi đè. Cùng request retry chỉ trả kết quả đã commit; chưa SAVE thành công thì không dùng settings khi preflight F06-04. Defaults là giá trị xác định tại lưu (không tự đổi theo giờ sau freeze). Không phát email/outbox ở đây, không có bảng settings riêng mặc định.
- **Test synthetic / AC-F06-03-01:** lưu rồi reload qua actor A thấy metadata; B khác tenant bị deny; expiry quá khứ/invalid timezone/downgrade policy không mutation; hai save cùng expected revision chỉ một thắng; retry không tạo revision/mail mới, send gate không dùng unsaved UI.

## Giao diện

<!-- BEGIN SCREEN CONTEXT -->
| Màn hình | Route | Operation thuộc vùng | Thiết kế |
| --- | --- | --- | --- |
| [Screen S15 · New/draft step Files](../../screens/S15_new-draft-step-files/spec.md) | /w/:workspaceId/envelopes/:envelopeId/edit/files | Chưa mở | NOT_DESIGNED |
| [Screen S16 · Draft step recipients](../../screens/S16_draft-step-recipients/spec.md) | /w/:workspaceId/envelopes/:envelopeId/edit/recipients | Chưa mở | NOT_DESIGNED |
| [Screen S18 · Review & send](../../screens/S18_review-send/spec.md) | /w/:workspaceId/envelopes/:envelopeId/review | Chưa mở | NOT_DESIGNED |
<!-- END SCREEN CONTEXT -->

## Ca kiểm thử

### Kiểm chứng theo tình huống

TC-F06-03-01 → AC-F06-03-01 · NOT_RUN. Lưu nháp với hạn 10:00 +07:00, mở lại đối chiếu 03:00 UTC. Gửi override tắt MFA kèm tiêu đề mới. Kiểm API từ chối, DB giữ nguyên revision, không có intent.
