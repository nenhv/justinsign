# F22-04 — Human approvals, finalization & handoff to signing lifecycle

<!-- BEGIN FEATURE CONTEXT -->
Rank 137 · M22 Agreement Desk, CLM & Integrations · P2 · Slice S09 · [LOGICAL](../../system/implementation-status.md#design-readiness)

- Phụ thuộc F06-01, F09-02, F14-01, F22-01 · [gate](../../system/vertical-slices.md) P09 · [support](../../system/dependency-graph.md) —
- [BR](../../system/business-rules.md) BR-03, BR-32, BR-35, BR-36, BR-37, BR-40 · [Security](../../system/security-invariants.md) SEC-02, SEC-10, SEC-13, SEC-15 · [quyền](../../system/permissions.md) · [WF-57](../../flows/WF-57_agreement-desk.md)
- [Mô hình logic](../../system/domain-model.md#logical-erd) · BE dự kiến apps/api/src/modules/agreement-desk/. Chưa mở DDL, HTTP mới hoặc code cho toàn feature.
<!-- END FEATURE CONTEXT -->

## Quyết định nghiệp vụ

- Chủ thể và quyền: Approver được phân công đúng tenant, sender phải duyệt riêng khi chuyển sang ký.
- Lệnh và dữ liệu: M22 · decideApproval ghi RequestApproval trên version và hash. finalizeRequest chuyển bản hợp lệ cho M06.
- Chuyển trạng thái: Mỗi người quyết định một lần, mọi phê duyệt bắt buộc còn hiệu lực mới tạo draft, tuyệt đối không tự ký.
- Từ chối: Reject, thiếu approval hoặc head mới chặn finalization.
- Cần chốt: Chính sách tách requester và approver theo loại request.

## Kịch bản nghiệp vụ

- **Phase:** P2. **Actor/permission:** request owner, assigned APPROVER/REVIEWER, SENDER with envelope.create; approve action scope not signature scope. **Giá trị:** quản lý bước legal/business review, sign-off before send và trace.
- **Pre/Main/alt/exception:** requester proposes exact reviewed draft → workflow selects allowed approver(s) or manual assign → approve/reject/request change with reason and timestamp → all required sign-offs finalization pins version hash → authorized sender creates envelope DRAFT F06-01 and review/send F06-04. Changed doc invalidates approval for new version; terminal request cancelled cannot create new envelope, existing envelopes use their lifecycle rules.
- **Post/security:** immutable RequestApproval event/version + link envelope ID when created; approval does not issue cert, authorize sign, mark signed or send automatically. Role constraints/separation and replay protection.
- **Liên hệ nghiệp vụ, gồm cả nhánh tùy chọn khi dùng:** F22-01/03, F09-02, F06-01/04, F14-01. Thứ tự triển khai theo hard dependency trong roadmap. Xem Screen và WF ở đầu technical-spec.


- **Nguồn:** [Agreement Desk](https://www.docusign.com/products/agreement-desk), [Agreement Desk API](https://developers.docusign.com/docs/agreement-desk-api/).

## Stable acceptance criteria
| AC ID | Kết quả cần quan sát | Phạm vi |
|---|---|---|
| AC-F22-04-01 | rejected/stale version can't reach finalization; approved but not sender-reviewed still unsent; approval click no PAdES/signature; duplicate approve/request create idempotent; no cross-tenant approver. | P2 proposed |

## Backend logical implementation (activation-gated)

**Logical owner/design candidate only.** Names below describe use cases, not frozen API paths, DB tables or verified source. Actual physical contract and scoped BE test plan frozen only at activation; current trust rules and existing AC IDs remain authoritative.

- `requestApproval` request owner selects eligible same-tenant assigned approvers and exact immutable draft revision/hash, bounded explicit required signoffs/requested state and due date. Actor separation policy prevents self-approval where required. `decideApproval` authorized assigned approver, exact version and expected revision, approve/reject/request-change with reason/time; one-use per approver+review version, atomic event, no cryptographic consent/signature. Changed request head invalidates approval for future version.
- `finalizeRequest`: under request lock verify all required positive decisions still valid for exact head and current policy, terminal/canceled/rejected denied, pin final version/hash/audit; no automated SEND. `createEnvelopeDraftFromRequest` authorized sender, template/doc access and finalized refs revalidated; unique logical handoff creates one F06 DRAFT/link or returns authorized existing result; F06-04 separately reviews recipient/send and M12 sign authorization. Cancel request cannot undo existing envelope; use envelope owner cancellation.
- Data approval decisions immutable per version and source hash, existing request/assignment and draft linkage; reuse M09 approval pattern without pretending same as signer.
- Tests AC-F22-04-01: reject/stale prevents finalization, missing actor/role denied, duplicate decide/create one event/draft, approved still unsent/no PAdES, concurrent edit/approval old hash invalid. NOT_RUN. Official [Agreement Desk](https://www.docusign.com/products/agreement-desk) shows governed approvals; exact review/hash/PKI gates are TrustSign design.

## Giao diện

<!-- BEGIN SCREEN CONTEXT -->
| Màn hình | Route | Operation thuộc vùng | Thiết kế |
| --- | --- | --- | --- |
| [Screen S64 · Request inbox/queue](../../screens/S64_request-inbox-queue/spec.md) | /w/:workspaceId/agreement-requests | Chưa mở | NOT_DESIGNED |
| [Screen S65 · Request detail/negotiation](../../screens/S65_request-detail-negotiation/spec.md) | /w/:workspaceId/agreement-requests/:requestId | Chưa mở | NOT_DESIGNED |
| [Screen S18 · Review & send](../../screens/S18_review-send/spec.md) | /w/:workspaceId/envelopes/:envelopeId/review | Chưa mở | NOT_DESIGNED |
<!-- END SCREEN CONTEXT -->

## Ca kiểm thử

### Kiểm chứng với dữ liệu giả lập · NOT_RUN

- TC-F22-04-01 → AC-F22-04-01. Duyệt hai lần rồi thay head trước finalize. Kiểm một approval cũ, bản mới không qua duyệt, không tạo SEND hoặc chữ ký.
