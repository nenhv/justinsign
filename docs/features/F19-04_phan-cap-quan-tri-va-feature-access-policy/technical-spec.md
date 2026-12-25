# F19-04 — Phân cấp quản trị và feature access policy

<!-- BEGIN FEATURE CONTEXT -->
Rank 117 · M19 System Administration · P2 · Slice S09 · [LOGICAL](../../system/implementation-status.md#design-readiness)

- Phụ thuộc F03-03, F03-05, F14-01, F19-03 · [gate](../../system/vertical-slices.md) P09 · [support](../../system/dependency-graph.md) —
- [BR](../../system/business-rules.md) BR-03, BR-26, BR-38 · [Security](../../system/security-invariants.md) SEC-01, SEC-02, SEC-10, SEC-13, SEC-15 · [quyền](../../system/permissions.md) · [WF-34](../../flows/WF-34_manage-delegate-permission.md), [WF-25](../../flows/WF-25_quan-tri-toi-thieu-m19.md)
- [Mô hình logic](../../system/domain-model.md#logical-erd) · BE dự kiến apps/api/src/modules/administration/. Chưa mở DDL, HTTP mới hoặc code cho toàn feature.
<!-- END FEATURE CONTEXT -->

## Quyết định nghiệp vụ

- Chủ thể và quyền: SYSTEM_ADMIN đặt giới hạn toàn hệ thống, người được ủy quyền chỉ cấu hình phạm vi đã cấp.
- Lệnh và dữ liệu: M19 · publishFeaturePolicy(workspace, revision, flags) chốt FeaturePolicy theo capability đã triển khai.
- Chuyển trạng thái: Tính giao của cờ hệ thống, tenant, ủy quyền và ACL trên từng lệnh.
- Từ chối: Không mở API chưa hỗ trợ, không nâng quyền đọc PDF bằng quyền quản lý báo cáo.
- Cần chốt: Cách vô hiệu cache policy đa tiến trình khi thu hồi.

## Kịch bản nghiệp vụ

- Phase: P2. Actor: SYSTEM_ADMIN/ORG_ADMIN scoped, delegated admin for explicit capabilities.
- Main: versioned feature flags at workspace/account level, policy defaults, delegate narrowly scoped admin functions (brand/report/member/template), review diff and rollout/audit, rollback. Alt config file versioned P0; exc last-admin/privilege escalation/unsupported feature, policy below baseline.
- Perm/security: two-level enforcement (feature enabled and resource permission), no grant arbitrary PKI role/signing/ACL bypass; feature OFF hides UI and backend rejects; existing frozen evidence preserved.
- Dependencies: F03-03, F03-05, F19-03, F14-01. Screen: S37, S44, S34. Workflow: WF-34, WF-25.


- Source: DS-PERM, DS-E (delegated administration, feature access).

## Stable acceptance criteria
| AC ID | Kết quả cần quan sát | Phạm vi |
|---|---|---|
| AC-F19-04-01 | disabled feature direct endpoint denied; delegated report admin cannot read private PDF unless separate ACL; invalid policy rollback audited; no disable mandatory MFA+intent. | P2 proposed |

## Backend logical implementation (activation-gated)

**Logical owner/design candidate only.** Names below describe use cases, not frozen API paths, DB tables or verified source. Actual physical contract and scoped BE test plan frozen only at activation; current trust rules and existing AC IDs remain authoritative.

- `previewFeaturePolicy` then `publishFeaturePolicy`: SYSTEM_ADMIN at global baseline, org owner/delegated admin only for own workspace and permitted flags. Typed known feature ID, enabled/disabled, expected revision, reason; reject unknown/unimplemented flag, mandatory security disable, unsupported scope. Delegate only explicit capabilities actor may grant using F03-05 authorization; no implicit resource ownership. Revoke delegation under same live workspace guard.
- Effective authorization = deployed capability AND system policy AND scoped feature enabled (if relevant) AND current capability/resource ACL. Server denies direct URL when disabled; UI hides affordance. Actor may inspect policy metadata but never private document by report/branding grant. Publish/rollback serializable with expected policy revision/audit; queued job rechecks current flags before side effect, frozen signed proof immutable; rollback cannot reopen terminal action.
- Data: versioned scoped feature policy and existing delegation records/audit; no new permission engine, global role copy or independent ACL cache if existing checks suffice.
- Tests AC-F19-04-01: disabled feature bypass direct call blocked; report-only delegate denied PDF; invalid rollback audited safe; mandatory consent/MFA cannot disable. NOT_RUN.

## Giao diện

<!-- BEGIN SCREEN CONTEXT -->
| Màn hình | Route | Operation thuộc vùng | Thiết kế |
| --- | --- | --- | --- |
| [Screen S37 · Workspace policies & delegation](../../screens/S37_workspace-policies-delegation/spec.md) | /w/:workspaceId/settings/access | Chưa mở | NOT_DESIGNED |
| [Screen S44 · Retention, trust & workspace policy](../../screens/S44_retention-trust-workspace-policy/spec.md) | /w/:workspaceId/settings/policies | Chưa mở | NOT_DESIGNED |
| [Screen S34 · System health & policy](../../screens/S34_system-health-policy/spec.md) | /admin/ops | Chưa mở | NOT_DESIGNED |
<!-- END SCREEN CONTEXT -->

## Ca kiểm thử

### Kiểm chứng với dữ liệu giả lập · NOT_RUN

- TC-F19-04-01 → AC-F19-04-01. Tắt cờ report rồi gọi thẳng API bằng delegated admin. Kiểm bị chặn và không thể mở PDF riêng ngay cả khi bật lại report.
