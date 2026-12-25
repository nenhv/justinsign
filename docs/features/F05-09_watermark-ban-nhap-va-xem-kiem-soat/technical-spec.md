# F05-09 — Watermark bản nháp và xem kiểm soát

<!-- BEGIN FEATURE CONTEXT -->
Rank 53 · M05 Document Management · P1 · Slice S09 · [LOGICAL](../../system/implementation-status.md#design-readiness)

- Phụ thuộc F05-03, F06-04, F09-04, F12-02 · [gate](../../system/vertical-slices.md) P09 · [support](../../system/dependency-graph.md) —
- [BR](../../system/business-rules.md) BR-03, BR-05, BR-25, BR-38 · [Security](../../system/security-invariants.md) SEC-02, SEC-03, SEC-10, SEC-13 · [quyền](../../system/permissions.md) · [WF-06](../../flows/WF-06_tao-envelope-nhieu-tai-lieu-m06.md), [WF-09](../../flows/WF-09_ky-mot-nguoi-m09m12.md)
- [Mô hình logic](../../system/domain-model.md#logical-erd) · BE dự kiến apps/api/src/modules/documents/. Chưa mở DDL, HTTP mới hoặc code cho toàn feature.
<!-- END FEATURE CONTEXT -->

## Quyết định nghiệp vụ

- Chủ thể và quyền: Người gửi có quyền preview hoặc recipient đúng item và grant còn hiệu lực.
- Lệnh và dữ liệu: M05 · `previewWatermark` nhận source version và chế độ. Overlay UI không cần API mới, bản xuất riêng luôn mang nhãn UNSIGNED.
- Chuyển trạng thái: Giữ nguyên nguồn. Nếu xuất derivative thì tách digest, giới hạn trang và kiểm quyền lại trước khi cấp bản xem.
- Từ chối: Không chèn watermark vào PDF đã ký hoặc đưa derivative vào pipeline ký.
- Cần chốt: Có cho phép tải derivative hay chỉ hiển thị overlay.

## Kịch bản nghiệp vụ

- Phase: P1. Actor: SENDER, authorized recipient.
- Main: preview bản chưa hoàn thành với watermark draft, hoặc xuất preview derivative đánh dấu UNSIGNED rõ (nếu policy cho phép); alt final download original bytes không watermark; exc yêu cầu watermark trực tiếp lên bản đã ký bị từ chối.
- Perm/security: preview derivative tách origin và không là ký số; không leak hidden pages/text, không tự xóa watermark trên chứng cứ.
- Dependencies: F05-03, F06-04, F09-04, F12-02. Screen: S12, S17, S18, S23. Workflow: WF-06, WF-09.


- Source: DS-E (watermark), DS-DOCGET.

## Stable acceptance criteria
| AC ID | Kết quả cần quan sát | Phạm vi |
|---|---|---|
| AC-F05-09-01 | watermark preview không đổi snapshot hash; download final byte identical; derivative không được báo ký hợp lệ thay original. | P1 proposed |

## Backend logical implementation (activation-gated)

1. **Preview selection.** Authorized sender/recipient requests exact document/version and preview mode; resolve canonical object/snapshot, recipient visibility and field state before rendering. A visual DRAFT/UNSIGNED watermark overlay in permitted preview is UI-only if no downloadable derivative required; do not create fake watermark API. Show policy-mandated warning unambiguously, never as certificate.
2. **Controlled derivative (if activated).** Render only authorized pages/content, watermark as distinct bytes with own digest/type and explicit UNSIGNED metadata; sandbox render, no hidden pages/text/layers leak. Stage private temporary artifact outside DB tx; recheck live ACL/version at publication/read. Derivative never fed to signing/verification as original or substitutes final PDF; signed final download returns exact immutable original bytes per ACL, not re-rendered.
3. **Data/edge.** No schema for ephemeral UI overlay; optional temporary derived artifact reference with TTL only if needed, not new canonical DocumentVersion. Reject attempts to change signed original, stale snapshot, foreign recipient, unsupported content; fail closed on ambiguous visibility, never strip watermark from evidence. Reuse F05-03/F06-04 exact digest and authorization.
4. **AC-F05-09-01 fixture (NOT_RUN).** Watermark draft preview shows explicit status without original/snapshot digest change; unauthorized hidden pages absent; final downloaded bytes match stored signed hash; derivative verification must not falsely report valid original.
Product reference: [DocuSign document retrieval/watermark](https://developers.docusign.com/docs/esign-rest-api/reference/envelopes/envelopedocuments/get/).

## Giao diện

<!-- BEGIN SCREEN CONTEXT -->
| Màn hình | Route | Operation thuộc vùng | Thiết kế |
| --- | --- | --- | --- |
| [Screen S12 · Chi tiết Document](../../screens/S12_chi-tiet-document/spec.md) | /w/:workspaceId/documents/:documentId | Chưa mở | NOT_DESIGNED |
| [Screen S17 · Field editor](../../screens/S17_field-editor/spec.md) | /w/:workspaceId/envelopes/:envelopeId/edit/fields | Chưa mở | NOT_DESIGNED |
| [Screen S18 · Review & send](../../screens/S18_review-send/spec.md) | /w/:workspaceId/envelopes/:envelopeId/review | Chưa mở | NOT_DESIGNED |
| [Screen S23 · Signing/approval portal](../../screens/S23_signing-approval-portal/spec.md) | /sign/:assignmentId/review | Chưa mở | NOT_DESIGNED |
<!-- END SCREEN CONTEXT -->

## Ca kiểm thử

### Kiểm chứng theo tình huống

TC-F05-09-01 → AC-F05-09-01 · NOT_RUN. Tạo preview cho người chỉ thấy item A cạnh item B. So text và ảnh preview không chứa B. So hash trước/sau trên kho, bản cuối tải được theo quyền phải khớp nguồn đã ký.
