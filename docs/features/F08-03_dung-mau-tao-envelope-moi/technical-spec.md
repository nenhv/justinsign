# F08-03 — Dùng mẫu tạo envelope mới

<!-- BEGIN FEATURE CONTEXT -->
Rank 61 · M08 Template Management · P1 · Slice S09 · [LOGICAL](../../system/implementation-status.md#design-readiness)

- Phụ thuộc F06-01, F08-01, F08-02 · [gate](../../system/vertical-slices.md) P09 · [support](../../system/dependency-graph.md) —
- [BR](../../system/business-rules.md) BR-24, BR-06, BR05-03, BR08-01, BR06-01 · [Security](../../system/security-invariants.md) SEC-02, SEC-03, SEC-04, SEC-10 · [quyền](../../system/permissions.md) · [WF-24](../../flows/WF-24_template-m08-m07.md), [WF-06](../../flows/WF-06_tao-envelope-nhieu-tai-lieu-m06.md)
- [Mô hình logic](../../system/domain-model.md#logical-erd) · BE dự kiến apps/api/src/modules/template/. Chưa mở DDL, HTTP mới hoặc code cho toàn feature.
<!-- END FEATURE CONTEXT -->

## Quyết định nghiệp vụ

- Chủ thể và quyền: Người tạo có TMP_READ/use, ENV_CREATE và quyền dùng từng nguồn, không tự được duyệt kho từ quyền sử dụng mẫu.
- Lệnh và dữ liệu: M08 · `instantiateTemplate` nhận TemplateVersion đã công bố qua F08-02, danh sách map slot và mã yêu cầu. Trả DRAFT mới của M06.
- Chuyển trạng thái: Khóa và kiểm lại quyền dùng bản chưa archive. Tạo ID mới cho từng item, field, recipient cùng sourceTemplateVersion trong một transaction. SEND tách riêng.
- Từ chối: Thiếu mapping, mất ACL hoặc nguồn không còn khả dụng thì không tạo nháp dở dang.
- Cần chốt: Có hỗ trợ grant dùng tài liệu chỉ trong mẫu hay bắt buộc ACL trực tiếp trên nguồn.

## Kịch bản nghiệp vụ

- Mô tả/giá trị: Tạo gửi ký nhanh, nhất quán role/layout, vẫn kiểm tra mỗi lần dùng.
- Actor/quyền: MEMBER/SENDER TMP_READ + ENV_CREATE, quyền dùng document. Pre: published template accessible, không archive.
- Main: chọn TemplateVersion → map role slot thành recipient thực → copy draft item refs, field configuration và default metadata → cho phép sửa trong draft theo M06/M07 → send qua F06-04. Alt: chọn version cũ có quyền; hủy draft sau instantiate; đổi tài liệu yêu cầu validate lại. Exception: role map thiếu, source ACL revoked, file unavailable, template archived; không instantiate.
- Post: envelope DRAFT độc lập, pinned sourceTemplateVersion; không clone actual values/evidence/token; template không thay. BR08-01/02, BR06-01–04; security: verify ACL cả mẫu và item source hoặc grant sử dụng mẫu explicit, không expose docs trái phép.
- Dep F08-01/02, F06-01–04, M07. [Vùng UI](#giao-diện).

## Stable acceptance criteria
| AC ID | Kết quả cần quan sát | Phạm vi |
|---|---|---|
| AC-F08-03-01 | hai lần dùng cùng v1 cho hai email khác nhau tạo 2 draft độc lập; update template v2 không đổi draft v1; no old values/token; recipient mapping đầy đủ trước send. | P1 proposed |

## Backend logical implementation (activation-gated)

- **Lệnh:** TMP_READ/use+ENV_CREATE on same workspace current published nonarchived allowed version, map each required role slot to explicit recipient assignment (identity/email/auth policy), validate unique/disallowed duplicate role mappings and document use grant. User may instantiate old allowed versions; current ACL check includes source rights or narrow template-use grants (not implicit document library browse).
- **Transaction/dữ liệu:** atomic new envelope DRAFT with independent role/field/item IDs and pinned sourceTemplateVersion provenance; copy config/defaults only, do not inherit actual values, grants, tokens or evidence; CAS/template validity before publish, idempotent create. Later draft edit revalidate constraints, SEND F06-04 independent. No current template mutation and no mail on instantiate.
- **Test / AC-F08-03-01:** two independent drafts v1 with A/B recipients, publish v2 doesn't mutate originals, role mapping missing/source access revoked/archived denied; no old signer values/token in draft or mailbox. [Vendor template concept](https://developers.docusign.com/docs/esign-rest-api/esign101/concepts/templates/).

## Giao diện

<!-- BEGIN SCREEN CONTEXT -->
| Màn hình | Route | Operation thuộc vùng | Thiết kế |
| --- | --- | --- | --- |
| [Screen S20 · Template list](../../screens/S20_template-list/spec.md) | /w/:workspaceId/templates | Chưa mở | NOT_DESIGNED |
| [Screen S21 · Template editor](../../screens/S21_template-editor/spec.md) | /w/:workspaceId/templates/:templateId/versions/:templateVersionId/edit | Chưa mở | NOT_DESIGNED |
| [Screen S15 · New/draft step Files](../../screens/S15_new-draft-step-files/spec.md) | /w/:workspaceId/envelopes/:envelopeId/edit/files | Chưa mở | NOT_DESIGNED |
<!-- END SCREEN CONTEXT -->

## Ca kiểm thử

### Kiểm chứng theo tình huống

TC-F08-03-01 → AC-F08-03-01 · NOT_RUN. Gọi hai lần khác mã cho A và B từ v1. Retry mã A với cùng input. Kiểm DB đúng hai nháp độc lập cùng pin v1, không dùng chung recipient ID và chưa có mail. Công bố v2 không đổi hai nháp.
