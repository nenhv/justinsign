# F06-05 — Danh sách và chi tiết envelope

<!-- BEGIN FEATURE CONTEXT -->
Rank 19 · M06 Envelope Management · P0 · Slice S04 · [DETAILED](../../system/implementation-status.md#design-readiness)

- Phụ thuộc F06-04 · [gate](../../system/vertical-slices.md) P04 · [support](../../system/dependency-graph.md) —
- [BR](../../system/business-rules.md) BR-03, BR-14, BR05-03, BR06-01 · [Security](../../system/security-invariants.md) SEC-02, SEC-04, SEC-08, SEC-10, SEC-11 · [quyền](../../system/permissions.md) · [WF-06](../../flows/WF-06_tao-envelope-nhieu-tai-lieu-m06.md), [WF-16](../../flows/WF-16_hoan-tat-envelope-m09-m12-m14-m18.md), [WF-28](../../flows/WF-28_dashboard-quyen-truy-cap-va-tim-kiem-m03-m04-m05-m17.md)
- [Mô hình logic](../../system/domain-model.md#logical-erd) · BE dự kiến apps/api/src/modules/envelope/tracking/. Chưa mở DDL, HTTP mới hoặc code cho toàn feature.
<!-- END FEATURE CONTEXT -->

## Quyết định nghiệp vụ

- Chủ thể và quyền: Chủ hồ sơ hoặc thành viên có ENV_READ được ủy quyền. Recipient dùng portal M10.
- Lệnh và dữ liệu: M06 · `listEnvelopes` và `getEnvelope` nhận bộ lọc hoặc ID, trả trạng thái M09, version item và tình trạng gửi M18 theo ACL.
- Chuyển trạng thái: Lọc tập được phép trước đếm và phân trang. DRAFT chưa có snapshot. SENT chưa có thao tác recipient. Đọc không chuyển trạng thái và không giữ khóa qua truy xuất file.
- Từ chối: Không suy ra COMPLETED từ SMTP, link đã mở hoặc chữ ký đơn lẻ. Revoke chặn cả metadata và email người nhận.
- Cần chốt: Giới hạn projection lịch sử và chi tiết delivery cho từng quyền xem.

## Kịch bản nghiệp vụ

- Mô tả/giá trị: Sender theo dõi tiến độ hồ sơ, bản nào được ký và ai còn chờ.
- Actor/quyền: MEMBER/SENDER ENV_READ theo ownership/ACL; ORG_ADMIN có grant; recipients chỉ thông qua M10. Pre: workspace access.
- Main: lọc DRAFT/SENT/IN_PROGRESS/COMPLETED/DECLINED/CANCELLED/EXPIRED theo status catalog → mở detail có snapshot items/version, recipients status, timeline, delivery status → điều hướng hành động hợp lệ M09, download final M10/M13. Alt: loading/empty/no access; retry email qua M18; xem activity khi có quyền. Exception: stale status, concurrent signing/state change, quyền revoke; refresh hoặc từ chối action thay vì sai state.
- Post: không sửa trạng thái nếu chỉ xem; chuyển tiếp command M09 cho hủy/nhắc. BR05-03–04, BR06-01; security: status list và recipient email không lộ ngoài ACL; không để SYSTEM_ADMIN mặc định xem file.
- Dep M09/M14/M18, F06-04. [Vùng UI](#giao-diện).

## Stable acceptance criteria
| AC ID | Kết quả cần quan sát | Phạm vi |
|---|---|---|
| AC-F06-05-01 | sender thấy đúng trạng thái recipient và item phiên bản; tenant B thấy 0; completed chỉ hiển thị completed nếu all required workflow done; trạng thái email không nhầm với trạng thái ký. | P0 slice; phase expanded AC review |

## Logical implementation context

### Intent and acceptance linkage
- Capability: View scoped envelope summary/detail and available actions.

### Decision logic and guard
Authorize ownership/explicit grant plus tenant membership before filtering, counting or returning any recipient metadata; recipient-only views through portal. Read latest authoritative lifecycle and delivery attempt state separately.

### Request, state and data flow
1. Resolve actor, authoritative resource version/state, permission and scope from server; validate inputs and relevant current policy (not UI authority).
2. Read-only projection combines immutable snapshot, recipient committed status, audit subset and delivery state; refresh current state before commands. No cross-tenant joins or client-generated status.
3. Display terminal/in-progress/draft distinctly; controls only for allowed transitions, direct action still checked server-side. Missing artifact/final not ready shows truth; retry delivery does not rewrite business state.
4. Failure path must not publish a transition or expose forbidden resource facts; show bounded safe result. Evaluate stale inputs explicitly. Verify exact state/effect inside relevant owner boundary.

### Failure/edge verification and user story
Cross-tenant guessed envelope not found or generic scope denial; actual status progress from two signer fixtures; mail failure shown independent; stale cancel control cannot affect completed envelope.


## Slice S04 activation and implementation sequence (proposed, NOT_RUN)
**Gate:** P04; **AC:** AC-F06-05-01. No implementation until prerequisite minimum capabilities and mandatory PoC evidence.

| Task | Target / observable result | Verification |
|---|---|---|
| F06-05-A | Inspect actual source, current scope/permissions, compare dependencies; record P04 proof and selected logical design. | Reconciled plan/paths, no future physical contracts. |
| F06-05-B | View scoped envelope summary/detail and available actions. Freeze only needed current-slice contracts and add owner guard/command. | Real positive and denial/validation test per technical spec. |
| F06-05-C | Implement transaction/state transitions and relevant integrations; validate fault/retry/revocation behavior without speculative infrastructure. | Cross-tenant guessed envelope not found or generic scope denial; actual status progress from two signer fixtures; mail failure shown independent; stale cancel control cannot affect completed envelope. |
| F06-05-D | Wire only applicable approved UI/real API or worker boundary; demonstrate expected state/errors and update docs from actual code. | AC-F06-05-01; actual integration and browser/technical evidence, no mock completion. |

## Giao diện

<!-- BEGIN SCREEN CONTEXT -->
| Màn hình | Route | Operation thuộc vùng | Thiết kế |
| --- | --- | --- | --- |
| [Screen S14 · Envelope list](../../screens/S14_envelope-list/spec.md) | /w/:workspaceId/envelopes | Chưa mở | NOT_DESIGNED |
| [Screen S19 · Envelope detail](../../screens/S19_envelope-detail/spec.md) | /w/:workspaceId/envelopes/:envelopeId | Chưa mở | NOT_DESIGNED |
<!-- END SCREEN CONTEXT -->

## Ca kiểm thử

### Kiểm chứng theo tình huống

TC-F06-05-01 → AC-F06-05-01 · NOT_RUN. Gửi thành công tới A, giữ người nhận chưa thao tác. Kiểm API trả SENT dù SMTP ACCEPTED, đọc lặp không tăng revision. Tenant B không lấy được detail, count hay địa chỉ A.
