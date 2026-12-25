# F08-01 — Tạo mẫu, danh sách và quản lý metadata

<!-- BEGIN FEATURE CONTEXT -->
Rank 58 · M08 Template Management · P1 · Slice S09 · [LOGICAL](../../system/implementation-status.md#design-readiness)

- Phụ thuộc F05-01, F06-01 · [gate](../../system/vertical-slices.md) P09 · [support](../../system/dependency-graph.md) —
- [BR](../../system/business-rules.md) BR-03, BR-24, BR05-03, BR08-01, BR08-02 · [Security](../../system/security-invariants.md) SEC-02, SEC-03, SEC-04, SEC-10 · [quyền](../../system/permissions.md) · [WF-24](../../flows/WF-24_template-m08-m07.md)
- [Mô hình logic](../../system/domain-model.md#logical-erd) · BE dự kiến apps/api/src/modules/template/. Chưa mở DDL, HTTP mới hoặc code cho toàn feature.
<!-- END FEATURE CONTEXT -->

## Quyết định nghiệp vụ

- Chủ thể và quyền: Thành viên có TMP_CREATE và quyền dùng nguồn. TMP_READ áp dụng trước lọc và đếm.
- Lệnh và dữ liệu: M08 · `createTemplate` nhận tên và bản nguồn được phép, trả Template cùng TemplateVersion nháp.
- Chuyển trạng thái: Chỉ sao chép cấu hình item, role slot và field cần thiết. Ghi nháp và audit cùng transaction, không tạo lượt mời.
- Từ chối: Nếu chỉ có bản đã ký, không dùng bản đó để clone hoặc tự gỡ chữ ký. Không kéo email, giá trị, token hay bằng chứng sang mẫu.
- Cần chốt: Phạm vi cấu hình mặc định an toàn được phép clone từ envelope.

## Kịch bản nghiệp vụ

- Mô tả/giá trị: Tái sử dụng bộ tài liệu/role/field cho giao dịch lặp lại.
- Actor/quyền: MEMBER/SENDER TMP_CREATE/TMP_READ; ORG_ADMIN nếu grant. Pre: workspace active, version PDF có quyền.
- Main: tạo template từ library version hoặc draft envelope (chỉ content/slots/fields) → title/description → draft version → list tìm/lọc; mở chỉnh sửa. Alt: duplicate template thành draft mới; tạo từ sent envelope chỉ khi lấy bản unsigned/đã chuẩn bị không chứa actual signatures, consent/evidence không clone. Exception: signed-only file, source không có quyền, invalid name; từ chối copy hoặc tạo rỗng.
- Post: Template + draft TemplateVersion, ACL workspace; chưa publish. Rules BR05-03, BR08-01/02. Security: strip actual signer PII/value/token, no public templates MVP.
- Dep F05-01/04, F06-01, M03; [Vùng UI](#giao-diện).

## Stable acceptance criteria
| AC ID | Kết quả cần quan sát | Phạm vi |
|---|---|---|
| AC-F08-01-01 | create template correct version; list only authorized; no recipient actual identity/token/signature copied when save-as-template; unsigned template reuse available. | P1 proposed |

## Backend logical implementation (activation-gated)

- **Lệnh:** authorized TMP_CREATE source workspace/doc versions or draft envelope; optional sent source only if separately permitted unsigned prepared content available, no signed-only clone. Validate title/source ACL/availability; template draft copies item refs, abstract role slots, schema/geometry, harmless configured default metadata; strip signer names, email/value, comments/attachment/evidence/tokens/certs. List uses TMP_READ plus workspace/object access with cursor/search, no foreign count leaks.
- **Data/transaction:** template aggregate + initial editable version, same workspace ACL/owner, version refs immutable when later published F08-02. Atomic create + audit, no mail/envelope workflow/key side effect; clone version only if user allowed all sources; retry exact create idempotent. May create empty authorized draft if user chooses, not fall back to copying restricted materials.
- **Test / AC-F08-01-01:** create with version v1 then original changes no ref mutation; cross workspace list/clone deny; sent source with signer PII/credentials/history never copied, signed-only reject; duplicate draft distinct. [Vendor template concept](https://developers.docusign.com/docs/esign-rest-api/esign101/concepts/templates/).

## Giao diện

<!-- BEGIN SCREEN CONTEXT -->
| Màn hình | Route | Operation thuộc vùng | Thiết kế |
| --- | --- | --- | --- |
| [Screen S20 · Template list](../../screens/S20_template-list/spec.md) | /w/:workspaceId/templates | Chưa mở | NOT_DESIGNED |
<!-- END SCREEN CONTEXT -->

## Ca kiểm thử

### Kiểm chứng theo tình huống

TC-F08-01-01 → AC-F08-01-01 · NOT_RUN. Tạo mẫu từ nháp chứa email A và giá trị riêng. Đọc lại mẫu qua API và DB, chỉ còn slot và cấu hình, không có dữ liệu A hoặc delivery intent. Người khác tenant tìm theo tên không thấy kết quả.
