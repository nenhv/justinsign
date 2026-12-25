# F07-10 — Field/document markup có kiểm soát và phê duyệt sửa

<!-- BEGIN FEATURE CONTEXT -->
Rank 94 · M07 Document Editor · P2 · Slice S09 · [LOGICAL](../../system/implementation-status.md#design-readiness)

- Phụ thuộc F06-08, F07-03, F09-02, F10-03, F14-01 · [gate](../../system/vertical-slices.md) P09 · [support](../../system/dependency-graph.md) —
- [BR](../../system/business-rules.md) BR-07, BR-12, BR-31, BR-33 · [Security](../../system/security-invariants.md) SEC-02, SEC-03, SEC-04, SEC-10 · [quyền](../../system/permissions.md) · [WF-32](../../flows/WF-32_correct-reissue-reassign.md), [WF-09](../../flows/WF-09_ky-mot-nguoi-m09m12.md)
- [Mô hình logic](../../system/domain-model.md#logical-erd) · BE dự kiến apps/api/src/modules/envelope/editor/. Chưa mở DDL, HTTP mới hoặc code cho toàn feature.
<!-- END FEATURE CONTEXT -->

## Quyết định nghiệp vụ

- Chủ thể và quyền: Chỉ người được giao quyền markup trên đúng item được đề xuất. Người duyệt kiểm diff tại revision gốc.
- Lệnh và dữ liệu: M07 · `proposeMarkup` nhận snapshot, digest và thay đổi có kiểu. Trả đề xuất gắn nguồn và người duyệt.
- Chuyển trạng thái: Chấp thuận thay đổi nội dung qua F06-08. Nếu đã ký phải reissue, không kế thừa chữ ký hoặc consent.
- Từ chối: Diff cũ khi head thay đổi không được phê duyệt. Bình luận không sửa nội dung.
- Cần chốt: Ma trận người cần duyệt và ACK lại theo loại thay đổi.

## Kịch bản nghiệp vụ

- Phase: P2. Actor: SENDER chỉ định editor/recipient được phép.
- Main: cho phép đề xuất sửa value/text có review diff, case downstream cần acknowledge/initial; material changes trước ký tạo successor snapshot qua F06-08; nếu đã có chữ ký thì reissue mới, archive chain. Alt comments F10-06 không thay nội dung; exc edit ngoài assignment hoặc stale.
- Perm/security: scoped markup propose/approve, explicit user review; tuyệt đối không patch PDF signed hoặc dùng prior signature/consent cho nội dung đổi.
- Dependencies: F06-08, F07-03, F09-02, F10-03, F14-01. Screen: S39, S17, S23. Workflow: WF-32, WF-09.


- Source: DS-E (markup), DS-CORRECT.

## Stable acceptance criteria
| AC ID | Kết quả cần quan sát | Phạm vi |
|---|---|---|
| AC-F07-10-01 | sửa trường đã frozen tạo proposal, không trực tiếp đổi bytes; accept làm stale intent; mọi ACK hiển thị đúng revision; signed version 1 vẫn verify, version 2 cần ký lại. | P2 proposed |

## Backend logical implementation (activation-gated)

- **Lệnh:** permitted author proposes typed revision diff of allowed value/field/text anchor bound exact envelope snapshot, item, current digest, proposed change and recipient; receiver allowed only scoped item/action. Review by sender/required approver shows old/new bytes/value, explicit decision and fresh proof if material. Reject/withdraw/stale proposal terminal or conflict; comment F10-06 is not content modification.
- **Durable/transaction:** minimum proposal/approval record (existing audit/workflow may suffice) with source ref/reviewer/time/reason, proposed transform references not arbitrary PDF patch. Acceptance dispatches F06-08 correction under authoritative sign-state lock: if unsigned successor revision + invalidate old consent/auth/links, require affected downstream review/ack; if signed reissue linked envelope. No retroactive signed-byte mutation. Proposal failure does not change head.
- **Test / AC-F07-10-01:** proposal on frozen value no immediate mutation; unauthorized recipient/stale diff deny; accept invalidates old review and ack references exact successor; completed v1 retains valid digest/signature, v2 new authorization required.

## Giao diện

<!-- BEGIN SCREEN CONTEXT -->
| Màn hình | Route | Operation thuộc vùng | Thiết kế |
| --- | --- | --- | --- |
| [Screen S39 · Correct](../../screens/S39_correct/spec.md) | /w/:workspaceId/envelopes/:envelopeId/correct | Chưa mở | NOT_DESIGNED |
| [Screen S17 · Field editor](../../screens/S17_field-editor/spec.md) | /w/:workspaceId/envelopes/:envelopeId/edit/fields | Chưa mở | NOT_DESIGNED |
| [Screen S23 · Signing/approval portal](../../screens/S23_signing-approval-portal/spec.md) | /sign/:assignmentId/review | Chưa mở | NOT_DESIGNED |
<!-- END SCREEN CONTEXT -->

## Ca kiểm thử

### Kiểm chứng theo tình huống

TC-F07-10-01 → AC-F07-10-01 · NOT_RUN. A đề xuất sửa trước khi B ký. Cho B commit trước khi duyệt đề xuất. Kiểm lệnh duyệt cũ không patch PDF đã ký và so digest v1. Bản phát hành lại cần consent mới.
