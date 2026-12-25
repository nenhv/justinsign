# F20-03 — No-code designer/agent thao tác tự động

<!-- BEGIN FEATURE CONTEXT -->
Rank 145 · M20 Advanced Automation · P3 · Slice S09 · [LOGICAL](../../system/implementation-status.md#design-readiness)

- Phụ thuộc F20-05 · [gate](../../system/vertical-slices.md) P09 · [support](../../system/dependency-graph.md) —
- [BR](../../system/business-rules.md) BR-21, BR-26, BR-35, BR-AUTO-01, BR-AI-05, BR-AUTO-02 · [Security](../../system/security-invariants.md) SEC-02, SEC-08, SEC-10, SEC-13, SEC-15 · [quyền](../../system/permissions.md) · [WF-27](../../flows/WF-27_automation-tuong-lai-m20.md), [WF-58](../../flows/WF-58_automation-definition-runs.md)
- [Mô hình logic](../../system/domain-model.md#logical-erd) · BE dự kiến apps/api/src/modules/automation/. Chưa mở DDL, HTTP mới hoặc code cho toàn feature.
<!-- END FEATURE CONTEXT -->

## Quyết định nghiệp vụ

- Chủ thể và quyền: Designer có quyền trên workspace, người duyệt xác nhận đúng bản mô phỏng.
- Lệnh và dữ liệu: M20 · simulateGraph trên WorkflowDefinitionVersion dạng draft tái sử dụng bộ thực thi xác định của F20-05.
- Chuyển trạng thái: Kiểm tra khả năng tái sử dụng F20-05 khi kích hoạt, dù chưa có hard dependency trực tiếp. P3 kiểm topology, mô phỏng rồi mới xem xét publish. MVP giữ luồng cố định M09.
- Từ chối: Cấm vòng lặp, công cụ ký, sửa ACL hay gửi mail cho AI.
- Cần chốt: Giới hạn số nút và độ sâu mô phỏng cho graph P3.

## Kịch bản nghiệp vụ

**Phạm vi** · P3 advanced no-code editor / orchestration with human review; limited deterministic rule editor P2 links F20-05. AI autonomous sensitive actions remain OUT; proposal-only agent F20-06. Do not interpret prior WON’T MVP as removing controlled roadmap scope.

- Giá trị tham khảo: cấu hình workflow nhiều stage và trợ lý điều phối doanh nghiệp; chi phí/rủi ro quá cao cho đồ án. Actor future ORG_ADMIN, approver, sender; điều kiện cần scope/permission model riêng và review bảo mật.
- Luồng future: design graph → kiểm topology/permission → simulation → human approval → publish và execute action allowlist. Thay thế: fixed workflows M09/M18. Ngoại lệ: cycle, contradictory condition, injection, unauthorized → fail closed.
- Phạm vi MVP D01 dùng M09 cho luồng ký cố định. Ở P3 chỉ cân nhắc designer có kiểm duyệt, không giao quyền hành động nhạy cảm cho AI. BR-AUTO-01/02, BR-AI-05. Dependency future M09, M14; UI future workflow designer.
- AC hiện tại: (1) không có quyền tool ký, thay ACL hoặc gửi email trong AI assistant; (2) cấu hình M09 chỉ dùng model cố định; (3) không hiện menu khả năng chưa triển khai như feature đang hoạt động.

## Stable acceptance criteria
| AC ID | Kết quả cần quan sát | Phạm vi |
|---|---|---|
| AC-F20-03-01 | không có quyền tool ký, thay ACL hoặc gửi email trong AI assistant | P3 proposed |
| AC-F20-03-02 | cấu hình M09 chỉ dùng model cố định | P3 proposed |
| AC-F20-03-03 | không hiện menu khả năng chưa triển khai như feature đang hoạt động. | P3 proposed |

## Backend logical implementation (activation-gated)

Controlled P3 design/editor remains roadmapped (canonical scope amendment supersedes D01 WON'T MVP); **autonomous sensitive actions are OUT, not the entire controlled feature**. This is not P0/P1/P2 or current implementation permission. F20-05 remains limited deterministic editor at P2; reuse existing versioned workflow definition/step schema, no second graph execution engine or physical freeze.

1. Authorized workspace workflow designer creates a DRAFT revision of bounded typed definition, with stable node/action identifiers, exact route type, declared input/output fields, allowed transitions and whole-graph limits. Validate topology/acyclicity, termination, missing operands and conflicting conditions, valid references and per-node capability/target scope. No arbitrary code, URL, privileged credentials, system tools or user-provided expression evaluation. Keep existing M09 fixed semantics and do not mutate frozen signed/envelope data.
2. Dry-run deterministic synthetic data against DRAFT revision; produce safe trace, missing-input/denial and finite expected actions, no actual external effects. Human authorized publisher checks exact version, separate publish permission and policy; atomic publish revision with audit, CAS rejects stale approvals. Existing active workflow runs pinned to published revision, edit creates new draft, archive blocks new starts. Existing F20-04 monitoring/F20-05 mapping executor consumes allowlisted steps only after their prerequisite; do not create independent autonomous runtime.
3. F20-06 proposal-only agent references published policies and can suggest draft work; human owner command alone approves and executes permitted side effects. No AI sign, approve, ACL mutation, provider send or access beyond authorized scope; no hidden unsupported controls. Failure/scope/limit unknown → deny/review, never generic tool execution.
4. Synthetic tests (NOT_RUN): AC-F20-03-01 no AI sensitive tool methods or direct execution; AC-F20-03-02 M09 fixed lifecycle unaffected at current slice, P3 bounded graph is configuration over same deterministic owner actions, malformed cycle/unauthorized node rejected, simulation has zero side effects; AC-F20-03-03 menu/capability hidden until implemented/authorized, stale revision rejected and no fake publish. No new physical tables/HTTP frozen; activation chooses minimal implementation and proves P09. Source: [Workflow Builder](https://www.docusign.com/products/platform/workflow-builder), capability inspiration, not vendor internals.

## Giao diện

<!-- BEGIN SCREEN CONTEXT -->
| Màn hình | Route | Operation thuộc vùng | Thiết kế |
| --- | --- | --- | --- |
| [Screen S35 · Workflow automation](../../screens/S35_workflow-automation/spec.md) | /w/:workspaceId/workflows | Chưa mở | NOT_DESIGNED |
| [Screen S70 · Workflow designer](../../screens/S70_workflow-designer/spec.md) | /w/:workspaceId/workflows/designer | Chưa mở | NOT_DESIGNED |
<!-- END SCREEN CONTEXT -->

## Ca kiểm thử

### Kiểm chứng với dữ liệu giả lập · NOT_RUN

- TC-F20-03-01 → AC-F20-03-01. Chèn đề xuất thay ACL vào mô phỏng. So quyền và thư gửi không đổi, không có lệnh ký.
- TC-F20-03-02 → AC-F20-03-02. Dùng envelope MVP có workflow M09. So tuyến thực tế không phụ thuộc graph do người dùng gửi lên.
- TC-F20-03-03 → AC-F20-03-03. Kiểm menu và route khi P3 chưa bật, không truy cập được designer hoạt động.
