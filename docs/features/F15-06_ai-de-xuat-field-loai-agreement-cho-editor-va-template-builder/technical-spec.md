# F15-06 — AI đề xuất field/loại agreement cho Editor và Template Builder

<!-- BEGIN FEATURE CONTEXT -->
Rank 105 · M15 Document Intelligence · P2 · Slice S09 · [LOGICAL](../../system/implementation-status.md#design-readiness)

- Phụ thuộc F05-04, F07-01, F08-02, F15-01 · [gate](../../system/vertical-slices.md) P09 · [support](../../system/dependency-graph.md) —
- [BR](../../system/business-rules.md) BR-19, BR-20, BR-21, BR-39, BR-42, BR-AI-01, BR-AI-02, BR-AI-03, BR-AI-04, BR-AI-05, BR-AI-06, BR-AI-07, BR-AI-08 · [Security](../../system/security-invariants.md) SEC-02, SEC-03, SEC-12, SEC-13 · [quyền](../../system/permissions.md) · [WF-50](../../flows/WF-50_ai-extraction-field-suggestions-playbook-review.md), [WF-24](../../flows/WF-24_template-m08-m07.md)
- [Mô hình logic](../../system/domain-model.md#logical-erd) · BE dự kiến apps/api/src/modules/intelligence/, Specialized trust/local-analysis boundary: exact existing or proposed path resolved at activation. Chưa mở DDL, HTTP mới hoặc code cho toàn feature.
<!-- END FEATURE CONTEXT -->

## Quyết định nghiệp vụ

- Chủ thể và quyền: Sender hoặc tác giả template có quyền sửa draft tương ứng và ai.analyze.
- Lệnh và dữ liệu: M15 · suggestFields(item, layoutRevision) trả FieldSuggestion theo trang và box chuẩn hóa.
- Chuyển trạng thái: Chỉ sau khi người dùng chọn và xác nhận, M07 hoặc M08 kiểm revision rồi ghi field. Nhiều signer giữ unassigned cho tới khi chọn.
- Từ chối: Bố cục cũ không tạo field, recipient không có quyền dùng công cụ.
- Cần chốt: Dung sai kiểm box với trang xoay và crop.

## Kịch bản nghiệp vụ

- **Phase:** P2. **Actor/permission:** SENDER hoặc template author có quyền draft.edit/template.edit và ai.analyze. **Giá trị:** phát hiện marker/tọa độ gần chữ ký, ngày ký, tên và field input để giảm drag thủ công.
- **Pre/Main/alt/exception:** chọn DOC/PDF DRAFT được phép, server render trang cố định + exact hash → phân tích text/geometry → proposal chứa page/normalized box/label/type/evidence/confidence → hiển thị overlay khác field thật → người dùng xem, tự gán recipient, chấp nhận/reject. Chỉnh draft mới → invalidate đề xuất stale; no marker/không đủ tin cậy → manual.
- **Post/security:** proposal chưa được user apply không có trong draft canonical; multiple signers không tự gán dựa tên; không được chạy trên signed/frozen document; accepted field được validator F07-03 kiểm. Tọa độ/phân loại là gợi ý, không có legal inference.
- **Liên hệ nghiệp vụ, gồm cả nhánh tùy chọn khi dùng:** F05-04, F07-01..03, F08-02, F15-01. Thứ tự triển khai theo hard dependency trong roadmap. Xem Screen và WF ở đầu technical-spec.


- **Nguồn:** [AI autoplacement ATB](https://support.docusign.com/s/document-item?_LANG=enus&bundleId=als1679428547895&language=en_US&topicId=con9cb38a9f-b3cf-4d22-9fcc-be7062897c18.html), [Fields and Properties](https://support.docusign.com/s/document-item?_LANG=enus&bundleId=pik1583277475390&language=en_US&rsc_301=&topicId=xgg1583277350154.html). DocuSign tài liệu này mô tả giới hạn English DOCX và signer field Signature/Date; hỗ trợ PDF tiếng Việt của TrustSign là đề xuất riêng phải benchmark, không tuyên bố đã đạt.

## Stable acceptance criteria
| AC ID | Kết quả cần quan sát | Phạm vi |
|---|---|---|
| AC-F15-06-01 | tài liệu có marker Signature/Date tạo đúng page/box trong viewport; hai signer để unassigned; chấp nhận mới thành field; sửa version làm stale; từ chối không ghi draft; recipient không truy cập tool. | P2 proposed |

## Backend logical implementation (activation-gated)

**Candidate flow only.** Freeze concrete schema/API and runtime limits after applicable slice gate; follow existing dependency order and [AI/RAG contract](../../system/ai-rag.md). All proofs NOT_RUN.

- **Propose:** sender/template author with draft.edit or template.edit + ai.analyze + exact draft/asset ACL, input current draft/version, target item/pages, expected layout revision. Resolve server-owned source bytes/geometry (page size, rotation, crop), native text/anchors; only mutable draft/template versions. Local AI output bounded proposed field kind/label/normalized box + page, marker span evidence/confidence; normalize geometry via existing F07 renderer, validate in visible page bounds; never include executable markup or infer assignee from detected names.
- **Apply/reject:** proposals tied to source hash + draft/layout revision; overlays candidate only, no field writes. Apply explicit selected IDs with user-specified permitted recipient role/slot and expected revision; owner F07/F08 revalidates field type/geometry/assignment/current ACL and draft editability in one CAS/transaction; all valid selected changes commit with audit or bounded validation failure, no partial hidden assignment. Reject leaves document unchanged. Any draft/source edit, send/freeze or revoke invalidates unaccepted proposals, no silent remap.
- **Data/API:** ephemeral or retained scoped proposal set with evidence/current revision only when needed by review; no AI field registry/table/worker fleet, no signing side effect. Return proposed fields distinctly from saved field DTO.
- **Tests:** AC-F15-06-01 synthetic Signature/Date markers and rotated page map valid coords; multi-signer proposal unassigned; applying valid candidate only creates actual field; stale edit/freeze/recipient access/out-of-page or wrong recipient denied, reject unchanged. NOT_RUN; benchmark PDF/Vietnamese separately from vendor English DOCX claim.

## Giao diện

<!-- BEGIN SCREEN CONTEXT -->
| Màn hình | Route | Operation thuộc vùng | Thiết kế |
| --- | --- | --- | --- |
| [Screen S17 · Field editor](../../screens/S17_field-editor/spec.md) | /w/:workspaceId/envelopes/:envelopeId/edit/fields | Chưa mở | NOT_DESIGNED |
| [Screen S21 · Template editor](../../screens/S21_template-editor/spec.md) | /w/:workspaceId/templates/:templateId/versions/:templateVersionId/edit | Chưa mở | NOT_DESIGNED |
<!-- END SCREEN CONTEXT -->

## Ca kiểm thử

### Kiểm chứng với dữ liệu giả lập · NOT_RUN

- TC-F15-06-01 → AC-F15-06-01. Dùng marker Signature trên trang xoay có hai signer. So viewport và DB draft chưa có field. Sửa layout trước accept, kiểm bị chặn và không ghi assignment.
