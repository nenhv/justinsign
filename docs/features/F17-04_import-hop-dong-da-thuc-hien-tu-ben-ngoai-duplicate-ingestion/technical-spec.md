# F17-04 — Import hợp đồng đã thực hiện từ bên ngoài, duplicate & ingestion jobs

<!-- BEGIN FEATURE CONTEXT -->
Rank 75 · M17 Agreement Management · P1 · Slice S09 · [LOGICAL](../../system/implementation-status.md#design-readiness)

- Phụ thuộc F05-01, F05-04, F13-01, F15-01, F17-01 · [gate](../../system/vertical-slices.md) P09 · [support](../../system/dependency-graph.md) —
- [BR](../../system/business-rules.md) BR-19, BR-23, BR-36, BR-38, BR-AGR-01, BR-AGR-02 · [Security](../../system/security-invariants.md) SEC-02, SEC-10, SEC-13 · [quyền](../../system/permissions.md) · [WF-52](../../flows/WF-52_legacy-agreement-ingestion.md)
- [Mô hình logic](../../system/domain-model.md#logical-erd) · BE dự kiến apps/api/src/modules/agreement/. Chưa mở DDL, HTTP mới hoặc code cho toàn feature.
<!-- END FEATURE CONTEXT -->

## Quyết định nghiệp vụ

- Chủ thể và quyền: Thành viên agreement.import và doc.write có quyền trên từng file đích.
- Lệnh và dữ liệu: M17 · ingestAgreements(items) trả kết quả từng item và nguồn ngoài của AgreementRecord.
- Chuyển trạng thái: M05 kiểm file và giữ bản gốc. Đối soát digest trong phạm vi được đọc, M13 xác minh riêng khi phù hợp.
- Từ chối: Không tự đánh dấu SIGNED hay coi duplicate khác tenant là hit.
- Cần chốt: Chính sách liên kết hai nguồn ngoài cùng digest.

## Kịch bản nghiệp vụ

- **Phase:** P1 (local upload + basic dedupe), P2 batch. **Actor/permission:** MEMBER agreement.import + doc.write; bulk capability riêng. **Giá trị:** đưa kho lịch sử về một nơi, phân biệt nguồn và không tạo lại chữ ký.
- **Pre/Main/alt/exception:** chọn file/native PDF hoặc scan theo parser capability → quarantine/safe ingest → hash exact dedup chỉ within allowed scope → candidate AgreementRecord loại EXTERNAL_INGESTED và original filename/source/time → independent verify status nếu có → user xác nhận record/import, optional F15-03. Nếu signed file khác format unsupported/corrupt → giữ nguyên quarantine/report unknown; duplicate existing authorized hiển thị skipped; file khác tenant không lộ duplicate.
- **Post/security:** không sửa bytes, không biến import thành COMPLETED của M09; no upload untrusted file to cloud AI; external signature validity là verdict độc lập, không gán “TrustSign signed”. Per-item job progress, cancel/retry idempotent, limits.
- **Liên hệ nghiệp vụ, gồm cả nhánh tùy chọn khi dùng:** F05-01, F05-04, F13-01/02, F17-01, F15-01 optional. Thứ tự triển khai theo hard dependency trong roadmap. Xem Screen và WF ở đầu technical-spec.


- **Nguồn:** [Agreement Uploads and Ingestion](https://support.docusign.com/s/document-item?bundleId=pqz1702943441912&language=en_US&topicId=rrs1712255668350.html).

## Stable acceptance criteria
| AC ID | Kết quả cần quan sát | Phạm vi |
|---|---|---|
| AC-F17-04-01 | import exact same authorized file lần hai chỉ skip/reference; imported unsigned không hiện signed; verified signed bytes hash không đổi; batch item failure không hủy thành công item khác. | P1 proposed |

## Backend logical implementation (activation-gated)

**Candidate flow only.** Freeze concrete schema/API and runtime limits after applicable slice gate; follow existing dependency order and [AI/RAG contract](../../system/ai-rag.md). All proofs NOT_RUN.

- **Ingest:** live MEMBER agreement.import + doc.write in selected workspace, authorized upload or chosen safe local files, input bounded formats/pages/bytes and per-item idempotency, optional user-described original source. Reuse F05 immutable ingest/quarantine/private storage; compute trusted digest while validating, not client hash. Check exact dedup only against currently authorized records in same workspace; do not disclose hidden identical file across tenant/scope.
- **Process:** native/supported scan path reuses parser only if eligible; preserve bytes and source/time provenance. Separate F13 verification report if supported, explicit unsupported/unsigned verdict otherwise; external source NOT M09 COMPLETED, never re-sign/generated local signature. Candidate imported agreement EXTERNAL_INGESTED only after safe ingest and explicit user confirmation under current ACL; per-item fence/idempotency + transaction commits metadata/ref/audit, storage publication coordinated by F05. Corrupt/unsupported file quarantined per policy, no active agreement; retry isolated failed item, cancel only pending work.
- **Data:** no duplicate PDF or new ingestion engine; existing document/version bytes, minimal external reference/provenance and existing job/item statuses. P1 bounded single import, P2 batch only when activated; optional AI derivative on authorized data profile later.
- **Tests:** AC-F17-04-01 same authorized file retry/reference only, hidden duplicate indistinguishable; imported unsigned not signed/completed, valid external signed file unchanged hash and separately verified; P2 batch one failure preserves success, stale confirmation/revoke denies. NOT_RUN.

Product reference: [Agreement Manager concepts](https://developers-p.docusign.com/docs/agreement-manager-api/concepts/) (completed and uploaded documents, human-reviewed metadata); TrustSign preserves distinct local/external completion.

## Giao diện

<!-- BEGIN SCREEN CONTEXT -->
| Màn hình | Route | Operation thuộc vùng | Thiết kế |
| --- | --- | --- | --- |
| [Screen S62 · Import/party/hierarchy/sets](../../screens/S62_import-party-hierarchy-sets/spec.md) | /w/:workspaceId/agreements/organization | Chưa mở | NOT_DESIGNED |
| [Screen S11 · Kho tài liệu](../../screens/S11_kho-tai-lieu/spec.md) | /w/:workspaceId/documents | Chưa mở | NOT_DESIGNED |
<!-- END SCREEN CONTEXT -->

## Ca kiểm thử

### Kiểm chứng với dữ liệu giả lập · NOT_RUN

- TC-F17-04-01 → AC-F17-04-01. Nhập lại một PDF unsigned cùng file hỏng trong batch. So bản đầu chỉ được tham chiếu, không gắn SIGNED, không đổi hash khi item khác lỗi.
