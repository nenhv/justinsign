# F17-07 — Worksheets phân tích danh mục hợp đồng (AI generated columns)

<!-- BEGIN FEATURE CONTEXT -->
Rank 112 · M17 Agreement Management · P2 · Slice S09 · [LOGICAL](../../system/implementation-status.md#design-readiness)

- Phụ thuộc F15-05, F16-04, F17-01, F17-06 · [gate](../../system/vertical-slices.md) P09 · [support](../../system/dependency-graph.md) —
- [BR](../../system/business-rules.md) BR-19, BR-23, BR-36, BR-38, BR-AGR-01, BR-AGR-02 · [Security](../../system/security-invariants.md) SEC-02, SEC-10, SEC-13 · [quyền](../../system/permissions.md) · [WF-54](../../flows/WF-54_worksheet-report-portfolio.md)
- [Mô hình logic](../../system/domain-model.md#logical-erd) · BE dự kiến apps/api/src/modules/agreement/. Chưa mở DDL, HTTP mới hoặc code cho toàn feature.
<!-- END FEATURE CONTEXT -->

## Quyết định nghiệp vụ

- Chủ thể và quyền: Người lập Worksheet cần quyền từng record và xác nhận schema cột.
- Lệnh và dữ liệu: M17 · buildWorksheet(setRef, schemaVersion) trả ô gắn nguồn và độ chắc chắn.
- Chuyển trạng thái: Đóng băng cột theo revision, dữ liệu AI là đề xuất. Kiểm ACL lại trước chia sẻ và xuất.
- Từ chối: Không tính lại ngầm cột cũ, không cho giá trị CSV chạy thành công thức.
- Cần chốt: Giới hạn số hàng và cột cho mỗi lần tính.

## Kịch bản nghiệp vụ

- **Phase:** P2 bounded, không hứa hàng nghìn hồ sơ. **Actor/permission:** MEMBER agreement.worksheet.create/read/share được ACL từng record. **Giá trị:** bảng so sánh clause, tiền, notice dates trên nhiều agreements, từng ô có nguồn.
- **Pre/Main/alt/exception:** chọn set/snapshots ≤ configured N → tạo worksheet blank hoặc ask AI suggest schema column → reviewer xác nhận cột typed/version → job extraction scoped từng row/cell → candidate/UNKNOWN + citation → review/filter/export. Retry cell riêng; permission/revision/schema change → stale/restrict; bulk job bounded.
- **Post/security:** worksheet là derivative, không sửa metadata canonical/contract; custom extraction F15-05 là schema reusable khác worksheet-only columns. Export kiểm ACL lại theo từng cell/record, stable manifest+source; shared worksheet không mở rộng ACL.
- **Liên hệ nghiệp vụ, gồm cả nhánh tùy chọn khi dùng:** F17-01, F17-06, F15-05, F16-04. Thứ tự triển khai theo hard dependency trong roadmap. Xem Screen và WF ở đầu technical-spec.


- **Nguồn:** [Worksheets for Agreement Manager](https://support.docusign.com/s/document-item?_LANG=enus&bundleId=map2682ec9e-5c2d-467b-ab4a-aace25e0d24b&language=en_US&topicId=con0114bdd3-186b-4f48-8198-2bad87774b7e.html), [Worksheet functionality](https://support.docusign.com/s/document-item?_LANG=enus&bundleId=map2682ec9e-5c2d-467b-ab4a-aace25e0d24b&language=en_US&topicId=con5c92c227-d8fd-4c25-b131-57c5048f8b6b.html).

## Stable acceptance criteria
| AC ID | Kết quả cần quan sát | Phạm vi |
|---|---|---|
| AC-F17-07-01 | chọn A & B với mốc khác hiện đúng mỗi cột và citation đúng file/page; ACL B revoke → row/cell mất khỏi report/export; schema v2 không silently recalculate v1; CSV injection escaped. | P2 proposed |

## Backend logical implementation (activation-gated)

**Candidate flow only.** Freeze concrete schema/API and runtime limits after applicable slice gate; follow existing dependency order and [AI/RAG contract](../../system/ai-rag.md). All proofs NOT_RUN.

- **Worksheet command:** agreement.worksheet.create/read/share plus per-record ACL, select finite authorized set/snapshot manifest and bounded columns (standard confirmed attributes or worksheet-local extraction definitions), row/column quota. AI may suggest column names/types/instructions, human explicitly confirms schema version; validate types/options/units and disallow executable formulas/tools. Keep reusable custom field F15-05 separate; no canonical metadata update.
- **Fill/review:** bounded local jobs per selected row/cell under exact record/version, worksheet schema, model/config, fence and scoped access. Use standard fields directly; AI cell candidate typed value/UNKNOWN, per-cell source cite and confidence, no cross-row citation; retry cells independently with retained successful cells. Reviewer confirmation/rejection/manual value separate provenance with worksheet revision CAS. Schema v2 explicit new/recompute, no silent recalculation of v1.
- **Read/share/export:** recheck ACL to every row before render/filter/count/export; hide revoked row and cells even in saved worksheet, sharing worksheet doesn't grant agreement read. Export CSV only from current authorized snapshot, escape spreadsheet formula-prefix injection and audit; no external BI/export connector implicitly. Minimal worksheet definition + cell results/reviews and existing job/provenance, no data warehouse.
- **Tests:** AC-F17-07-01 A/B different dates each correct citation, revoke B hides cells and export row; schema v2 doesn't replace v1, stale cell result/unauthorized editor denied, formula-like text escaped. NOT_RUN.

Product reference: [Worksheets](https://support.docusign.com/s/document-item?bundleId=map2682ec9e-5c2d-467b-ab4a-aace25e0d24b&language=en_US&topicId=con0114bdd3-186b-4f48-8198-2bad87774b7e.html) (scoped worksheet columns/citations distinct from general BI); do not copy vendor quotas.

## Giao diện

<!-- BEGIN SCREEN CONTEXT -->
| Màn hình | Route | Operation thuộc vùng | Thiết kế |
| --- | --- | --- | --- |
| [Screen S63 · Worksheets, portfolio reports & calendar](../../screens/S63_worksheets-portfolio-reports-calendar/spec.md) | /w/:workspaceId/agreements/insights | Chưa mở | NOT_DESIGNED |
<!-- END SCREEN CONTEXT -->

## Ca kiểm thử

### Kiểm chứng với dữ liệu giả lập · NOT_RUN

- TC-F17-07-01 → AC-F17-07-01. Tạo hai ô dẫn hai bản khác nhau. Rút quyền B trước export, kiểm không còn hàng B, cột v1 không bị v2 ghi đè và ô bắt đầu bằng dấu bằng là text.
