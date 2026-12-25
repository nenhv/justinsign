# F17-08 — Portfolio dashboards, saved reports và CSV/export có quyền

<!-- BEGIN FEATURE CONTEXT -->
Rank 113 · M17 Agreement Management · P2 · Slice S09 · [LOGICAL](../../system/implementation-status.md#design-readiness)

- Phụ thuộc F03-04, F15-03, F17-01 · [gate](../../system/vertical-slices.md) P09 · [support](../../system/dependency-graph.md) —
- [BR](../../system/business-rules.md) BR-19, BR-23, BR-36, BR-38, BR-AGR-01, BR-AGR-02 · [Security](../../system/security-invariants.md) SEC-02, SEC-10, SEC-13 · [quyền](../../system/permissions.md) · [WF-54](../../flows/WF-54_worksheet-report-portfolio.md)
- [Mô hình logic](../../system/domain-model.md#logical-erd) · BE dự kiến apps/api/src/modules/agreement/. Chưa mở DDL, HTTP mới hoặc code cho toàn feature.
<!-- END FEATURE CONTEXT -->

## Quyết định nghiệp vụ

- Chủ thể và quyền: Người có quyền đọc báo cáo cần quyền xuất và ACL khi tải.
- Lệnh và dữ liệu: M17 · aggregatePortfolio(dimensions, filters) nhóm MetadataFact đã xác nhận theo đơn vị.
- Chuyển trạng thái: Tính trên tập được đọc, phân nhóm tiền tệ, tách UNKNOWN, ghi audit xuất.
- Từ chối: Không gộp số khác tiền tệ hoặc tính ngày chưa biết là quá hạn.
- Cần chốt: Thời hạn tải export và ngưỡng ẩn nhóm quá nhỏ.

## Kịch bản nghiệp vụ

- **Phase:** P2. **Actor/permission:** MEMBER agreement.report.read/export theo scope. **Giá trị:** visibility số agreement theo loại, ngày đáo hạn, chủ sở hữu, báo cáo metadata và nghĩa vụ; khác worksheet ad hoc.
- **Pre/Main/alt/exception:** chọn filter/date range/dimensions allowed → tính aggregate từ authorized records + confirmed attributes/UNKNOWN bucket → save report spec → preview/chart/table → explicit authorized export; optional scheduled alert only via F17-09. No records → empty; missing field label unknown; ACL đổi giữa query/export → abort/re-run.
- **Post/security:** aggregate trước count có ACL; không cộng các đơn vị tiền khác nhau sai; PII redacted/export protected, not evidence validity. Không publish metrics giả chưa chạy.
- **Liên hệ nghiệp vụ, gồm cả nhánh tùy chọn khi dùng:** F17-01/02/03/06, F15-03, F03-04. Thứ tự triển khai theo hard dependency trong roadmap. Xem Screen và WF ở đầu technical-spec.


- **Nguồn:** [Agreement Manager](https://www.docusign.com/products/platform/agreement-manager), [Agreement List Table](https://support.docusign.com/s/document-item?_LANG=esxm&bundleId=msb1736279079453&language=en_US&topicId=yjz1702945473104.html).

## Stable acceptance criteria
| AC ID | Kết quả cần quan sát | Phạm vi |
|---|---|---|
| AC-F17-08-01 | 3 approved records 1 UNKNOWN date hiển thị 1 unknown, không tính quá hạn; revoked record không nằm count/export; mixed currency bảng riêng; export audit. | P2 proposed |

## Backend logical implementation (activation-gated)

**Candidate flow only.** Freeze concrete schema/API and runtime limits after applicable slice gate; follow existing dependency order and [AI/RAG contract](../../system/ai-rag.md). All proofs NOT_RUN.

- **Report:** authorized agreement.report.read/export for current workspace and per-record agreement ACL. Input bounded date range, allowlisted typed filters/dimensions/metrics/sort/page; reject raw expressions/unsupported aggregation. Query only authorized record set before counts, grouping/facets and pagination; use confirmed metadata and explicit UNKNOWN bucket. Count per agreement once, group currency separately, no fake conversion or dates inferred from UNKNOWN. Timezone/date precision explicit; deadlines derived from actual confirmed dates not legal judgments.
- **Save/execute:** store definition + owner/scope/revision if requested, not cached corpus/permission grants. Explicit rerun recomputes live ACL/same typed metric semantics; shared report does not grant records. Export users require export permission, pin current filtered manifest, check all ACL at snapshot/publication/download; revoke during building abort/retry, no hidden aggregate leakage. CSV formula escaping and bounded size, audit artifact/ref only; short-lived protected delivery. Scheduled delivery deferred F17-09, no automatic email.
- **Data:** reuse existing projection/queries and generated response, only saved definition and export evidence if needed, no data warehouse/BI infrastructure.
- **Tests:** AC-F17-08-01 3 allowed records 1 unknown date counted UNKNOWN not overdue, hidden fourth excluded; revoke between preview/export denies stale output, currency VND/USD separate, CSV formula escaped/export audited; empty/no permission distinguish safe result. NOT_RUN.

## Giao diện

<!-- BEGIN SCREEN CONTEXT -->
| Màn hình | Route | Operation thuộc vùng | Thiết kế |
| --- | --- | --- | --- |
| [Screen S63 · Worksheets, portfolio reports & calendar](../../screens/S63_worksheets-portfolio-reports-calendar/spec.md) | /w/:workspaceId/agreements/insights | Chưa mở | NOT_DESIGNED |
<!-- END SCREEN CONTEXT -->

## Ca kiểm thử

### Kiểm chứng với dữ liệu giả lập · NOT_RUN

- TC-F17-08-01 → AC-F17-08-01. Tạo ba hồ sơ gồm một ngày UNKNOWN và hai loại tiền. So nhóm tách biệt, UNKNOWN không quá hạn, rút quyền một bản thì CSV và count cùng loại bản đó.
