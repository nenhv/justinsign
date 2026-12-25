# F20-04 — Workflow instance monitoring, pause/resume/cancel/reconcile

<!-- BEGIN FEATURE CONTEXT -->
Rank 121 · M20 Advanced Automation · P2 · Slice S09 · [LOGICAL](../../system/implementation-status.md#design-readiness)

- Phụ thuộc F09-03, F14-01, F18-01, F20-01 · [gate](../../system/vertical-slices.md) P09 · [support](../../system/dependency-graph.md) —
- [BR](../../system/business-rules.md) BR-21, BR-35, BR-37, BR-AUTO-01, BR-AUTO-02 · [Security](../../system/security-invariants.md) SEC-02, SEC-08, SEC-10, SEC-13, SEC-15 · [quyền](../../system/permissions.md) · [WF-58](../../flows/WF-58_automation-definition-runs.md)
- [Mô hình logic](../../system/domain-model.md#logical-erd) · BE dự kiến apps/api/src/modules/automation/. Chưa mở DDL, HTTP mới hoặc code cho toàn feature.
<!-- END FEATURE CONTEXT -->

## Quyết định nghiệp vụ

- Chủ thể và quyền: Operator có automation.operator và quyền tài nguyên của instance.
- Lệnh và dữ liệu: M20 · pauseRun, resumeRun và cancelRun trên WorkflowInstance với expected revision.
- Chuyển trạng thái: Dừng ở điểm an toàn, giữ kết quả đã commit. Hủy ngăn công việc chưa claim, reconcile phần bất định với owner.
- Từ chối: Không resume trạng thái cuối, không phát lại việc UNKNOWN hoặc đảo chữ ký.
- Cần chốt: Ma trận điểm dừng hợp lệ theo StepRun và loại side effect.

## Kịch bản nghiệp vụ

- **Phase:** P2 limited. **Actor/permission:** automation.operator scoped same workspace/request. **Giá trị:** xem state graph và từng step, xử lý transient failure, theo dõi job.
- **Pre/Main/alt/exception:** khởi tạo instance theo workflowDefinitionVersion đã publish → execute typed step với step idempotency key → instance view WAITING/IN_PROGRESS/FAILED/PAUSED/COMPLETED/CANCELLED → authorized pause/resume/cancel trước bước mới, retry thất bại theo loại retryable. Unknown side effect → RECONCILE, không blind retry; signed revision committed immutable, cancel không undo ký.
- **Post/security:** timeline events/workflow-run IDs với redacted payload; resume kiểm lại quyền, version, terminal states; không có tool cho model gọi GATEWAY hoặc thay key policies.
- **Liên hệ nghiệp vụ, gồm cả nhánh tùy chọn khi dùng:** F20-01/03, F14-01, F09-03, F18-01. Thứ tự triển khai theo hard dependency trong roadmap. Xem Screen và WF ở đầu technical-spec.


- **Nguồn:** [Workflow Builder API overview](https://developers.docusign.com/docs/workflow-builder-api/).

## Stable acceptance criteria
| AC ID | Kết quả cần quan sát | Phạm vi |
|---|---|---|
| AC-F20-04-01 | step gửi notification retry cùng logical dedupe; pause không rollback bước signed; terminal cannot resume; stale actor access denied; operational metrics không lộ file. | P2 proposed |

## Backend logical implementation (activation-gated)

**Logical owner/design candidate only.** Names below describe use cases, not frozen API paths, DB tables or verified source. Actual physical contract and scoped BE test plan frozen only at activation; current trust rules and existing AC IDs remain authoritative.

- `inspectRun` automation.operator plus exact resource ACL, returns pinned definition, state, step transition history and sanitized error. `pauseRun` expected revision sets PAUSED at next safe boundary, does not undo claimed/committed operation; `resumeRun` only nonterminal paused with fresh actor/policy and pinned immutable definition, `cancelRun` fences unstarted work, delegates cancellation to each existing owner (not undo signed revision).
- Execution owner serializes state transitions and atomically records next typed intent + idempotency discriminator (run, step, input revision); worker claims with generation, verifies state/capability, performs authorized I/O outside tx, settles once. FAILED only known failure, UNKNOWN NEEDS_RECONCILIATION; retry allowed through owner and not create second logical signing authority. Terminal cannot resume; waiting human not failure.
- Data: logical run pinned version, per-step result/attempt history only where not available in owner audit/intent; no extra job system. UI projection derived, no copies of sensitive payload.
- Tests AC-F20-04-01: double pause/resume stale rejection, pause concurrent claim doesn't undo signature, notification retry same intent, unknown no blind retry, terminal/revoked actor denied, other tenant redacted. NOT_RUN.

## Giao diện

<!-- BEGIN SCREEN CONTEXT -->
| Màn hình | Route | Operation thuộc vùng | Thiết kế |
| --- | --- | --- | --- |
| [Screen S71 · Workflow runs & analytics](../../screens/S71_workflow-runs-analytics/spec.md) | /w/:workspaceId/workflows/runs | Chưa mở | NOT_DESIGNED |
<!-- END SCREEN CONTEXT -->

## Ca kiểm thử

### Kiểm chứng với dữ liệu giả lập · NOT_RUN

- TC-F20-04-01 → AC-F20-04-01. Pause sau bước đã ký, hủy rồi resume. Kiểm từ chối resume, hash đã ký không đổi và không nhân đôi intent gửi.
