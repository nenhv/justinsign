# F15-05 — Schema trích xuất trường tùy chỉnh và batch reprocess

<!-- BEGIN FEATURE CONTEXT -->
Rank 104 · M15 Document Intelligence · P2 · Slice S09 · [LOGICAL](../../system/implementation-status.md#design-readiness)

- Phụ thuộc F03-04, F15-01, F15-02, F15-03, F17-01 · [gate](../../system/vertical-slices.md) P09 · [support](../../system/dependency-graph.md) —
- [BR](../../system/business-rules.md) BR-19, BR-20, BR-21, BR-39, BR-42, BR-AI-01, BR-AI-02, BR-AI-03, BR-AI-04, BR-AI-05, BR-AI-06, BR-AI-07, BR-AI-08 · [Security](../../system/security-invariants.md) SEC-02, SEC-03, SEC-12, SEC-13 · [quyền](../../system/permissions.md) · [WF-50](../../flows/WF-50_ai-extraction-field-suggestions-playbook-review.md)
- [Mô hình logic](../../system/domain-model.md#logical-erd) · BE dự kiến apps/api/src/modules/intelligence/, Specialized trust/local-analysis boundary: exact existing or proposed path resolved at activation. Chưa mở DDL, HTTP mới hoặc code cho toàn feature.
<!-- END FEATURE CONTEXT -->

## Quyết định nghiệp vụ

- Chủ thể và quyền: Người quản schema phải có thêm quyền tác vụ trên từng hợp đồng khi chạy lại.
- Lệnh và dữ liệu: M15 · reprocessBatch(schemaVersion, sourceRefs) trả kết quả từng ExtractionRun.
- Chuyển trạng thái: Đóng băng schema đã publish. Mỗi version tạo candidate riêng, giữ quyết định đã duyệt qua lần chạy sau.
- Từ chối: Không tiết lộ số hit khi ACL đổi hoặc lấy giá trị v1 lấp trường v2 còn thiếu.
- Cần chốt: Hạn mức batch và số lần retry từng nguồn.

## Kịch bản nghiệp vụ

- **Phase:** P2. **Actor/permission:** authorized MEMBER/ORG_ADMIN có ai.schema.manage và ai.metadata.review trên từng tài liệu. **Giá trị:** cấu hình field text/number/date/select, kiểu đơn vị, mô tả/đoạn tham chiếu để tìm dữ liệu hợp đồng phù hợp từng tổ chức.
- **Pre/Main/alt/exception:** tạo schema DRAFT → validate kiểu, size/prompt no tool → version publish → replay mẫu synthetic → chạy bounded job trên snapshots đã chọn. Reviewer xác nhận giá trị có nguồn hoặc UNKNOWN; manual value có provenance khác AI. Job lỗi/mơ hồ timeout → PARTIAL/FAILED, retry riêng; quyền mất → loại output. Không auto reprocess toàn lịch sử.
- **Post/security:** extraction candidate gắn schemaVersion+model+exact hash/page/evidence; accepted values cũ bất biến theo artifact, schema mới tạo bản mới; OCR chưa có text đủ thì abstain, no write PDF. ACL trước dispatch, retrieve, render/export.
- **Liên hệ nghiệp vụ, gồm cả nhánh tùy chọn khi dùng:** F15-01, F15-03, F03-04; OCR F15-02 optional; F17-01 repository. Thứ tự triển khai theo hard dependency trong roadmap. Xem Screen và WF ở đầu technical-spec.


- **Nguồn:** [Custom Field Extractions](https://support.docusign.com/s/document-item?_LANG=enus&bundleId=msb1736279079453&language=en_US&topicId=condece8d7e-2da8-4e5f-8ba4-3f0175c2a625.html), [Agreement Manager](https://www.docusign.com/products/platform/agreement-manager).

## Stable acceptance criteria
| AC ID | Kết quả cần quan sát | Phạm vi |
|---|---|---|
| AC-F15-05-01 | schema v1/VND, v2/tiền tệ khác không ghi đè dữ liệu confirmed; field phí trên p2=15 triệu trả citation đúng hash; document thiếu field trả UNKNOWN; user thiếu ACL không chạy batch hay nhận số hit. | P2 proposed |

## Backend logical implementation (activation-gated)

**Candidate flow only.** Freeze concrete schema/API and runtime limits after applicable slice gate; follow existing dependency order and [AI/RAG contract](../../system/ai-rag.md). All proofs NOT_RUN.

- **Schema owner:** create/update DRAFT extraction definition with stable field keys, bounded label/instruction, type text/number/date/select, allowed unit/options, required flags; ai.schema.manage, tenant scope, expected revision; reject duplicate keys, malformed types/options and instructions interpreted as tools. Publish immutable version after validation and representative synthetic replay; later edits create new version. Archived schema not accepted for new run.
- **Run:** explicit finite set of eligible source snapshots + schema version; owner with ACL+ai.analyze and permitted reviewer context per item. Validate exact source hash and extraction availability; pin schema config, model/version, source manifest; use existing bounded AI job, item-level retry/idempotency by command + source/schema, isolate per-item failure. Missing/ambiguous/unsupported output → UNKNOWN or PARTIAL; strict typed value and citation allowlist checked by Core. Do not use batch query as count oracle for hidden resources.
- **Review/persist:** reviewer ai.metadata.review + read exact source, expected candidate/source revision accepts/edits/rejects; atomic reviewed metadata update/audit retaining original candidate values/citations. Manual values tagged separate provenance; old confirmed schema v1 not replaced by reprocessing v2; signed bytes never touched. Publish/serve/export rechecks ACL and revision. Minimal logical schema versions, candidate/reviewed value records and reused job evidence, no generalized dynamic SQL columns or external extraction store.
- **Tests:** AC-F15-05-01 synthetic VND schema v1 vs currency-specific v2 preserves v1 confirmation; 15 million p2 exact citation; missing value UNKNOWN; unauthorized item/tenant, revoke during batch, stale reviewer CAS, invalid schema/type and timeout cannot publish. NOT_RUN.

## Giao diện

<!-- BEGIN SCREEN CONTEXT -->
| Màn hình | Route | Operation thuộc vùng | Thiết kế |
| --- | --- | --- | --- |
| [Screen S60 · Extraction schemas & review](../../screens/S60_extraction-schemas-review/spec.md) | /w/:workspaceId/intelligence/extraction-schemas | Chưa mở | NOT_DESIGNED |
<!-- END SCREEN CONTEXT -->

## Ca kiểm thử

### Kiểm chứng với dữ liệu giả lập · NOT_RUN

- TC-F15-05-01 → AC-F15-05-01. Chạy schema v2 đổi đơn vị cho bản có trường v1 đã confirm. So kho review giữ quyết định cũ và candidate mới tách biệt. Thu hồi quyền trước đọc batch, không lộ count.
