# F22-03 — Negotiation workspace, comment/redline và revision comparison

<!-- BEGIN FEATURE CONTEXT -->
Rank 135 · M22 Agreement Desk, CLM & Integrations · P2 · Slice S09 · [LOGICAL](../../system/implementation-status.md#design-readiness)

- Phụ thuộc F03-04, F05-04, F15-04, F22-01 · [gate](../../system/vertical-slices.md) P09 · [support](../../system/dependency-graph.md) —
- [BR](../../system/business-rules.md) BR-03, BR-32, BR-35, BR-36, BR-37, BR-40 · [Security](../../system/security-invariants.md) SEC-02, SEC-10, SEC-13, SEC-15 · [quyền](../../system/permissions.md) · [WF-57](../../flows/WF-57_agreement-desk.md)
- [Mô hình logic](../../system/domain-model.md#logical-erd) · BE dự kiến apps/api/src/modules/agreement-desk/. Chưa mở DDL, HTTP mới hoặc code cho toàn feature.
<!-- END FEATURE CONTEXT -->

## Quyết định nghiệp vụ

- Chủ thể và quyền: Reviewer chỉ comment hoặc sửa theo grant, khách không được xem thread nội bộ.
- Lệnh và dữ liệu: M22 · addComment ghim anchor của DraftReviewVersion. applyRevision dùng M05 tạo version mới.
- Chuyển trạng thái: CAS head đã review, giữ comment ở bản cũ và yêu cầu duyệt lại. Có thể làm thủ công trước gợi ý AI F15-08.
- Từ chối: Chặn redline cũ và mọi ghi đè bản đã ký.
- Cần chốt: Cách liên kết thread khi đoạn tham chiếu bị xóa ở revision kế.

## Kịch bản nghiệp vụ

- **Phase:** P2 sequential draft collaboration; P3 live collaborative DOCX/Word plugin adapter. **Actor/permission:** assigned REVIEWER/MEMBER with draft.read/comment/edit as granted, external invited reviewer scoped only request. **Giá trị:** thảo luận điều khoản, đề xuất version, chứng minh ai chỉnh gì trước khi chuyển ký.
- **Pre/Main/alt/exception:** open request draft vN → comment anchored page/paragraph/citation on vN → propose redline manually or F15-08 → editor checks expected version and accepts changes/rejects → create vN+1 and compare F15-04 → resolve thread/read-only history. Concurrent edit expected version mismatch → rebase/review or conflict, never overwrite. Imported agreed file unsupported editing → upload new file version instead.
- **Post/security:** no revision mutation after F06 freeze; approved request references exact version; revoke ACL for former reviewers; comments/negotiation/email fallback not signature evidence. Export controlled and audited.
- **Liên hệ nghiệp vụ, gồm cả nhánh tùy chọn khi dùng:** F22-01, F05-04, F15-04, F03-04; F15-08 optional. Thứ tự triển khai theo hard dependency trong roadmap. Xem Screen và WF ở đầu technical-spec.


- **Nguồn:** [Agreement Desk](https://www.docusign.com/products/agreement-desk), [CLM](https://www.docusign.com/products/clm), [Desk release notes](https://support.docusign.com/s/document-item?_LANG=enus&bundleId=map0d6a36b2-1d47-4d83-b448-2969e5748ab6&language=en_US&topicId=rsw1740519697083.html).

## Stable acceptance criteria
| AC ID | Kết quả cần quan sát | Phạm vi |
|---|---|---|
| AC-F22-03-01 | comment version anchor preserved; edit v1→v2 creates separate hash; stale redline conflict; recipient cannot read internal negotiation threads; final signed artifact untouched. | P2 proposed |

## Backend logical implementation (activation-gated)

**Logical owner/design candidate only.** Names below describe use cases, not frozen API paths, DB tables or verified source. Actual physical contract and scoped BE test plan frozen only at activation; current trust rules and existing AC IDs remain authoritative.

- `addComment` scoped reviewer/request actor with read/comment permission, bind immutable draft version hash + page/offset/anchor + message, validate anchor and safe text; thread resolve by authorized actor, history retained. `proposeRevision` editor with write scope, manual or F15-08 proposal bound exact vN; evaluate diff/anchor, no AI auto-apply.
- `applyRevision` human exact reviewed base/proposal, expected head revision; owner F05-04 creates separate immutable vN+1 artifact/hash and atomically CAS updates request head/link, prior approvals stale for NEW bytes only. Concurrent head mismatch 409, require rebase/review, no overwrite. Unsupported editor upload new approved file, not modify original. Freeze/terminal handoff blocks edit of signed envelope; recipient cannot see internal comments or prior drafts through assignment, revoke reviewer access immediate.
- Data reuse DocumentVersion/diff, request/comment anchor and proposal provenance, no real-time collaborative editing or CRDT for P2. P3 plugin only separate adapter.
- Tests AC-F22-03-01: comment stays v1 after v2, stale proposal fails, concurrent edit one head, internal threads denied recipient, final signed PDF digest unchanged. NOT_RUN. Official [Agreement Desk](https://www.docusign.com/products/agreement-desk) promotes review/redline incl Word; TrustSign sequential local collaboration, not plugin parity.

## Giao diện

<!-- BEGIN SCREEN CONTEXT -->
| Màn hình | Route | Operation thuộc vùng | Thiết kế |
| --- | --- | --- | --- |
| [Screen S65 · Request detail/negotiation](../../screens/S65_request-detail-negotiation/spec.md) | /w/:workspaceId/agreement-requests/:requestId | Chưa mở | NOT_DESIGNED |
| [Screen S13 · So sánh phiên bản](../../screens/S13_so-sanh-phien-ban/spec.md) | /w/:workspaceId/documents/:documentId/compare | Chưa mở | NOT_DESIGNED |
<!-- END SCREEN CONTEXT -->

## Ca kiểm thử

### Kiểm chứng với dữ liệu giả lập · NOT_RUN

- TC-F22-03-01 → AC-F22-03-01. Tạo comment v1 rồi áp hai thay đổi cùng base. So một head v2, thay đổi stale bị chặn, thread vẫn ở v1 và ẩn với recipient.
