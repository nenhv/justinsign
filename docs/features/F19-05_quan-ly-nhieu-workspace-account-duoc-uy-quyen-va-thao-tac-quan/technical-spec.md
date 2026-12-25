# F19-05 — Quản lý nhiều workspace/account được ủy quyền và thao tác quản trị theo lô

<!-- BEGIN FEATURE CONTEXT -->
Rank 118 · M19 System Administration · P2 · Slice S09 · [LOGICAL](../../system/implementation-status.md#design-readiness)

- Phụ thuộc F03-01, F03-02, F03-03, F19-01, F19-04 · [gate](../../system/vertical-slices.md) P09 · [support](../../system/dependency-graph.md) —
- [BR](../../system/business-rules.md) BR-03, BR-26, BR-38 · [Security](../../system/security-invariants.md) SEC-01, SEC-02, SEC-10, SEC-13, SEC-15 · [quyền](../../system/permissions.md) · [WF-34](../../flows/WF-34_manage-delegate-permission.md), [WF-25](../../flows/WF-25_quan-tri-toi-thieu-m19.md)
- [Mô hình logic](../../system/domain-model.md#logical-erd) · BE dự kiến apps/api/src/modules/administration/. Chưa mở DDL, HTTP mới hoặc code cho toàn feature.
<!-- END FEATURE CONTEXT -->

## Quyết định nghiệp vụ

- Chủ thể và quyền: Quản trị được giao quyền cụ thể theo từng workspace, global disable theo F19-01.
- Lệnh và dữ liệu: M19 · previewBatch(rows) trả digest tập thao tác, xác nhận từng hàng qua M03 hoặc M01.
- Chuyển trạng thái: Ghim revision, kiểm lại từng grant khi chạy, lưu kết quả và audit riêng theo hàng.
- Từ chối: Bỏ hàng ngoài quyền hoặc làm mất OWNER cuối, giữ nguyên hàng đã thành công.
- Cần chốt: Giới hạn lô và thời hạn hiệu lực của preview.

## Kịch bản nghiệp vụ

- Phase: P2 workspace manager có explicit membership; P3 directory provisioning external adapter/open decision.
- Actor: admin được ủy quyền trên từng workspace, không tự cross tenant. Main: overview có allowed workspace IDs, compare policy revisions, import member batch/disable accounts với preview, per-row validate + confirmation, result partial; alt individual actions. Exc target workspace not authorized, last-admin, active signer lifecycle needs reconciliation.
- Perm/security: each target authorization & audit, no blanket global SQL access, no copy data/contracts across tenants, revocation does not retroactively alter signature proof; external SCIM/IdP optional adapter only.
- Dependencies: F03-01, F03-02, F03-03, F19-01, F19-04. Screen: S37, S33, S44. Workflow: WF-34, WF-25.


- Source: DS-E (organization management, provisioning), DS-PERM.

## Stable acceptance criteria
| AC ID | Kết quả cần quan sát | Phạm vi |
|---|---|---|
| AC-F19-05-01 | batch includes unauthorized tenant rejected per item; last active OWNER protected; no duplicate invite on retry; audit actual target actor/reason/revision. | P2 proposed |

## Backend logical implementation (activation-gated)

**Logical owner/design candidate only.** Names below describe use cases, not frozen API paths, DB tables or verified source. Actual physical contract and scoped BE test plan frozen only at activation; current trust rules and existing AC IDs remain authoritative.

- `listAuthorizedWorkspaces` from live memberships/delegated administrative grants, scoped policy version summary only. `previewBatch` validates bounded allowlisted action (invite through F03-02, membership role/revoke through F03-03; global disable only F19-01 authorized SYSTEM_ADMIN), per-row workspace/target/expected revision, duplicates/limits, role ceiling. Confirm exact digest of reviewed rows with fresh action proof; no cross-tenant lookup or blanket entitlement.
- Execute each row through existing owner/domain transaction, independent partial success; verify actor current tenant scope again, preserve OWNER invariant, invitation dedupe, terminal/expected state. Keep per-item stable idempotency logical key and result status; failure row safe reason, unknown reconcile and never blind retry. No all-tenant transaction; audit actor actual target/version/reason; account disable independently handles signer reconciliation, not retroactive signature invalidation.
- Data: reuse owner commands/audit; retain bounded batch result manifest only if necessary for durable restart, no second membership store. External SCIM/IdP P3 gated separately.
- Tests AC-F19-05-01: two allowed orgs + unauthorized third gives per-row denied, last owner protected, duplicate/replayed invite, revoke actor after preview no effect, row rollback isolated; no privacy leakage. NOT_RUN.

## Giao diện

<!-- BEGIN SCREEN CONTEXT -->
| Màn hình | Route | Operation thuộc vùng | Thiết kế |
| --- | --- | --- | --- |
| [Screen S37 · Workspace policies & delegation](../../screens/S37_workspace-policies-delegation/spec.md) | /w/:workspaceId/settings/access | Chưa mở | NOT_DESIGNED |
| [Screen S33 · System administration](../../screens/S33_system-administration/spec.md) | /admin/accounts | Chưa mở | NOT_DESIGNED |
| [Screen S44 · Retention, trust & workspace policy](../../screens/S44_retention-trust-workspace-policy/spec.md) | /w/:workspaceId/settings/policies | Chưa mở | NOT_DESIGNED |
<!-- END SCREEN CONTEXT -->

## Ca kiểm thử

### Kiểm chứng với dữ liệu giả lập · NOT_RUN

- TC-F19-05-01 → AC-F19-05-01. Trộn hàng invite hợp lệ, workspace lạ và hạ OWNER cuối. Chạy lại lô, so chỉ một invite và đủ kết quả từng hàng không lộ tenant lạ.
