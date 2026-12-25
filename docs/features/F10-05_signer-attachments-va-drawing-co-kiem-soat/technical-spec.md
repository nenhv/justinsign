# F10-05 — Signer attachments và drawing có kiểm soát

<!-- BEGIN FEATURE CONTEXT -->
Rank 99 · M10 Signing Portal · P2 · Slice S09 · [LOGICAL](../../system/implementation-status.md#design-readiness)

- Phụ thuộc F06-09, F07-05, F10-02, F10-03, F12-01, F14-02 · [gate](../../system/vertical-slices.md) P09 · [support](../../system/dependency-graph.md) —
- [BR](../../system/business-rules.md) BR-09, BR-10, BR-41 · [Security](../../system/security-invariants.md) SEC-01, SEC-02, SEC-04, SEC-05, SEC-10, SEC-11 · [quyền](../../system/permissions.md) · [WF-09](../../flows/WF-09_ky-mot-nguoi-m09m12.md)
- [Mô hình logic](../../system/domain-model.md#logical-erd) · BE dự kiến apps/api/src/modules/signing/portal/. Chưa mở DDL, HTTP mới hoặc code cho toàn feature.
<!-- END FEATURE CONTEXT -->

## Quyết định nghiệp vụ

- Chủ thể và quyền: Recipient được thêm attachment đúng tab và audience.
- Lệnh và dữ liệu: M10 · attachToReview(tab, item, blob) → ref và digest sau scan.
- Chuyển trạng thái: Cách ly trước khi sạch. Thay attachment hủy binding consent cũ, không sửa PDF đã ký.
- Từ chối: Không cấp quyền tải cho người ngoài audience, không coi hash liên kết là chữ ký trên attachment.
- Cần chốt: Định dạng và dung lượng tối đa từng tab.

## Kịch bản nghiệp vụ

- Phase: P2. Actor: eligible RECIPIENT, SENDER configured input.
- Main: upload evidence attachment image/PDF under allowed tab, validation/scanning quarantine, draw annotation in separate derivative approved snapshot trước consent; review exact attachment digest and scope, pre-sign freeze; alt skip optional attachment. Exc file type/malware/scan pending, hidden document, change after approval.
- Perm/security: recipient.attachment.add scoped route/tab, size/format limits, no executable files/HTML; attachment digest+access metadata in manifest only where policy and consent bind; no assumption “signature PDF covers attachments” unless cryptographic signed package proves; drawings on signed PDF forbidden.
- Dependencies: F07-05, F06-09, F10-02, F10-03, F12-01, F14-02. Screen: S23, S17, S25. Workflow: WF-09.


- Source: DS-ATTACH, DS-E.

## Stable acceptance criteria
| AC ID | Kết quả cần quan sát | Phạm vi |
|---|---|---|
| AC-F10-05-01 | required clean attachment gates confirm; malware rejected; B cannot read A private attachment; change attachment invalidates consent; verifier clearly separates signed PDF from linked attachment hash. | P2 proposed |

## Backend logical implementation (activation-gated)

- **Lệnh:** eligible recipient uploads allowed image/PDF attachment for exact assigned tab/item/preview and policy size/type; stage private untrusted bytes, validate actual content, scan quarantine before permitted publish, no execute/browser script. Optional drawing creates derivative separate candidate, not edits signed document; review exact content/digest before consent.
- **Durable/guard:** reuse existing storage/version mechanism plus scoped attachment reference/digest/scan state (no generic file subsystem); publish metadata only after clean bytes and live assignment/revision check. Required attachment missing/pending/rejected blocks confirm; update under CAS invalidates prepared intent, no post-consent silent replacement. Attachments only covered cryptographically if signed package actually proves binding; ordinary manifest reference labels linked hash separately. No private access by unrelated recipients.
- **Test / AC-F10-05-01:** clean required attachment allows next step, malformed/malware/quarantine blocks; B guessed attachment denies; changed digest invalidates review; PDF verifier distinguishes linked attachment digest vs signed PDF bytes.

## Giao diện

<!-- BEGIN SCREEN CONTEXT -->
| Màn hình | Route | Operation thuộc vùng | Thiết kế |
| --- | --- | --- | --- |
| [Screen S23 · Signing/approval portal](../../screens/S23_signing-approval-portal/spec.md) | /sign/:assignmentId/review | Chưa mở | NOT_DESIGNED |
| [Screen S17 · Field editor](../../screens/S17_field-editor/spec.md) | /w/:workspaceId/envelopes/:envelopeId/edit/fields | Chưa mở | NOT_DESIGNED |
| [Screen S25 · Recipient result](../../screens/S25_recipient-result/spec.md) | /sign/:assignmentId/result | Chưa mở | NOT_DESIGNED |
<!-- END SCREEN CONTEXT -->

## Ca kiểm thử

### Kiểm thử theo quyết định · NOT_RUN

TC-F10-05-01 → AC-F10-05-01 · fixture tổng hợp. Để tệp required ở trạng thái chưa scan rồi confirm. Kiểm DB chưa cấp grant và API của B không đọc được tệp A.
