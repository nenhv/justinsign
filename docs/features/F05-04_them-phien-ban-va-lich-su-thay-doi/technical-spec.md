# F05-04 — Thêm phiên bản và lịch sử thay đổi

<!-- BEGIN FEATURE CONTEXT -->
Rank 11 · M05 Document Management · P0 · Slice S03 · [DETAILED](../../system/implementation-status.md#design-readiness)

- Phụ thuộc F03-04, F05-01 · [gate](../../system/vertical-slices.md) P03 · [support](../../system/dependency-graph.md) —
- [BR](../../system/business-rules.md) BR-05, BR-06, BR05-01, BR05-02, BR05-03, BR06-01 · [Security](../../system/security-invariants.md) SEC-02, SEC-03, SEC-10, SEC-13 · [quyền](../../system/permissions.md) · [WF-05](../../flows/WF-05_upload-quan-tai-lieu-m05.md), [WF-19](../../flows/WF-19_ai-truoc-ky-m15-m16.md)
- [Mô hình logic](../../system/domain-model.md#logical-erd) · BE dự kiến apps/api/src/modules/documents/versions/. Chưa mở DDL, HTTP mới hoặc code cho toàn feature.
<!-- END FEATURE CONTEXT -->

## Quyết định nghiệp vụ

- Chủ thể và quyền: Chủ sở hữu hoặc người có DOC_EDIT trên Document đang hoạt động, kiểm lại sau staging.
- Lệnh và dữ liệu: M05 · `addDocumentVersion` nhận baseVersion, PDF mới, mã yêu cầu. Trả version, ordinal và digest đã công bố.
- Chuyển trạng thái: Xác minh như F05-01 rồi khóa Document, kiểm base và quyền, ghi version mới cùng CAS current và audit. M06 giữ nguyên version đã pin. M15/M16 chỉ xét index mới ở Slice S08.
- Từ chối: Hai yêu cầu khác nhau cùng base chỉ một bên được công bố. Thu hồi object thua sau khi xác nhận không có commit tham chiếu.
- Cần chốt: Cách xử lý PDF có digest trùng phiên bản hiện hành.

## Kịch bản nghiệp vụ

- Mô tả/giá trị: Quản lý revision nghiệp vụ của hợp đồng, giúp ký và RAG gắn đúng file.
- Actor/quyền: owner hoặc MEMBER/SENDER có DOC_EDIT. Pre: tồn tại doc không archive.
- Main: chọn Upload new version → kiểm định như F05-01 → tạo v(n+1) bất biến và đổi currentVersion → hiển thị list version, timestamp, uploader. Alt: chọn v cũ để xem/gửi ký trong draft mới; same bytes cảnh báo trùng, không bắt buộc sinh version. Exception: concurrent update dùng optimistic conflict/lock; object commit lỗi không trỏ currentVersion sai; file ký sẵn không sửa.
- Post: version history và hash vẫn truy cập theo ACL, envelope đã gửi giữ snapshot cũ, Slice S08 xét index phiên bản mới riêng, không là dependency triển khai Slice S03. BR05-01–03, BR06-01; security: giữ audit history, recheck ACL khi version thay, scan mới.
- Dep F05-01, F03-04 và phần hỗ trợ audit M14. Hồi quy với M06/M15/M16 ở slice tương ứng.

## Stable acceptance criteria
| AC ID | Kết quả cần quan sát | Phạm vi |
|---|---|---|
| AC-F05-04-01 | sau v2, v1 vẫn tải đúng hash; sent envelope v1 không chuyển v2; 2 upload đồng thời không ghi đè/race ordinal; AI không trả nội dung v2 khi query v1. | P0 slice; phase expanded AC review |

## Logical implementation context

### Intent and acceptance linkage
- Capability: Add immutable v(n+1) to existing document and advance current pointer.

### Decision logic and guard
Require live membership + DOC_EDIT and valid non-archived document; base version equals expected pointer; new PDF passes same ingestion gates F05-01. Identical bytes do not require duplicate version; chosen policy explicit at activation.

### Request, state and data flow
1. Resolve actor, authoritative resource version/state, permission and scope from server; validate inputs and relevant current policy (not UI authority).
2. Stage bytes durably then lock/CAS current version; write next immutable version, point current to it and audit atomically. Concurrent requests from same base one wins, loser re-evaluates; never overwrite historical object or mutate snapshot attached to sent envelope. Source DocumentVersion pointer advances independently of all envelope-item PDFRevision chains; signing or adding fields never updates the source version/pointer. Cleanup abandoned stages.
3. Version list shows chronological immutable identifiers/hash/uploader; stale client sees conflict and reload. Later AI parse caches keyed exact version/digest, not alias latest. No editor modifies signed PDF.
4. Failure path must not publish a transition or expose forbidden resource facts; show bounded safe result. Evaluate stale inputs explicitly. Verify exact state/effect inside relevant owner boundary.

### Failure/edge verification and user story
Two writes from same expected v1 produce one winning pointer, losing stage remains unreferenced until explicit reconcile/cleanup; prior v1 remains valid; failed DB commit does not advertise v2; v1 read same digest and previously pinned envelope source ID/hash and its R0 unchanged.


## Slice S03 activation and implementation sequence (proposed, NOT_RUN)
**Gate:** P03; **AC:** AC-F05-04-01. No implementation until prerequisite minimum capabilities and mandatory PoC evidence.

| Task | Target / observable result | Verification |
|---|---|---|
| F05-04-A | Inspect actual source, current scope/permissions, compare dependencies; record P03 proof and selected logical design. | Reconciled plan/paths, no future physical contracts. |
| F05-04-B | Add immutable v(n+1) to existing document and advance current pointer. Freeze only needed current-slice contracts and add owner guard/command. | Real positive and denial/validation test per technical spec. |
| F05-04-C | Implement transaction/state transitions and relevant integrations; validate fault/retry/revocation behavior without speculative infrastructure. | Two writes from same expected v1 produce one winning pointer, losing stage remains unreferenced until reconcile/cleanup; prior v1 remains valid; failed DB commit does not advertise v2; v1 read same digest and previously pinned envelope source ID/hash and its R0 unchanged. |
| F05-04-D | Wire only applicable approved UI/real API or worker boundary; demonstrate expected state/errors and update docs from actual code. | AC-F05-04-01; actual integration and browser/technical evidence, no mock completion. |

## Giao diện

<!-- BEGIN SCREEN CONTEXT -->
| Màn hình | Route | Operation thuộc vùng | Thiết kế |
| --- | --- | --- | --- |
| [Screen S12 · Chi tiết Document](../../screens/S12_chi-tiet-document/spec.md) | /w/:workspaceId/documents/:documentId | Chưa mở | NOT_DESIGNED |
<!-- END SCREEN CONTEXT -->

## Ca kiểm thử

### Kiểm chứng theo tình huống

TC-F05-04-01 → AC-F05-04-01 · NOT_RUN. A và B đều có quyền sửa. Cho hai PDF khác nhau qua readback từ cùng v1 rồi đồng thời commit. API báo một conflict, DB chỉ thêm v2 của bên thắng. Đọc lại cả hai version để đối chiếu digest. Retry mã thắng không tạo v3.
