# F22-01 — Agreement Desk request intake, task board và assignment

<!-- BEGIN FEATURE CONTEXT -->
Rank 129 · M22 Agreement Desk, CLM & Integrations · P2 · Slice S09 · [LOGICAL](../../system/implementation-status.md#design-readiness)

- Phụ thuộc F03-03, F05-01, F18-01, F21-03 · [gate](../../system/vertical-slices.md) P09 · [support](../../system/dependency-graph.md) —
- [BR](../../system/business-rules.md) BR-03, BR-32, BR-35, BR-36, BR-37, BR-40 · [Security](../../system/security-invariants.md) SEC-02, SEC-10, SEC-13, SEC-15 · [quyền](../../system/permissions.md) · [WF-57](../../flows/WF-57_agreement-desk.md)
- [Mô hình logic](../../system/domain-model.md#logical-erd) · BE dự kiến apps/api/src/modules/agreement-desk/. Chưa mở DDL, HTTP mới hoặc code cho toàn feature.
<!-- END FEATURE CONTEXT -->

## Quyết định nghiệp vụ

- Chủ thể và quyền: Requester tạo hồ sơ, chỉ người có quyền điều phối mới giao reviewer đủ điều kiện.
- Lệnh và dữ liệu: M22 · submitRequest kiểm bản nháp AgreementRequest, tham chiếu file và nguồn intake. assignReviewer gán người xử lý.
- Chuyển trạng thái: Nộp một lần tạo việc OPEN và audit, thông báo theo intent riêng. Không cấp membership từ việc được giao.
- Từ chối: Cấm giao ngoài tenant, người ngoài chỉ xem yêu cầu được cấp quyền.
- Cần chốt: Danh mục loại request và trường bắt buộc cho từng loại.

## Kịch bản nghiệp vụ

- **Phase:** P2; inbound email/CRM adapter P3. **Actor/permission:** MEMBER request.create/read/assign per team/capability. **Giá trị:** business requester nộp yêu cầu contract (type, parties, target date, files) rồi review team có queue/tasks/status rõ.
- **Pre/Main/alt/exception:** create Request DRAFT manually/from F21-03 → validate fields/attachments → requester explicit submit → reviewer/owner assigned → OPEN/IN_REVIEW/WAITING_INFO, triage manually or F20-06 proposal → task and counters scope; reject/ask-more-information with reason, reopen only permitted. No silent inbox access/import.
- **Post/security:** request independent from envelope (created only F22-04); audit; actor scoped request/attachment ACL not whole workspace; incoming source labels/ID, sanitized metadata.
- **Liên hệ nghiệp vụ, gồm cả nhánh tùy chọn khi dùng:** F05-01/03, F03-03/04, F18-01; F21-03 optional. Thứ tự triển khai theo hard dependency trong roadmap. Xem Screen và WF ở đầu technical-spec.


- **Nguồn:** [Agreement Desk](https://www.docusign.com/products/agreement-desk), [Agreement Desk API overview](https://developers.docusign.com/docs/agreement-desk-api/).

## Stable acceptance criteria
| AC ID | Kết quả cần quan sát | Phạm vi |
|---|---|---|
| AC-F22-01-01 | submitted request appears correct assignee, owner cannot assign outside tenant; external user sees only own scoped request; duplicated intake submission does not duplicate; request approval not digital signature. | P2 proposed |

## Backend logical implementation (activation-gated)

**Logical owner/design candidate only.** Names below describe use cases, not frozen API paths, DB tables or verified source. Actual physical contract and scoped BE test plan frozen only at activation; current trust rules and existing AC IDs remain authoritative.

- `createRequestDraft`: request.create on live workspace, request type/parties/target date and attachment immutable version refs checked ACL, normalized bounded metadata; do not auto-ingest inbox. `submitRequest` validates required fields and expected revision, commits OPEN task and scoped audit/optional notification; idempotency input ref+actor/source key for form intake, no duplicate. `assignReviewer` only authorized same-tenant eligible member; no workspace membership from request assignment.
- `transitionRequest` assigned owner/reviewer permitted transitions OPEN→IN_REVIEW→WAITING_INFO/resolved or reject/ask info/reopen per policy, reason/expected revision; cancel/terminal cannot silently resume. Query queue/counters after actor request ACL, external reviewer sees assignment only (not library/private tenant data). AI triage optional F20-06 proposal, no auto approvals.
- Data request scoped aggregate + current assignment/task/state/version and existing attachments/audit; no separate CRM/contract repository copy. Request != envelope; F22-04 handoff.
- Tests AC-F22-01-01: correct assignee queue, wrong tenant assignment denied, scoped guest only own request, duplicate submit one task, reject/asked reason and no digital signature. NOT_RUN. Official [Agreement Desk](https://www.docusign.com/products/agreement-desk) shows request intake/tracking, reviews and approvals; TrustSign begins manual/local.

## Giao diện

<!-- BEGIN SCREEN CONTEXT -->
| Màn hình | Route | Operation thuộc vùng | Thiết kế |
| --- | --- | --- | --- |
| [Screen S64 · Request inbox/queue](../../screens/S64_request-inbox-queue/spec.md) | /w/:workspaceId/agreement-requests | Chưa mở | NOT_DESIGNED |
| [Screen S65 · Request detail/negotiation](../../screens/S65_request-detail-negotiation/spec.md) | /w/:workspaceId/agreement-requests/:requestId | Chưa mở | NOT_DESIGNED |
<!-- END SCREEN CONTEXT -->

## Ca kiểm thử

### Kiểm chứng với dữ liệu giả lập · NOT_RUN

- TC-F22-01-01 → AC-F22-01-01. Nộp trùng intake rồi thử giao cho B ngoài tenant. Đối chiếu một request, không gán B, không có membership hay chữ ký mới.
