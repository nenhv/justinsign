# F21-04 — Map dữ liệu form sang envelope/template draft và handoff signing

<!-- BEGIN FEATURE CONTEXT -->
Rank 126 · M21 Web Forms & Document Generation · P2 · Slice S09 · [LOGICAL](../../system/implementation-status.md#design-readiness)

- Phụ thuộc F06-01, F08-02, F10-01, F21-03 · [gate](../../system/vertical-slices.md) P09 · [support](../../system/dependency-graph.md) —
- [BR](../../system/business-rules.md) BR-05, BR-06, BR-33, BR-35 · [Security](../../system/security-invariants.md) SEC-02, SEC-03, SEC-04, SEC-10, SEC-13 · [quyền](../../system/permissions.md) · [WF-55](../../flows/WF-55_form-design-instance.md), [WF-56](../../flows/WF-56_docgen-envelope-draft.md)
- [Mô hình logic](../../system/domain-model.md#logical-erd) · BE dự kiến apps/api/src/modules/forms/. Chưa mở DDL, HTTP mới hoặc code cho toàn feature.
<!-- END FEATURE CONTEXT -->

## Quyết định nghiệp vụ

- Chủ thể và quyền: Sender có quyền đọc submission và tạo draft từ template được chọn.
- Lệnh và dữ liệu: M21 · previewSubmissionMapping ghim nguồn và mapping, createDraftFromSubmission gọi owner M06.
- Chuyển trạng thái: Xác nhận preview trước tạo DRAFT duy nhất, recipient chỉ là đề xuất tới bước người gửi duyệt.
- Từ chối: Thay submission hoặc schema làm preview stale. Không tự SEND hay gán quyền ký cho filler.
- Cần chốt: Quy tắc xử lý thông tin recipient xung đột giữa form và template.

## Kịch bản nghiệp vụ

- **Phase:** P2 local. **Actor/permission:** SENDER/form.workflow operator has envelope.create and source submission.read. **Giá trị:** form hoàn tất giảm nhập lại dữ liệu để chuẩn bị hợp đồng ký.
- **Pre/Main/alt/exception:** input typed submission version → validate mapping form values → template placeholder/sender fields/recipient candidate → render envelope DRAFT with source refs → sender review recipient names/emails, fields, document snapshot → explicit M06 F06-04 SEND. External filler can proceed F10-01 only after authorized invitation/identity/step-up. Invalid mapping/no template access → fail safely/review.
- **Post/security:** no auto SEND or sign on submit, no signature rights from iframe/webform; immutable submitted data linked to frozen bytes only after generation and confirmation. Concurrent replay single draft via idempotency key.
- **Liên hệ nghiệp vụ, gồm cả nhánh tùy chọn khi dùng:** F21-03, F08-02/03, F06-01/02/04, F10-01. Thứ tự triển khai theo hard dependency trong roadmap. Xem Screen và WF ở đầu technical-spec.


- **Nguồn:** [Web form instance processing](https://developers.docusign.com/docs/web-forms-api/web-forms-101/instance-processing/), [Create and embed form instance](https://developers.docusign.com/docs/web-forms-api/how-to/create-embed-web-form-instance/). TrustSign intentionally inserts human review/auth gate, not literal instant-sign behavior.

## Stable acceptance criteria
| AC ID | Kết quả cần quan sát | Phạm vi |
|---|---|---|
| AC-F21-04-01 | form name & email prefill correct intended recipient candidate; sender must confirm send; changing submission/version makes review stale; duplicate submit one draft; filler can't sign before enrollment/assignment. | P2 proposed |

## Backend logical implementation (activation-gated)

**Logical owner/design candidate only.** Names below describe use cases, not frozen API paths, DB tables or verified source. Actual physical contract and scoped BE test plan frozen only at activation; current trust rules and existing AC IDs remain authoritative.

- `previewSubmissionMapping` authorized sender/delegated form workflow operator with submission.read and template.read/create; exact immutable submission version and published template mapping; strict types/from-field allowlist, derive recipient candidate only, invalid/hidden/missing fields hold. Human reviews source refs, recipient and generated fields, no submit-to-send shortcut.
- `createDraftFromSubmission` revalidates snapshot/mapping/template/ACL and expected review digest; owner F06 DRAFT create transaction uses unique scoped submission+mapping generation request key, invokes typed template/DocGen owner; on render failure no partial SENT envelope, reconcile external output before retry. Link source hashes/prior result; replay authorized same result, changed mapping explicit new draft only. Sender F06-04 separate SEND consent, F10-01 identity and assignment separate.
- Data reuse immutable submission, generated DocumentVersion and envelope draft with source/mapping provenance; no duplicate form-envelope store unless distinct durable reconciliation needed.
- Tests AC-F21-04-01: name/email mapping exact, stale source/version denied, duplicate form handoff one draft, unauthorized template denied, filler cannot sign or send; explicit human review required. NOT_RUN. [DocuSign Web Forms](https://www.docusign.com/products/web-forms) supports form-to-signing experience; TrustSign intentionally adds sender review and PKI gates.

## Giao diện

<!-- BEGIN SCREEN CONTEXT -->
| Màn hình | Route | Operation thuộc vùng | Thiết kế |
| --- | --- | --- | --- |
| [Screen S68 · Form instance](../../screens/S68_form-instance/spec.md) | /forms/:instanceId | Chưa mở | NOT_DESIGNED |
| [Screen S15 · New/draft step Files](../../screens/S15_new-draft-step-files/spec.md) | /w/:workspaceId/envelopes/:envelopeId/edit/files | Chưa mở | NOT_DESIGNED |
| [Screen S16 · Draft step recipients](../../screens/S16_draft-step-recipients/spec.md) | /w/:workspaceId/envelopes/:envelopeId/edit/recipients | Chưa mở | NOT_DESIGNED |
| [Screen S18 · Review & send](../../screens/S18_review-send/spec.md) | /w/:workspaceId/envelopes/:envelopeId/review | Chưa mở | NOT_DESIGNED |
<!-- END SCREEN CONTEXT -->

## Ca kiểm thử

### Kiểm chứng với dữ liệu giả lập · NOT_RUN

- TC-F21-04-01 → AC-F21-04-01. Nộp lại mapping tên và email đã duyệt. Đếm đúng một draft, không có invite. Đổi revision trước dùng lại preview, kiểm bị chặn.
