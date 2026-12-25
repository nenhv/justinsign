# F20-05 — Workflow trigger và step data mapping/allowlist

<!-- BEGIN FEATURE CONTEXT -->
Rank 132 · M20 Advanced Automation · P2 · Slice S09 · [LOGICAL](../../system/implementation-status.md#design-readiness)

- Phụ thuộc F20-01, F20-04, F21-03, F22-01 · [gate](../../system/vertical-slices.md) P09 · [support](../../system/dependency-graph.md) —
- [BR](../../system/business-rules.md) BR-21, BR-35, BR-37, BR-AUTO-01, BR-AUTO-02 · [Security](../../system/security-invariants.md) SEC-02, SEC-08, SEC-10, SEC-13, SEC-15 · [quyền](../../system/permissions.md) · [WF-58](../../flows/WF-58_automation-definition-runs.md)
- [Mô hình logic](../../system/domain-model.md#logical-erd) · BE dự kiến apps/api/src/modules/automation/. Chưa mở DDL, HTTP mới hoặc code cho toàn feature.
<!-- END FEATURE CONTEXT -->

## Quyết định nghiệp vụ

- Chủ thể và quyền: Tác giả có quyền mapping, người kích hoạt cần quyền trên nguồn và đích.
- Lệnh và dữ liệu: M20 · validateTriggerMapping ghim Trigger với schema, startRun nhận Submission đã commit hoặc input do người dùng xác nhận.
- Chuyển trạng thái: Ghim phiên bản mapping trên instance, chống tạo trùng khi replay nguồn. API trigger đợi P3.
- Từ chối: Trường thiếu hoặc sai kiểu giữ lại để sửa, không chạy action ký trực tiếp.
- Cần chốt: Danh sách ép kiểu an toàn và miền giá trị mặc định.

## Kịch bản nghiệp vụ

- **Phase:** P2 local trigger/bootstrap; P3 API/extension. **Actor/permission:** automation.author/automation.operator có quyền tài nguyên và publish đã duyệt. **Giá trị:** khởi tạo từ form submission, explicit manual trigger hoặc authenticated API; map input/output contracts sang intake, DocGen, review task, allowed notifications.
- **Pre/Main/alt/exception:** chọn trigger typed + validated schema → map fields/branch theo confirmed data (not model estimate) → preview synthetic run, lint no cycles/unbounded loops → publish version; trigger creates dedicated instance idempotent. Invalid types/unknown recipient/unconfirmed field → hold human clarification. Public form link không mặc định signup/as signer.
- **Post/security:** immutable workflow snapshot, step permissions recheck; workflow may create DRAFT/proposal or request task; no automatic signature authorization. API/connector scope cannot elevate. External send/share requires configured policy and human authorization when appropriate.
- **Liên hệ nghiệp vụ, gồm cả nhánh tùy chọn khi dùng:** F20-01/03, F20-04, F21-03/06, F22-01/04; F22-05 external optional. Thứ tự triển khai theo hard dependency trong roadmap. Xem Screen và WF ở đầu technical-spec.


- **Nguồn:** [Workflows](https://developers.docusign.com/docs/workflow-builder-api/workflow-builder101/workflows/), [Workflow Builder](https://www.docusign.com/products/platform/workflow-builder).

## Stable acceptance criteria
| AC ID | Kết quả cần quan sát | Phạm vi |
|---|---|---|
| AC-F20-05-01 | valid typed form starts once, invalid/missing field held; unauthorized trigger cannot create job; changing published definition doesn't mutate instance; workflow cannot direct sign. | P2 proposed |

## Backend logical implementation (activation-gated)

**Logical owner/design candidate only.** Names below describe use cases, not frozen API paths, DB tables or verified source. Actual physical contract and scoped BE test plan frozen only at activation; current trust rules and existing AC IDs remain authoritative.

- `validateTriggerMapping` automation.author receives typed trigger (explicit manual/form-submitted in P2; authorized API P3), input schema, bounded mapping into intake/DocGen/review tasks/allowlisted notification; validates field source/version/type and branch only confirmed data. Publish immutable mapping version and permission review using F20-01/04 support; no model estimate or expression code.
- `startRun` receives committed form submission ID or explicit actor-confirmed manual input, loads authoritative source/ACL, exact published trigger/version, declared input snapshot; unique trigger key prevents duplicate runs, missing/unknown/unconfirmed field -> WAITING_INFO/no side effect. P3 delegates API client guard per F22-06. Each step reauthorizes and commits through domain owner; creates DRAFT/proposal/task, never directly signs or auto-approves, external send requires separate explicit approved policy.
- Data: pin definition/version/input source/digest and step result evidence; reuse existing workflow instance+typed intent; no generic integration bus.
- Tests AC-F20-05-01: typed form replay only one run, invalid/missing inputs hold, unauthorized trigger denied, definition edited v2 doesn't change v1, unexpected sign action rejected. NOT_RUN.

## Giao diện

<!-- BEGIN SCREEN CONTEXT -->
| Màn hình | Route | Operation thuộc vùng | Thiết kế |
| --- | --- | --- | --- |
| [Screen S70 · Workflow designer](../../screens/S70_workflow-designer/spec.md) | /w/:workspaceId/workflows/designer | Chưa mở | NOT_DESIGNED |
| [Screen S71 · Workflow runs & analytics](../../screens/S71_workflow-runs-analytics/spec.md) | /w/:workspaceId/workflows/runs | Chưa mở | NOT_DESIGNED |
<!-- END SCREEN CONTEXT -->

## Ca kiểm thử

### Kiểm chứng với dữ liệu giả lập · NOT_RUN

- TC-F20-05-01 → AC-F20-05-01. Gửi lại cùng submission sau khi đổi mapping. So instance không trùng trong cùng intent, bản cũ còn ghim mapping trước. Thiếu trường bắt buộc không phát job.
