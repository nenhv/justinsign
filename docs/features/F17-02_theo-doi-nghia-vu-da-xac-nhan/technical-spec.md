# F17-02 — Theo dõi nghĩa vụ đã xác nhận

<!-- BEGIN FEATURE CONTEXT -->
Rank 108 · M17 Agreement Management · P2 · Slice S09 · [LOGICAL](../../system/implementation-status.md#design-readiness)

- Phụ thuộc F17-01 · [gate](../../system/vertical-slices.md) P09 · [support](../../system/dependency-graph.md) —
- [BR](../../system/business-rules.md) BR-21, BR-23, BR-AGR-01, BR-AI-08, BR-AGR-02 · [Security](../../system/security-invariants.md) SEC-02, SEC-10, SEC-13 · [quyền](../../system/permissions.md) · [WF-22](../../flows/WF-22_nghia-vu-thoi-han-m15-m17-m18.md)
- [Mô hình logic](../../system/domain-model.md#logical-erd) · BE dự kiến apps/api/src/modules/agreement/. Chưa mở DDL, HTTP mới hoặc code cho toàn feature.
<!-- END FEATURE CONTEXT -->

## Quyết định nghiệp vụ

- Chủ thể và quyền: Người có agreement.manage xác nhận, assignee còn quyền cập nhật việc của mình.
- Lệnh và dữ liệu: M17 · confirmObligation(sourceRef, owner, due) tạo Obligation có nguồn, kỳ hạn có thể vắng.
- Chuyển trạng thái: Xác nhận của người dùng tạo việc. DONE hoặc CANCELLED kèm lý do không đổi trạng thái envelope.
- Từ chối: Cấm assign ngoài tenant, nguồn chưa review không được tạo việc hoặc reminder.
- Cần chốt: Quy trình chuyển trách nhiệm khi assignee mất quyền.

## Kịch bản nghiệp vụ

- Giá trị: biến dữ liệu trích xuất thành công việc sau ký, không tạo nghĩa vụ pháp lý mới. Actor MEMBER/SENDER có agreement.manage trên record; owner được phân công cập nhật task; điều kiện F17-01, output confirmed hoặc nhập thủ công với nguồn.
- Luồng: chọn điều khoản → review chủ thể/hành động/hạn → chỉ định owner → confirm tạo obligation → owner cập nhật DONE/CANCELLED kèm lý do. Thay thế: thiếu ngày → tạo record không có reminder hoặc giữ draft. Ngoại lệ: date/owner không hợp lệ, không có quyền phân công → từ chối, giữ draft.
- Hậu điều kiện obligation riêng, audit; không viết vào PDF/không tự coi là vi phạm. BR-AGR-01/02, BR-AI-08. Dependency F17-01; F15-03 optional candidate assistance, human can enter source-backed fact manually; F18-02 optional reminder only. Without dates or notifications, explicit obligation record still works. UI: Agreement Detail / Obligations.
- AC: (1) extraction draft không tự tạo obligation; (2) user confirm mới tạo; (3) cấm assign người ngoài tenant; (4) DONE không thay đổi envelope COMPLETED hay chữ ký.

## Stable acceptance criteria
| AC ID | Kết quả cần quan sát | Phạm vi |
|---|---|---|
| AC-F17-02-01 | extraction draft không tự tạo obligation | P2 proposed |
| AC-F17-02-02 | user confirm mới tạo | P2 proposed |
| AC-F17-02-03 | cấm assign người ngoài tenant | P2 proposed |
| AC-F17-02-04 | DONE không thay đổi envelope COMPLETED hay chữ ký. | P2 proposed |

## Backend logical implementation (activation-gated)

**Candidate flow only.** Freeze concrete schema/API and runtime limits after applicable slice gate; follow existing dependency order and [AI/RAG contract](../../system/ai-rag.md). All proofs NOT_RUN.

- **Create:** manager agreement.manage and exact agreement ACL, input confirmed extraction field or source-backed manual obligation (source/version/hash + page/ref), bounded action/title, optional due date/timezone and assigned owner. Extraction DRAFT candidate cannot trigger write; validate active eligible workspace member with access, expected agreement/source revision and typed date/owner. Missing date allowed but no reminder; ambiguous date remains UNKNOWN/draft. No claim legal obligation/violation newly created.
- **State:** explicit human confirm creates tracking record OPEN once under idempotent command and local transaction + safe audit, preserving evidence/reviewer and obligation revision. Assigned authorized owner or manager marks DONE/CANCELLED with reason and expected revision; terminal actions no implicit reopen, competing changes CAS one wins. Optional F18-02 deterministic reminder based on confirmed date and policy only; status change cancels pending schedule when appropriate, no email to counterparty automatically.
- **Data/read:** minimal obligation identity linked immutable agreement source + owner + action/date/state/provenance/revision/history via existing audit; no separate task engine; agreement/signing state never altered. Re-check agreement ACL and membership on list/detail/update/notify; old assigned owner revoked → deny, manager reassign explicitly with audit.
- **Tests:** AC-F17-02-01 AI draft no obligation; AC-F17-02-02 confirmed creates one despite duplicate command; AC-F17-02-03 outsider/revoked owner denied; AC-F17-02-04 DONE changes only task/audit, final signed SHA and envelope untouched; stale version/conflicting concurrent completion fails and missing date sends nothing. NOT_RUN.

Product reference: [Obligation Management](https://support.docusign.com/s/document-item?_LANG=enus&bundleId=msb1736279079453&language=en_US&topicId=csm1727128259486.html) (extracted and manually created obligations); local reviewer command is TrustSign design.

## Giao diện

<!-- BEGIN SCREEN CONTEXT -->
| Màn hình | Route | Operation thuộc vùng | Thiết kế |
| --- | --- | --- | --- |
| [Screen S31 · Agreement inventory/detail](../../screens/S31_agreement-inventory-detail/spec.md) | /w/:workspaceId/agreements | Chưa mở | NOT_DESIGNED |
<!-- END SCREEN CONTEXT -->

## Ca kiểm thử

### Kiểm chứng với dữ liệu giả lập · NOT_RUN

- TC-F17-02-01 → AC-F17-02-01. Chạy extraction để lại draft. Đối chiếu DB chưa có Obligation hoặc lịch.
- TC-F17-02-02 → AC-F17-02-02. Xác nhận thủ công một nguồn hợp lệ khi tắt AI. Kiểm có việc, chủ thể, nguồn và audit.
- TC-F17-02-03 → AC-F17-02-03. Chọn owner tenant B. Kiểm từ chối và rollback tạo việc.
- TC-F17-02-04 → AC-F17-02-04. Hoàn tất việc trên bản đã ký. So trạng thái COMPLETED và hash revision không đổi.
