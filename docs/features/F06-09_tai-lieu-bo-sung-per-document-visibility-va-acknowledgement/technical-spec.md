# F06-09 — Tài liệu bổ sung, per-document visibility và acknowledgement

<!-- BEGIN FEATURE CONTEXT -->
Rank 56 · M06 Envelope Management · P1 · Slice S09 · [LOGICAL](../../system/implementation-status.md#design-readiness)

- Phụ thuộc F06-01, F06-02, F06-04, F10-02, F14-01 · [gate](../../system/vertical-slices.md) P09 · [support](../../system/dependency-graph.md) —
- [BR](../../system/business-rules.md) BR-06, BR-07, BR-29, BR-30, BR-32 · [Security](../../system/security-invariants.md) SEC-02, SEC-04, SEC-08, SEC-10, SEC-11 · [quyền](../../system/permissions.md) · [WF-07](../../flows/WF-07_recipient-field-m06-m07.md), [WF-09](../../flows/WF-09_ky-mot-nguoi-m09m12.md)
- [Mô hình logic](../../system/domain-model.md#logical-erd) · BE dự kiến apps/api/src/modules/envelope/. Chưa mở DDL, HTTP mới hoặc code cho toàn feature.
<!-- END FEATURE CONTEXT -->

## Quyết định nghiệp vụ

- Chủ thể và quyền: Người gửi gán quyền từng item. Recipient, approver và CC chỉ xem theo assignment được cấp.
- Lệnh và dữ liệu: M06 · `saveItemVisibility` lưu ma trận recipient/item. M10 ghi nhận acknowledgement theo digest supplement khi phần P2 được mở.
- Chuyển trạng thái: Pin scope khi SEND. ACK hợp lệ mở điều kiện nghiệp vụ của bước, không tạo CMS hay consent ký.
- Từ chối: Field bắt buộc trên item bị ẩn chặn preflight. Quyền file ẩn không được rò qua ZIP, preview hoặc AI.
- Cần chốt: Khi nào cần ACK bắt buộc và bằng chứng tối thiểu của thao tác đó.

## Kịch bản nghiệp vụ

- Phase: P1 multiple items scope; P2 supplemental disclosure acknowledgment. Actor: SENDER, RECIPIENT/APPROVER/CC được phép.
- Main: thêm main/supplemental item, authority/read/ack role từng item, preview từng recipient; send khóa snapshot và permissions; recipient mở file bổ sung rồi xác nhận nếu mandatory, không mặc nhiên sinh chữ ký supplemental. Alt downloadable reference only; exc hidden item + assigned required field conflict, item invalid.
- Perm/security: deny-by-default theo assignment và item, cả page image/text/ZIP/citation/index/cache kiểm ACL, không dùng "all docs for CC" làm mặc định; supplemental visible digest và ack record tách.
- Dependencies: F06-01, F06-02, F06-04, F10-02, F14-01. Screen: S15, S16, S18, S23. Workflow: WF-07, WF-09.


- Source: DS-E, DS-VISIBILITY, DS-RECIP.

## Stable acceptance criteria
| AC ID | Kết quả cần quan sát | Phạm vi |
|---|---|---|
| AC-F06-09-01 | A thấy main + supplement được gán, không đọc B-only file qua URL/ZIP; mandatory ack thiếu chặn action; ack không là CMS; đổi supplement yêu cầu correction/reissue. | P1 proposed |

## Backend logical implementation (activation-gated)

- **Lệnh:** sender chọn immutable item versions, type MAIN/SUPPLEMENTAL, từng recipient assignment được đọc/tải/ack nếu policy. Recheck user use permission và available artifact, validate hidden item không chứa assigned required field, ack rule phải có readable item. Pin item-specific visibility và digest tại SEND; participant preview derived từ đúng grant/assignment/snapshot/current lifecycle, không từ role label CC.
- **Dữ liệu/transaction:** reuse manifest/assignment item-scope representation; bổ sung acknowledgement evidence bound recipient+exact snapshot/item/digest nếu P2 mandatory; chưa ack thì cannot advance/confirm, update ack idempotent dưới same step guard. ACK không phải Signature hoặc sign authorization. Mọi image/text/render/package/download/AI citation qua cùng ACL and minimal subset; no cross-recipient object link. Đổi supplement sau SEND xử lý F06-08.
- **Test / AC-F06-09-01:** A main+supplement, B-only item deny kể cả guessed URL/ZIP; missing ack blocked, replay no duplicate, ack không gọi key/CMS; revoke/changed digest old grant fails. Vendor [recipient types](https://developers.docusign.com/docs/esign-rest-api/esign101/concepts/recipients/) chỉ tham chiếu taxonomy, TrustSign không sao chép mặc định visibility rộng.

## Giao diện

<!-- BEGIN SCREEN CONTEXT -->
| Màn hình | Route | Operation thuộc vùng | Thiết kế |
| --- | --- | --- | --- |
| [Screen S15 · New/draft step Files](../../screens/S15_new-draft-step-files/spec.md) | /w/:workspaceId/envelopes/:envelopeId/edit/files | Chưa mở | NOT_DESIGNED |
| [Screen S16 · Draft step recipients](../../screens/S16_draft-step-recipients/spec.md) | /w/:workspaceId/envelopes/:envelopeId/edit/recipients | Chưa mở | NOT_DESIGNED |
| [Screen S18 · Review & send](../../screens/S18_review-send/spec.md) | /w/:workspaceId/envelopes/:envelopeId/review | Chưa mở | NOT_DESIGNED |
| [Screen S23 · Signing/approval portal](../../screens/S23_signing-approval-portal/spec.md) | /sign/:assignmentId/review | Chưa mở | NOT_DESIGNED |
<!-- END SCREEN CONTEXT -->

## Ca kiểm thử

### Kiểm chứng theo tình huống

TC-F06-09-01 → AC-F06-09-01 · NOT_RUN. Main cho A và B, phụ lục chỉ cho B. Kiểm ZIP và URL của A không chứa phụ lục. Trong scope P2 yêu cầu B ACK, quan sát trước và sau qua API và DB chỉ có một ACK cho digest, không có signature.
