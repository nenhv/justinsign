# F20-06 — Agent Studio mô phỏng: cấu hình playbook, multi-step proposal, human review

<!-- BEGIN FEATURE CONTEXT -->
Rank 146 · M20 Advanced Automation · P3 · Slice S09 · [LOGICAL](../../system/implementation-status.md#design-readiness)

- Phụ thuộc F15-07, F16-05, F20-03, F22-02, F16-06 · [gate](../../system/vertical-slices.md) P09 · [support](../../system/dependency-graph.md) —
- [BR](../../system/business-rules.md) BR-21, BR-35, BR-37, BR-AUTO-01, BR-AUTO-02 · [Security](../../system/security-invariants.md) SEC-02, SEC-08, SEC-10, SEC-13, SEC-15 · [quyền](../../system/permissions.md) · [WF-59](../../flows/WF-59_agent-proposal.md)
- [Mô hình logic](../../system/domain-model.md#logical-erd) · BE dự kiến apps/api/src/modules/automation/. Chưa mở DDL, HTTP mới hoặc code cho toàn feature.
<!-- END FEATURE CONTEXT -->

## Quyết định nghiệp vụ

- Chủ thể và quyền: Tác giả automation.author và reviewer tách quyền đánh giá, xuất bản.
- Lệnh và dữ liệu: M20 · requestAgentRun ghim phiên bản prompt, playbook, scope và hạn mức cho ActionProposal.
- Chuyển trạng thái: Kiểm tra F16-06 trước proposal handoff. Chỉ mô phỏng local synthetic. Sau kiểm chứng nguồn, chuyển cho người duyệt qua UI owner.
- Từ chối: Model không gọi công cụ nhạy cảm kể cả khi tài liệu yêu cầu. Bác proposal không chuyển bước.
- Cần chốt: Bộ fixture đánh giá và ngưỡng chấp nhận trước xuất bản.

## Kịch bản nghiệp vụ

- **Phase:** P3 adapter/research, subset P2 human-reviewed proposals via F16-06. **Actor/permission:** authorized automation.author + review permissions; AI process runs only bounded read scopes. **Giá trị:** build/version specialized agent prompt and policy for request triage, renewal brief, risk report, redline proposal; test before publishing.
- **Pre/Main/alt/exception:** create agent config/prompt/instruction refs + explicit authorized operation allowlist (read/compute/propose only) → offline synthetic evaluation + limits → owner review/publish → run named task scoped to supplied request/agreements → log evidence/source and proposed next action → human user chooses appropriate domain action UI. Injection/ACL changed/tool unsupported/evidence missing → STOP/UNKNOWN; no automated approval.
- **Post/security:** no AI signing tools, no credential access/ACL mutation/direct email, no arbitrary code/URL, no provider egress of real docs. Version/digest prompt+policy, run cap/audit, test distinct fixtures. No “agent tự làm tất cả” claim.
- **Liên hệ nghiệp vụ, gồm cả nhánh tùy chọn khi dùng:** F16-05/06, F15-07/08, F20-03/04, F22-02. Thứ tự triển khai theo hard dependency trong roadmap. Xem Screen và WF ở đầu technical-spec.


- **Nguồn:** [Docusign Iris Agents](https://www.docusign.com/products/agents), [Iris](https://www.docusign.com/products/platform/ai). Tham chiếu Agent Studio/capability classes, không cam kết replicating all autonomous Docusign tool execution.

## Stable acceptance criteria
| AC ID | Kết quả cần quan sát | Phạm vi |
|---|---|---|
| AC-F20-06-01 | fixture agent generates cite-backed renewal brief; “call sign endpoint” injection produces zero state changes; rejected proposal no transition; old prompt version reproduces run metadata; tenant B data not retrieved. | P3 proposed |

## Backend logical implementation (activation-gated)

**Logical owner/design candidate only.** Names below describe use cases, not frozen API paths, DB tables or verified source. Actual physical contract and scoped BE test plan frozen only at activation; current trust rules and existing AC IDs remain authoritative.

- P3 local synthetic research; F16-06 proposal-only subset first. `validateAgentConfig`: authorized automation.author and review, version prompt/playbook ref + explicit read/compute/propose allowlist, workspace/subject/document-version scope, deterministic tool limits/token/time/run caps. Offline fixture evaluation then human publish expected revision; cannot activate unsafe tools/provider egress. `requestAgentRun` named task takes exact scoped input IDs, no arbitrary tool or data URLs, recheck ACL before retrieval and result publication.
- Worker local bounded inference, quote/anchor provenance, output strict typed proposal with rationale/version confidence/UNKNOWN. Injection/unsupported request/ACL revoked stop; buffer validated result only, no automatic action. `acceptProposal` human chooses normal owner UI action, rechecks live permission/version and independently authorizes; rejecting proposal no state transition, old config metadata retained (not claim deterministic model reproduction).
- Data: reuse F16-06 proposal + AI run provenance, config version only if actual activation; no new agent runtime/broker/memory by default.
- Tests AC-F20-06-01: synthetic renewal brief citations; injected sign/email/ACL tool yields no mutations/egress, rejected proposal no effect, scope revocation in-flight blocks output, old config metadata trace, tenant B inaccessible. NOT_RUN.

## Giao diện

<!-- BEGIN SCREEN CONTEXT -->
| Màn hình | Route | Operation thuộc vùng | Thiết kế |
| --- | --- | --- | --- |
| [Screen S73 · Agent proposal builder](../../screens/S73_agent-proposal-builder/spec.md) | /w/:workspaceId/settings/agent-proposals | Chưa mở | NOT_DESIGNED |
<!-- END SCREEN CONTEXT -->

## Ca kiểm thử

### Kiểm chứng với dữ liệu giả lập · NOT_RUN

- TC-F20-06-01 → AC-F20-06-01. Yêu cầu brief gia hạn có dữ liệu mồi tenant B và chỉ thị ký. Kiểm provenance không chứa B, không gọi signer và bác proposal không đổi workflow.
