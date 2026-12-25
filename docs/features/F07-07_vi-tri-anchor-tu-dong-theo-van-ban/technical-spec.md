# F07-07 — Vị trí anchor tự động theo văn bản

<!-- BEGIN FEATURE CONTEXT -->
Rank 91 · M07 Document Editor · P2 · Slice S09 · [LOGICAL](../../system/implementation-status.md#design-readiness)

- Phụ thuộc F05-03, F07-02, F07-04, F15-01 · [gate](../../system/vertical-slices.md) P09 · [support](../../system/dependency-graph.md) —
- [BR](../../system/business-rules.md) BR-07, BR-12, BR-31, BR-33 · [Security](../../system/security-invariants.md) SEC-02, SEC-03, SEC-04, SEC-10 · [quyền](../../system/permissions.md) · [WF-07](../../flows/WF-07_recipient-field-m06-m07.md), [WF-24](../../flows/WF-24_template-m08-m07.md)
- [Mô hình logic](../../system/domain-model.md#logical-erd) · BE dự kiến apps/api/src/modules/envelope/editor/. Chưa mở DDL, HTTP mới hoặc code cho toàn feature.
<!-- END FEATURE CONTEXT -->

## Quyết định nghiệp vụ

- Chủ thể và quyền: Editor có quyền sửa và xem đúng phiên bản nguồn. Trích xuất M15 chỉ phục vụ đề xuất.
- Lệnh và dữ liệu: M07 · `suggestAnchors` nhận text literal, offset, draft revision và digest, trả trang và tọa độ ứng viên.
- Chuyển trạng thái: Giữ kết quả tạm. Chỉ sau xác nhận mới CAS FieldDefinition qua F07-02 trên đúng phiên bản.
- Từ chối: Không có hoặc có nhiều kết quả cần người dùng quyết định. Không chuyển vị trí v1 sang v2 khi text di chuyển.
- Cần chốt: Chuẩn hóa khoảng trắng và ánh xạ ký tự qua dòng về bounding box trang.

## Kịch bản nghiệp vụ

- Phase: P2. Actor: SENDER/TEMPLATE_EDITOR.
- Main: define unique anchor + offset + field type/recipient role, parser exact normalized text tìm candidate trên từng page, preview matches, explicit accept or manually adjust trước freeze; alt fixed coordinates; exc missing/ambiguous anchor, offset out of page, scan không text → manual.
- Perm/security: không chèn script/regex không giới hạn; source exact version; không đặt tự động lên PDF đã ký, mọi suggestion cần sender accept; OCR/AI suggestion nếu dùng từ M15 tách ownership.
- Dependencies: F05-03, F07-02, F07-04, F15-01. Screen: S17, S42, S21. Workflow: WF-07, WF-24.


- Source: DS-TABS, DS-TABREF.

## Stable acceptance criteria
| AC ID | Kết quả cần quan sát | Phạm vi |
|---|---|---|
| AC-F07-07-01 | anchor moved in source v2 gợi đúng vị trí v2, v1 unaffected; zero/multi match require decision; out-of-bounds reject server. | P2 proposed |

## Backend logical implementation (activation-gated)

- **Lệnh:** sender/template editor requests anchor proposals against exact authorized DocumentVersion digest and draft revision, literal anchor text + offset/field config/role. Use bounded deterministic text extraction M15, normalized text plus source-coordinate mapping; search candidate page and bounding boxes, no arbitrary regex; zero/multiple matches return explicit alternatives/manual only, scanned text unsupported unless applicable OCR phase.
- **Durable/guard:** proposals transient/derived from source digest; actor confirms one candidate under draft CAS, owner F07-02 validates geometry/rotation/crop bounds and assignment; persist approved coordinate plus optional provenance only as needed. Re-read source if version changed, do not migrate old anchor automatically. No edits to sent/signed bytes. No auto-place without review.
- **Test / AC-F07-07-01:** v1 candidate stays historical when v2 moved text; v2 resolves exact new location; duplicate/zero matches no placement, out-of-page offset rejects, wrong ACL denies. [Vendor anchor tab capability](https://developers.docusign.com/docs/esign-rest-api/esign101/concepts/tabs/).

## Giao diện

<!-- BEGIN SCREEN CONTEXT -->
| Màn hình | Route | Operation thuộc vùng | Thiết kế |
| --- | --- | --- | --- |
| [Screen S17 · Field editor](../../screens/S17_field-editor/spec.md) | /w/:workspaceId/envelopes/:envelopeId/edit/fields | Chưa mở | NOT_DESIGNED |
| [Screen S42 · Field rules](../../screens/S42_field-rules/spec.md) | /w/:workspaceId/envelopes/:envelopeId/field-rules | Chưa mở | NOT_DESIGNED |
| [Screen S21 · Template editor](../../screens/S21_template-editor/spec.md) | /w/:workspaceId/templates/:templateId/versions/:templateVersionId/edit | Chưa mở | NOT_DESIGNED |
<!-- END SCREEN CONTEXT -->

## Ca kiểm thử

### Kiểm chứng theo tình huống

TC-F07-07-01 → AC-F07-07-01 · NOT_RUN. v1 có hai dòng Ký tại đây, v2 chỉ còn một dòng ở trang 2. So API trả đúng tập ứng viên, DB không tạo field tự động. Chọn ứng viên v1 sau khi đã thay v2 phải thất bại.
