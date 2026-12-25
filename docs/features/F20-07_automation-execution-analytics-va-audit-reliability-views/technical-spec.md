# F20-07 — Automation execution analytics và audit/reliability views

<!-- BEGIN FEATURE CONTEXT -->
Rank 122 · M20 Advanced Automation · P2 · Slice S09 · [LOGICAL](../../system/implementation-status.md#design-readiness)

- Phụ thuộc F14-01, F19-02, F20-04 · [gate](../../system/vertical-slices.md) P09 · [support](../../system/dependency-graph.md) —
- [BR](../../system/business-rules.md) BR-21, BR-35, BR-37, BR-AUTO-01, BR-AUTO-02 · [Security](../../system/security-invariants.md) SEC-02, SEC-08, SEC-10, SEC-13, SEC-15 · [quyền](../../system/permissions.md) · [WF-58](../../flows/WF-58_automation-definition-runs.md)
- [Mô hình logic](../../system/domain-model.md#logical-erd) · BE dự kiến apps/api/src/modules/automation/. Chưa mở DDL, HTTP mới hoặc code cho toàn feature.
<!-- END FEATURE CONTEXT -->

## Quyết định nghiệp vụ

- Chủ thể và quyền: Người có operations.read và phạm vi xem từng instance.
- Lệnh và dữ liệu: M20 · queryRunMetrics tổng hợp WorkflowInstance theo version và khoảng UTC, tách StepRun khỏi lần thử.
- Chuyển trạng thái: Tính từ sự kiện đã commit. Tách chờ duyệt, lỗi mail, lỗi nghiệp vụ và UNKNOWN.
- Từ chối: Không suy ra thời lượng bằng không từ log thiếu, không drill vào instance ngoài quyền.
- Cần chốt: Thời hạn giữ chuyển trạng thái và độ rộng bucket được phép.

## Kịch bản nghiệp vụ

- **Phase:** P2/P3. **Actor/permission:** authorized automation.owner/operations.read; domain administrator only redacted operational details unless explicit resource grants. **Giá trị:** đếm workflow completions/fails, bottleneck theo step, failed queue/dead letters, quota and retry history.
- **Pre/Main/alt/exception:** chọn scope/date/version → compute from durable transition events, per-step readiness/completion intervals separate from signing/notification latency → drilldown allowed instance → retry from F20-04 approved action. Missing state history → label unknown; no cross-tenant raw trace; metrics cannot trigger signature automatically.
- **Post/security:** aggregate scoped data, no sensitive field/raw prompt/secret; retry and export audited.
- **Liên hệ nghiệp vụ, gồm cả nhánh tùy chọn khi dùng:** F20-04, F14-01/03, F19-02. Thứ tự triển khai theo hard dependency trong roadmap. Xem Screen và WF ở đầu technical-spec.


- **Nguồn:** [Workflow Builder solution brief](https://www.docusign.com/resources/solution-briefs/docusign-workflow-builder), [DocuSign CLM](https://www.docusign.com/products/clm).

## Stable acceptance criteria
| AC ID | Kết quả cần quan sát | Phạm vi |
|---|---|---|
| AC-F20-07-01 | blocked approval appears waiting not failure; delivery failure not completion failure; unknown job highlighted; unauthorized instance cannot drill; metrics from committed event stream. | P2 proposed |

## Backend logical implementation (activation-gated)

**Logical owner/design candidate only.** Names below describe use cases, not frozen API paths, DB tables or verified source. Actual physical contract and scoped BE test plan frozen only at activation; current trust rules and existing AC IDs remain authoritative.

- `queryRunMetrics` operations.read/automation owner resolves authorized instance result set before grouped aggregation. Inputs bounded UTC from/to, definition version + allowed scope filters, fixed bucket/metric enums; count logical run IDs not attempts, waiting approval != failed, delivery failure separate, UNKNOWN explicit. Compute durations from committed state transitions; missing/clock-invalid history yields unknown coverage not zero. Cursor drilldown only exact accessible instance.
- Export scoped redacted aggregate through existing export path with audit; retry link delegates F20-04 explicit owner action not metric side effect. No global raw log access, no model/content/secret field. Recompute/recheck ACL when fetching page/export; snapshots pinned only if needed.
- Data derive from durable transition/audit/attempt timestamps and state; no analytics warehouse/dashboard counters table until measured need.
- Tests AC-F20-07-01: waiting/failure/completed/unknown fixtures, multiple attempts one run, notification error not signed failure, unauthorized drilldown excluded, stale/revoked access rejects export. NOT_RUN.

## Giao diện

<!-- BEGIN SCREEN CONTEXT -->
| Màn hình | Route | Operation thuộc vùng | Thiết kế |
| --- | --- | --- | --- |
| [Screen S71 · Workflow runs & analytics](../../screens/S71_workflow-runs-analytics/spec.md) | /w/:workspaceId/workflows/runs | Chưa mở | NOT_DESIGNED |
<!-- END SCREEN CONTEXT -->

## Ca kiểm thử

### Kiểm chứng với dữ liệu giả lập · NOT_RUN

- TC-F20-07-01 → AC-F20-07-01. Tạo một run chờ duyệt, một run hoàn tất nhưng mail lỗi và một attempt UNKNOWN. So dashboard với sự kiện, không đếm retry thành run mới hay báo cả ba thất bại.
