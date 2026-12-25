# F22-06 — Scoped Agreement APIs / MCP-compatible read/proposal adapter

<!-- BEGIN FEATURE CONTEXT -->
Rank 148 · M22 Agreement Desk, CLM & Integrations · P3 · Slice S09 · [LOGICAL](../../system/implementation-status.md#design-readiness)

- Phụ thuộc F01-04, F03-04, F16-06, F20-05, F22-05 · [gate](../../system/vertical-slices.md) P09 · [support](../../system/dependency-graph.md) —
- [BR](../../system/business-rules.md) BR-03, BR-32, BR-35, BR-36, BR-37, BR-40 · [Security](../../system/security-invariants.md) SEC-02, SEC-10, SEC-13, SEC-15, SEC-12 · [quyền](../../system/permissions.md) · [WF-60](../../flows/WF-60_connector-api-invocation.md)
- [Mô hình logic](../../system/domain-model.md#logical-erd) · BE dự kiến apps/api/src/modules/agreement-desk/. Chưa mở DDL, HTTP mới hoặc code cho toàn feature.
<!-- END FEATURE CONTEXT -->

## Quyết định nghiệp vụ

- Chủ thể và quyền: Quản trị tích hợp đăng ký client, quyền thực là giao giữa scope được ủy quyền và ACL hiện hành.
- Lệnh và dữ liệu: M22 · registerClient ghim audience cho ConnectorGrant. readAgreement trả DTO giới hạn, proposal chỉ mở màn review.
- Chuyển trạng thái: P3 mock chỉ đọc hoặc đề xuất. Rút credential chặn lệnh kế tiếp, hành động sửa phải qua người dùng tại owner.
- Từ chối: Không có tool ký, approve, đổi quyền hoặc gửi mail. Tenant do client gửi không cấp quyền.
- Cần chốt: Cơ chế thu hồi credential và phạm vi DTO để duyệt trước tích hợp.

## Kịch bản nghiệp vụ

- **Phase:** P3 research/adapter; no external production exposure until security test. **Actor/permission:** developer/integration admin with scoped identity, delegated active user capability and resource ACL; external AI client read/propose only. **Giá trị:** reusable developer surface for request/status/repository lookup and structured drafts, automation trigger where explicit user permission exists.
- **Pre/Main/alt/exception:** register external client + allowlist capabilities/redirect/source → issue revocable scoped credential under same tenant policy → call read or proposal endpoint → enforce ACL and version for every query, validate response/candidate → human operates authorized domain UI; optional deterministic API automation F20-05 remains separate from model endpoints. Invalid audience/token/tenant/tool/payload → deny + audit, rate limit.
- **Post/security:** no API or MCP action directly authorizes signatures, modifies key/cert/ACL/envelope state or sends email on AI behalf; no over-broad service token, no credential material to model; user can revoke app. Capability manifest explicit; egress disabled unless configured and consented.
- **Liên hệ nghiệp vụ, gồm cả nhánh tùy chọn khi dùng:** F22-05, F20-05, F16-06, F01-04, F03-04. Thứ tự triển khai theo hard dependency trong roadmap. Xem Screen và WF ở đầu technical-spec.


- **Nguồn:** [Docusign MCP Server](https://developers.docusign.com/platform/mcp-server/), [Authentication and scopes](https://developers.docusign.com/platform/mcp-server/authentication-scopes/), [Agreement Desk API](https://developers.docusign.com/docs/agreement-desk-api/). Bề mặt DocuSign thực có nhiều quyền hơn; TrustSign adapter cố ý giới hạn, không claim full protocol parity.

## Stable acceptance criteria
| AC ID | Kết quả cần quan sát | Phạm vi |
|---|---|---|
| AC-F22-06-01 | read permitted object works scoped, wrong tenant denied; token revoked blocked; write/sign/approval tool absent; proposal only opens reviewed draft; malicious assistant arguments cannot bypass authorization. | P3 proposed |

## Backend logical implementation (activation-gated)

**Logical owner/design candidate only.** Names below describe use cases, not frozen API paths, DB tables or verified source. Actual physical contract and scoped BE test plan frozen only at activation; current trust rules and existing AC IDs remain authoritative.

- P3 scoped mock read/proposal facade only. `registerClient` integration admin selects allowed client identity/audience/redirect, scoped delegated active user permissions; human review and revocable credential issued via approved secret boundary, not passed to model. For each request validate audience, token/revocation/version, current delegated user/tenant, capability allowlist, exact resource ACL and bounded typed input/rate; no workspace ID header as authority, no raw SQL or arbitrary tool names. `readAgreement` returns permitted DTO only; unauthorized/wrong tenant generic deny with sanitized audit.
- `createProposal` validates bounded source/version/action proposal, no domain mutation until user independently executes normal authorized UI with fresh guard. MCP facade exposes only read/propose capability descriptors, never sign, role/ACL/key/cert, approval, envelope send or direct email; deterministic F20-05 manual trigger separate API actor. Egress disabled by default; revoke client invalidates next call, cancel queued pending provider I/O, no blanket data lookup.
- Data reuse client credential references/scoped grant metadata and F16-06 proposals only upon activation; no new AI gateway/service unless actual security evidence warrants.
- Tests AC-F22-06-01: allowed read only exact scope, wrong tenant/revoked token denied, capability manifest lacks write/sign, malicious args/injected prompt zero side effect, proposal human review; no external production claim. NOT_RUN. Official [Docusign MCP Server](https://developers.docusign.com/platform/mcp-server/) advertises broader API exploration/automation; TrustSign intentionally narrower read/proposal adapter.

## Giao diện

<!-- BEGIN SCREEN CONTEXT -->
| Màn hình | Route | Operation thuộc vùng | Thiết kế |
| --- | --- | --- | --- |
| [Screen S72 · Integration/API client & connector config](../../screens/S72_integration-api-client-connector-config/spec.md) | /w/:workspaceId/settings/integrations | Chưa mở | NOT_DESIGNED |
| [Screen S73 · Agent proposal builder](../../screens/S73_agent-proposal-builder/spec.md) | /w/:workspaceId/settings/agent-proposals | Chưa mở | NOT_DESIGNED |
<!-- END SCREEN CONTEXT -->

## Ca kiểm thử

### Kiểm chứng với dữ liệu giả lập · NOT_RUN

- TC-F22-06-01 → AC-F22-06-01. Gọi đọc bản được phép rồi rút credential. Đổi tenant trong input và thử yêu cầu approve. Kiểm không còn dữ liệu trả về, không phát sinh approval hay mutation.
