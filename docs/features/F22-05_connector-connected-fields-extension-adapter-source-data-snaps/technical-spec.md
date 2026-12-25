# F22-05 — Connector/Connected Fields & extension adapter (source data snapshot + export control)

<!-- BEGIN FEATURE CONTEXT -->
Rank 147 · M22 Agreement Desk, CLM & Integrations · P3 · Slice S09 · [LOGICAL](../../system/implementation-status.md#design-readiness)

- Phụ thuộc F03-04, F14-01, F20-02, F21-06, F22-01 · [gate](../../system/vertical-slices.md) P09 · [support](../../system/dependency-graph.md) —
- [BR](../../system/business-rules.md) BR-03, BR-32, BR-35, BR-36, BR-37, BR-40 · [Security](../../system/security-invariants.md) SEC-02, SEC-10, SEC-13, SEC-15 · [quyền](../../system/permissions.md) · [WF-60](../../flows/WF-60_connector-api-invocation.md)
- [Mô hình logic](../../system/domain-model.md#logical-erd) · BE dự kiến apps/api/src/modules/agreement-desk/. Chưa mở DDL, HTTP mới hoặc code cho toàn feature.
<!-- END FEATURE CONTEXT -->

## Quyết định nghiệp vụ

- Chủ thể và quyền: Quản lý connector phê duyệt cấu hình, người dùng cần connector.use và quyền dữ liệu đích.
- Lệnh và dữ liệu: M22 · importExternalRecord ghim ConnectorGrant, mapping và nguồn thành snapshot có kiểu.
- Chuyển trạng thái: P3 mock trước. Kiểm đích và consent trước I/O ngoài transaction, refetch lập version mới. Export đòi quyền riêng.
- Từ chối: Chặn token stale, redirect ngoài allowlist, callback tự chọn và lần chạy sau revoke.
- Cần chốt: Provider, miền nguồn và lớp dữ liệu cho phép đi ra trước mở adapter thật.

## Kịch bản nghiệp vụ

- **Phase:** P3 adapter, mock local first. **Actor/permission:** ORG_ADMIN connector.manage, authorized MEMBER connector.use with resource scope. **Giá trị:** import typed fields from CRM/ERP/storage, map to template/form/request, send completed event/approved copy to external system. Generic connector contract, không hứa tích hợp toàn bộ Salesforce/SAP/Drive/Word/Slack.
- **Pre/Main/alt/exception:** configure verified connector origin + OAuth/credential vault ref + consent scopes and allowlisted operations → test on synthetic/mock → select records/explicit import → immutable externalDataSnapshot incl source/update timestamp and mapping version → generate draft; optional explicit export to configured destination after actor approval and data policy. Token expiry, mismatch tenant, SSRF endpoint, egress blocked → fail closed, revoke, no fallback unknown target.
- **Post/security:** no secrets in app DB/log/frontend, audience/source identity verified, scoped refresh with owner consent; data exported is minimized and audit; webhooks F20-02 signed/rate limited/replay-safe; no model credential access. Data pulled is not automatically authoritative/signature evidence.
- **Liên hệ nghiệp vụ, gồm cả nhánh tùy chọn khi dùng:** F21-06, F22-01, F20-02/05, F14-01, F03-04. Thứ tự triển khai theo hard dependency trong roadmap. Xem Screen và WF ở đầu technical-spec.


- **Nguồn:** [DocuSign developer APIs](https://developers.docusign.com/docs/), [Extension apps vs API integration](https://developers.docusign.com/extension-apps/extension-apps-101/extension-app-vs-api-integrations/), [Gen for Salesforce](https://www.docusign.com/integrations/doc-gen-for-salesforce).

## Stable acceptance criteria
| AC ID | Kết quả cần quan sát | Phạm vi |
|---|---|---|
| AC-F22-05-01 | mock CRM data typed snapshot, re-fetch yields new version; invalid origin/expired token denied; export requires authorized destination, no arbitrary URL; connector revoke stops future runs; attacker-supplied callback no egress. | P3 proposed |

## Backend logical implementation (activation-gated)

**Logical owner/design candidate only.** Names below describe use cases, not frozen API paths, DB tables or verified source. Actual physical contract and scoped BE test plan frozen only at activation; current trust rules and existing AC IDs remain authoritative.

- P3 local mock-first. `previewConnectorConfig` connector.manage validates fixed allowlisted provider origin, tenant/client identity/audience, OAuth scopes/consent and vault reference (no secret in app UI/DB/log); publish approved configuration generation and allowed import/export mapping. `importExternalRecord` actor connector.use plus resource ACL, explicit record/mapping version, recheck active scoped provider credentials and URL resolution allowlist/no arbitrary redirects. Perform I/O outside DB tx; validate typed bounded result and store immutable source snapshot with provider record/time/mapping/input digest provenance under owner guard; re-fetch produces new version.
- `previewExport` explicit allowed destination/data minimization/ACL and policy + human approval exact payload digest. Use F20-02 typed outbox delivery if activated, recheck revoke/consent before call; timeout UNKNOWN reconcile, no fallback unknown URL. Imported source not automatic truth or signature authorization. No real tenant documents or external provider calls until distinct approved security release.
- Data config credential ref, consent/version, source snapshot refs and existing delivery attempts only; not blanket Salesforce/SAP/CRM adapters.
- Tests AC-F22-05-01: mock typed source and v2 snapshot, expired token/wrong scope invalid origin denied, user arbitrary destination/SSRF callback no egress, revoke stops future run, export approval exact digest. NOT_RUN.

## Giao diện

<!-- BEGIN SCREEN CONTEXT -->
| Màn hình | Route | Operation thuộc vùng | Thiết kế |
| --- | --- | --- | --- |
| [Screen S72 · Integration/API client & connector config](../../screens/S72_integration-api-client-connector-config/spec.md) | /w/:workspaceId/settings/integrations | Chưa mở | NOT_DESIGNED |
<!-- END SCREEN CONTEXT -->

## Ca kiểm thử

### Kiểm chứng với dữ liệu giả lập · NOT_RUN

- TC-F22-05-01 → AC-F22-05-01. Dùng mock CRM lấy hai bản record, kiểm snapshot cũ giữ nguyên. Revoke grant rồi thử fetch qua URL thay thế, đo không có request đi.
