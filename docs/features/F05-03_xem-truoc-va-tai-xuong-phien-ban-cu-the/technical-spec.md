# F05-03 — Xem trước và tải xuống phiên bản cụ thể

<!-- BEGIN FEATURE CONTEXT -->
Rank 10 · M05 Document Management · P0 · Slice S03 · [DETAILED](../../system/implementation-status.md#design-readiness)

- Phụ thuộc F03-04, F05-01 · [gate](../../system/vertical-slices.md) P03 · [support](../../system/dependency-graph.md) —
- [BR](../../system/business-rules.md) BR-03, BR-05, BR05-02, BR05-03 · [Security](../../system/security-invariants.md) SEC-02, SEC-03, SEC-10, SEC-13 · [quyền](../../system/permissions.md) · [WF-05](../../flows/WF-05_upload-quan-tai-lieu-m05.md), [WF-28](../../flows/WF-28_dashboard-quyen-truy-cap-va-tim-kiem-m03-m04-m05-m17.md)
- [Mô hình logic](../../system/domain-model.md#logical-erd) · BE dự kiến apps/api/src/modules/documents/read/. Chưa mở DDL, HTTP mới hoặc code cho toàn feature.
<!-- END FEATURE CONTEXT -->

## Quyết định nghiệp vụ

- Chủ thể và quyền: DOC_READ để xem, DOC_DOWNLOAD riêng cho tải. Assignment recipient không cấp quyền dùng kho này.
- Lệnh và dữ liệu: M05 · `getDocumentVersion` nhận document, version và chế độ đọc. Trả metadata và luồng byte đúng digest, không trả storage key.
- Chuyển trạng thái: Đọc DocumentVersion AVAILABLE theo workspace và parent, xác minh digest/length và kiểm lại quyền trước cấp byte. Không có chuyển trạng thái phiên bản hay khóa ghi xuyên I/O.
- Từ chối: Object v1 mất khi v2 còn tốt vẫn báo lỗi v1. Không thay bằng bản hiện hành hoặc ghi nhận đã đọc.
- Cần chốt: Cách kiểm integrity trước stream và thời hạn handle được kiểm soát ở P03.

## Kịch bản nghiệp vụ

- Mô tả/giá trị: Đọc tài liệu đúng nội dung đã upload hoặc bản immutable đã chọn.
- Actor/quyền: MEMBER/SENDER DOC_READ, DOC_DOWNLOAD tương ứng; recipient không dùng thư viện, xem qua portal. Pre: version AVAILABLE & ACL.
- Main: mở DocumentVersion detail → hiển thị thumbnail/viewer/label version, pages, download khi permitted. Alt: bản PDF ký xong xem qua liên kết envelope result có quyền, phân biệt v1 và bản signed. Exception: parse/viewer fail → thông báo, thử reload; object không còn → không cấp download broken link, báo failed; permission revoked → đóng truy cập.
- Post: không đổi bytes; log download theo policy. BR05-02–03; security: authenticated scoped URL ngắn hạn, recheck quyền, safe rendering; tránh mở active PDF nội bộ.
- Dep F05-01, M03. [Vùng UI](#giao-diện).

## Stable acceptance criteria
| AC ID | Kết quả cần quan sát | Phạm vi |
|---|---|---|
| AC-F05-03-01 | tải v2 khớp checksum v2, không trả v1; người chỉ READ không lấy endpoint download nếu không có quyền; link khác tenant bị từ chối; viewer lỗi không giả báo đã đọc. | P0 slice; phase expanded AC review |

## Logical implementation context

### Intent and acceptance linkage
- Capability: Preview or download exact available version.

### Decision logic and guard
Resolve version ID + document/workspace live scope; require read and separate download policy; AVAILABLE object, digest and stored length must match expected. Recipient portal uses bound snapshot, not this repository endpoint.

### Request, state and data flow
1. Resolve actor, authoritative resource version/state, permission and scope from server; validate inputs and relevant current policy (not UI authority).
2. Read immutable bytes, never edit/transcode in place. Private authorized stream or time-limited scoped delivery tested in P03; no indefinite public URL. Do not substitute current/latest object when requested version missing. Render sandboxed PDF with bounded resource use.
3. Version label and original/signed artifact provenance unambiguous. Parse/render error may allow authorized download if original valid; corrupt/missing object denies unavailable artifact, not alternate bytes. Revoke closes fresh access.
4. Failure path must not publish a transition or expose forbidden resource facts; show bounded safe result. Evaluate stale inputs explicitly. Verify exact state/effect inside relevant owner boundary.

### Failure/edge verification and user story
Request v1 after v2 exists, digest matches v1; object missing/mismatch not served as latest; wrong tenant and revoked grant deny; PDF viewer cannot execute embedded content.


## Slice S03 activation and implementation sequence (proposed, NOT_RUN)
**Gate:** P03; **AC:** AC-F05-03-01. No implementation until prerequisite minimum capabilities and mandatory PoC evidence.

| Task | Target / observable result | Verification |
|---|---|---|
| F05-03-A | Inspect actual source, current scope/permissions, compare dependencies; record P03 proof and selected logical design. | Reconciled plan/paths, no future physical contracts. |
| F05-03-B | Preview or download exact available version. Freeze only needed current-slice contracts and add owner guard/command. | Real positive and denial/validation test per technical spec. |
| F05-03-C | Implement transaction/state transitions and relevant integrations; validate fault/retry/revocation behavior without speculative infrastructure. | Request v1 after v2 exists, digest matches v1; object missing/mismatch not served as latest; wrong tenant and revoked grant deny; PDF viewer cannot execute embedded content. |
| F05-03-D | Wire only applicable approved UI/real API or worker boundary; demonstrate expected state/errors and update docs from actual code. | AC-F05-03-01; actual integration and browser/technical evidence, no mock completion. |

## Giao diện

<!-- BEGIN SCREEN CONTEXT -->
| Màn hình | Route | Operation thuộc vùng | Thiết kế |
| --- | --- | --- | --- |
| [Screen S12 · Chi tiết Document](../../screens/S12_chi-tiet-document/spec.md) | /w/:workspaceId/documents/:documentId | Chưa mở | NOT_DESIGNED |
<!-- END SCREEN CONTEXT -->

## Ca kiểm thử

### Kiểm chứng theo tình huống

TC-F05-03-01 → AC-F05-03-01 · NOT_RUN. Với v1 và v2 có digest khác, B có READ, A có cả tải. Đọc v1 bằng B và thử tải bằng B, tải v1 bằng A. Đối chiếu HTTP và digest, chỉ A tải được, không trả v2. Mô phỏng v1 mất ở kho test, không nhận byte thay thế.
