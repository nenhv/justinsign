# F02-04 — Sổ địa chỉ và nhóm liên hệ

<!-- BEGIN FEATURE CONTEXT -->
Rank 48 · M02 Personal Account · P1 · Slice S09 · [LOGICAL](../../system/implementation-status.md#design-readiness)

- Phụ thuộc F02-01, F03-03, F06-02 · [gate](../../system/vertical-slices.md) P09 · [support](../../system/dependency-graph.md) —
- [BR](../../system/business-rules.md) BR-02, BR-03, BR-12 · [Security](../../system/security-invariants.md) SEC-01, SEC-02, SEC-10, SEC-13 · [quyền](../../system/permissions.md) · [WF-07](../../flows/WF-07_recipient-field-m06-m07.md), [WF-23](../../flows/WF-23_tai-khoan-phien-m01-m02.md)
- [Mô hình logic](../../system/domain-model.md#logical-erd) · BE dự kiến apps/api/src/modules/account/. Chưa mở DDL, HTTP mới hoặc code cho toàn feature.
<!-- END FEATURE CONTEXT -->

## Quyết định nghiệp vụ

- Chủ thể và quyền: Chủ sổ cá nhân hoặc người được phép quản sổ workspace. Người dùng contact trong draft cần quyền đọc tương ứng.
- Lệnh và dữ liệu: M02 · previewContacts(csv) phân loại lỗi và trùng theo scope. confirmContacts(digest) cập nhật Contact và Group. M06 sao chép giá trị vào draft.
- Chuyển trạng thái: Preview không ghi. Confirm kiểm lại chủ thể, digest và trùng theo email chuẩn hóa. Chọn contact không mời, xóa không đổi snapshot.
- Từ chối: Sai tenant hay đổi CSV sau preview thì từ chối ghi. Không suy ra account từ contact.
- Cần chốt: Chốt giới hạn dòng và chính sách xử lý trùng giữa sổ riêng và sổ nhóm.

## Kịch bản nghiệp vụ

- Phase: P1. Actor: MEMBER/SENDER, ORG_ADMIN nếu quản danh bạ được chia sẻ.
- Main: tạo/sửa/ẩn địa chỉ liên hệ, nhập CSV có preview, tìm người nhận từ contacts, chọn một nhóm contact để điền nháp; alt gõ thủ công. Exc: email lỗi/trùng, dữ liệu quá giới hạn, contact ngoài scope.
- Perm/security: contact.read/write owner, org.contact.manage scoped; không tự nhập phone/email nhạy cảm toàn tenant; tên email không là proof identity; CSV chống formula injection. Không gửi từ import tự động.
- Dependencies: F02-01, F03-03, F06-02. Screen: S36, S16. Workflow: WF-07, WF-23.


- Source: DS-CONTACT.

## Stable acceptance criteria
| AC ID | Kết quả cần quan sát | Phạm vi |
|---|---|---|
| AC-F02-04-01 | chọn contact điền nháp, không phát email; import báo hàng sai/trùng trước commit; contact riêng không lộ sang tenant B, xóa contact không thay recipient history. | P1 proposed |

## Backend logical implementation (activation-gated)

1. **Contacts.** Owner opens personal or explicitly shared workspace directory under distinct contact.read/write or org.contact.manage guard; projected fields only as scoped. Normalize email via canonical IAM rules, name/phone bounded; no identity linking or automatic account lookup. Explicit upsert/edit/hide under owner+scope and expected object revision; group selection references current scoped entries only; duplicates within scope reject/resolve explicitly.
2. **CSV preview → confirm.** Parse bounded rows/columns and encoding, reject formula-capable cells or neutralize on exports, classify valid/invalid/duplicates without writes. On confirm, require same actor/scope, preview digest or reparse exact selected rows, recheck live grant under tx; all selected valid mutations commit together or clear per-row results (choose strategy at activation). No automatic email or enrollment. Recipient chooser copies authorized selected name/email into envelope draft and lets M06 validate/commit snapshot; later contact edits/deletes do not mutate recipient history.
3. **Data/edge.** Private contact records, scoped named groups and deduplicated membership only; reuse existing tenant/account owner, no exported complete user directory or shadow IAM account. Limit batch; reject foreign contacts, hidden/stale group IDs and changed preview. Manual entry remains fallback.
4. **AC-F02-04-01 fixture (NOT_RUN).** Private A contact omitted from B list; malformed and duplicate CSV rows visible before writes; selected group populates draft with no mail; edit/hide leaves prior sent recipient bytes/identity unchanged.
Product reference: [DocuSign Contacts resource](https://developers.docusign.com/docs/esign-rest-api/reference/users/contacts/).

## Giao diện

<!-- BEGIN SCREEN CONTEXT -->
| Màn hình | Route | Operation thuộc vùng | Thiết kế |
| --- | --- | --- | --- |
| [Screen S36 · Contacts](../../screens/S36_contacts/spec.md) | /w/:workspaceId/contacts | Chưa mở | NOT_DESIGNED |
| [Screen S16 · Draft step recipients](../../screens/S16_draft-step-recipients/spec.md) | /w/:workspaceId/envelopes/:envelopeId/edit/recipients | Chưa mở | NOT_DESIGNED |
<!-- END SCREEN CONTEXT -->

## Ca kiểm thử

### Kiểm chứng với dữ liệu giả lập · NOT_RUN

- TC-F02-04-01 → AC-F02-04-01. Preview file có một email lặp rồi sửa file trước confirm. API phải từ chối digest cũ, DB không có contact mới, Mailpit trống.
