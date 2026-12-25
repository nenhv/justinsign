# F06-06 — Bulk send và quản lý batch

<!-- BEGIN FEATURE CONTEXT -->
Rank 88 · M06 Envelope Management · P2 · Slice S09 · [LOGICAL](../../system/implementation-status.md#design-readiness)

- Phụ thuộc F06-04, F06-05, F08-03, F09-03, F14-01, F18-01 · [gate](../../system/vertical-slices.md) P09 · [support](../../system/dependency-graph.md) —
- [BR](../../system/business-rules.md) BR-06, BR-07, BR-29, BR-30, BR-32 · [Security](../../system/security-invariants.md) SEC-02, SEC-04, SEC-08, SEC-10, SEC-11 · [quyền](../../system/permissions.md) · [WF-31](../../flows/WF-31_batch-send-manage.md)
- [Mô hình logic](../../system/domain-model.md#logical-erd) · BE dự kiến apps/api/src/modules/envelope/. Chưa mở DDL, HTTP mới hoặc code cho toàn feature.
<!-- END FEATURE CONTEXT -->

## Quyết định nghiệp vụ

- Chủ thể và quyền: Người gửi có bulk.send và quyền trên version mẫu, xác nhận đúng tập dòng với step-up.
- Lệnh và dữ liệu: M06 · `submitBatch` nhận digest preview và row ID đã chọn. Trả batch cùng kết quả riêng từng dòng.
- Chuyển trạng thái: Ghi công việc theo batch và dòng. Mỗi dòng tạo một nháp riêng qua M08, gọi SEND đúng một lần theo khóa retry của dòng.
- Từ chối: Không chạy dòng sai, không retry mù dòng commit bất định, không dùng trạng thái batch làm bằng chứng ký.
- Cần chốt: Giới hạn dòng, quota và hành vi khi vượt ngân sách giữa batch.

## Kịch bản nghiệp vụ

- Phase: P2. Actor: SENDER có bulk.send, ORG_ADMIN quản quota.
- Main: chọn template version, import recipients/values CSV, preview/dry-run, validate per row, confirm recipients count, tạo batch/idempotency ID rồi enqueue từng envelope độc lập, progress success/error; retry riêng failed row; bulk remind/void/correct theo quyền và state từng item. Alt single send; exc partial job, template đổi, quota/bad data → không auto resend.
- Perm/security: step-up với bulk scope, rate quota, no public CSV, mỗi row có isolated ACL/digest/recipient, không reuse link/secret hoặc gửi khi chưa xác nhận.
- Dependencies: F08-03, F06-04, F06-05, F09-03, F18-01, F14-01. Screen: S38, S14, S19. Workflow: WF-31.


- Source: DS-BULK, DS-E.

## Stable acceptance criteria
| AC ID | Kết quả cần quan sát | Phạm vi |
|---|---|---|
| AC-F06-06-01 | 3 hàng gồm 2 hợp lệ/1 lỗi thì preflight báo lỗi, sau chọn 2 tạo 2 unique envelopes; retry job không tạo bản trùng; no recipient can read row khác; bulk void completed bị reject. | P2 proposed |

## Backend logical implementation (activation-gated)

- **Lệnh:** preview rồi submit batch, chỉ sender bulk.send và quyền dùng template version/document; ORG_ADMIN quản giới hạn không mặc nhiên đọc nội dung. CSV bounded parse theo schema role bao gồm mapping và metadata typed, mỗi dòng có row identity ổn định; lỗi dòng có reason nhưng không cho submit dòng lỗi. Preview trả digest template revision + selected rows đã sanitize, quota và counts; confirm chọn đúng tập dòng và fresh step-up exact digest, reject stale quyền/template/row/quota.
- **Transaction/dữ liệu:** ghi batch intent + selected row work identities atomically; worker claim row có fence rồi gọi F08-03/F06-04, mỗi row envelope độc lập, pin provenance và idempotency batch+row; gửi chỉ sau SEND commit. PENDING→CLAIMED→COMMITTED/FAILED/UNKNOWN; UNKNOWN reconcile existing envelope/intent trước retry, không auto resend. Tổng tiến độ derived từ row outcomes; partial error không thành failed signed envelope. Bulk remind/void/correct dùng same existing command per envelope và enforce scope/state/fresh proof, không override terminal.
- **Test / AC-F06-06-01:** fixture 3 dòng 2 valid/1 invalid, chọn 2 có đúng 2 envelopes; retry/crash sau send không thêm bản/email; cross-row recipient deny; bulk void completed fail riêng; quota/stale digest deny. [Vendor capability: Bulk sending](https://developers.docusign.com/docs/esign-rest-api/esign101/concepts/envelopes/bulk-send/), không bê API vendor.

## Giao diện

<!-- BEGIN SCREEN CONTEXT -->
| Màn hình | Route | Operation thuộc vùng | Thiết kế |
| --- | --- | --- | --- |
| [Screen S38 · Bulk send](../../screens/S38_bulk-send/spec.md) | /w/:workspaceId/envelopes/batches/:batchId | Chưa mở | NOT_DESIGNED |
| [Screen S14 · Envelope list](../../screens/S14_envelope-list/spec.md) | /w/:workspaceId/envelopes | Chưa mở | NOT_DESIGNED |
| [Screen S19 · Envelope detail](../../screens/S19_envelope-detail/spec.md) | /w/:workspaceId/envelopes/:envelopeId | Chưa mở | NOT_DESIGNED |
<!-- END SCREEN CONTEXT -->

## Ca kiểm thử

### Kiểm chứng theo tình huống

TC-F06-06-01 → AC-F06-06-01 · NOT_RUN. CSV có hai email hợp lệ và một lỗi. Chọn hai dòng hợp lệ, ngắt worker sau commit đầu rồi khởi động lại. Kiểm DB có đúng hai envelope riêng, API recipient không đọc chéo được.
