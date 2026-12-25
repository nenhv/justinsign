# WF-27 — Automation tương lai / M20

> D05: business workflow retained. Future physical API/table names, if shown, are historical examples; freeze contracts only at slice activation.

**Feature links:** [F20-01](../features/F20-01_quy-tac-chuyen-buoc-nghiep-vu-co-cau-hinh/technical-spec.md), [F20-02](../features/F20-02_tu-dong-hoa-hau-ky-tich-hop-webhook/technical-spec.md), [F20-03](../features/F20-03_no-code-designer-agent-thao-tac-tu-dong/technical-spec.md)

**Business workflow:**

| WF-27 | Automation tương lai / M20 | Authorized owner cấu hình rule | Chọn trigger/action allowlist → preview → publish version theo policy | Out of MVP; hành động nhạy cảm có xác nhận, không bypass ký và không AI tự gửi (BR-21,BR-26) |

For transition/state guard, trust boundary and durable consistency see [state design](../system/states.md), [architecture](../system/architecture-detail.md), [canonical business rules](../system/business-rules.md). Do not assume physical API or enum yet.

## D04 related UI (proposed)
- [S35 Workflow automation](../screens/S35_workflow-automation/spec.md) — /w/:workspaceId/workflows
- [S70 Workflow designer](../screens/S70_workflow-designer/spec.md) — /w/:workspaceId/workflows/designer
- [S72 Integration/API client & connector config](../screens/S72_integration-api-client-connector-config/spec.md) — /w/:workspaceId/settings/integrations
Backend is authoritative; UI labels follow state guard; no direct key action or AI sensitive action.
