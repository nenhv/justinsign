# F17-03 — Theo dõi ngày hết hạn/gia hạn

<!-- BEGIN FEATURE CONTEXT -->
Rank 109 · M17 Agreement Management · P2 · Slice S09 · [LOGICAL](../../system/implementation-status.md#design-readiness)

- Phụ thuộc F17-01, F18-02 · [gate](../../system/vertical-slices.md) P09 · [support](../../system/dependency-graph.md) —
- [BR](../../system/business-rules.md) BR-18, BR-23, BR-AGR-02, BR-NOT-02, BR-AGR-01 · [Security](../../system/security-invariants.md) SEC-02, SEC-10, SEC-13 · [quyền](../../system/permissions.md) · [WF-22](../../flows/WF-22_nghia-vu-thoi-han-m15-m17-m18.md)
- [Mô hình logic](../../system/domain-model.md#logical-erd) · BE dự kiến apps/api/src/modules/agreement/. Chưa mở DDL, HTTP mới hoặc code cho toàn feature.
<!-- END FEATURE CONTEXT -->

## Quyết định nghiệp vụ

- Chủ thể và quyền: Người quản hợp đồng có ACL và quyền xác nhận mốc theo nguồn.
- Lệnh và dữ liệu: M17 · confirmMilestone(kind, value, zone, source) tạo RenewalMarker phân biệt hạn, báo trước và gia hạn.
- Chuyển trạng thái: Thay revision đã duyệt hủy lịch cũ qua M18 và giữ audit. Dùng F18-02 khi tạo nhắc.
- Từ chối: Thiếu mốc gốc hoặc nguồn xung đột giữ UNKNOWN, không suy ra ngày.
- Cần chốt: Cách tính theo ngày làm việc và dữ liệu lịch được duyệt.

## Kịch bản nghiệp vụ

- Giá trị: gợi nhớ mốc cần xem xét; phân biệt ngày hết hạn, notice deadline, renewal. Actor MEMBER/SENDER agreement.manage; điều kiện F17-01 và nguồn điều khoản/nhập tay; reviewer xác nhận timezone/date/loại.
- Luồng: đề xuất candidate → mở nguồn → xác nhận giá trị/date/tz/chủ thể → chọn reminder tùy chính sách → cập nhật review status. Thay thế: ngày tương đối không xác định vì thiếu ngày bắt đầu → giữ UNKNOWN; nhập manual có lý do. Ngoại lệ: điều khoản mâu thuẫn → cần review, không tạo lịch tự động.
- Hậu điều kiện reminder event chỉ từ confirmed dates; không tự gia hạn/hủy hợp đồng. BR-AGR-02, BR-NOT-02. Dependency F17-01; F15-03 optional extraction, manual source-backed date allowed; F18-02 for reminder delivery, not to record dates. UI: Agreement Detail / Dates.
- AC: (1) “báo trước 30 ngày” không được coi là ngày hết hạn nếu thiếu ngày kết thúc; (2) chỉ ngày confirmed được nhắc; (3) thay mốc hủy nhắc cũ/giữ audit; (4) không tự gửi email đối tác hoặc sửa hợp đồng.

## Stable acceptance criteria
| AC ID | Kết quả cần quan sát | Phạm vi |
|---|---|---|
| AC-F17-03-01 | “báo trước 30 ngày” không được coi là ngày hết hạn nếu thiếu ngày kết thúc | P2 proposed |
| AC-F17-03-02 | chỉ ngày confirmed được nhắc | P2 proposed |
| AC-F17-03-03 | thay mốc hủy nhắc cũ/giữ audit | P2 proposed |
| AC-F17-03-04 | không tự gửi email đối tác hoặc sửa hợp đồng. | P2 proposed |

## Backend logical implementation (activation-gated)

**Candidate flow only.** Freeze concrete schema/API and runtime limits after applicable slice gate; follow existing dependency order and [AI/RAG contract](../../system/ai-rag.md). All proofs NOT_RUN.

- **Review date:** manager agreement.manage + exact source ACL, choose date kind EXPIRY/NOTICE/RENEWAL (distinct), candidate extraction or source-backed manual input, exact hash/page/span, date precision/timezone and expected metadata revision. Validate real dates/timezone; relative phrase may compute only with separately confirmed base and unambiguous rule, preserve base evidence; '30 days notice' without end date remains UNKNOWN, conflicting source needs review. Never fabricate absolute calendar.
- **Confirm/update:** explicit authorized human confirmation updates confirmed milestone revision and audit under CAS. Preserve previous values/source, cancel/supersede old pending reminder references in same owner transaction or deterministic intent; schedule only after confirmed complete date and explicit authorized reminder policy via F18-02. Date-only local day stays distinct from UTC instant, resolve local boundaries consistently. Failed mailing doesn't change date/contract.
- **Data:** reuse confirmed metadata provenance and minimal tracking milestone reference if needed; no separate renewal engine or automatic expiry/termination; store only subscription/schedule actually selected. List/reminder dispatch rechecks current date revision, recipient ACL, workspace permission; stale pending event canceled/no send, no duplicate by logical schedule identity.
- **Tests:** AC-F17-03-01 relative notice without end UNKNOWN; AC-F17-03-02 only confirmed source/date schedules; AC-F17-03-03 date edit invalidates old scheduled intent and audit retained (race worker vs update); AC-F17-03-04 no counterparty contact or modification/renewal of agreement, DST/date-only fixture correct. NOT_RUN.

## Giao diện

<!-- BEGIN SCREEN CONTEXT -->
| Màn hình | Route | Operation thuộc vùng | Thiết kế |
| --- | --- | --- | --- |
| [Screen S31 · Agreement inventory/detail](../../screens/S31_agreement-inventory-detail/spec.md) | /w/:workspaceId/agreements | Chưa mở | NOT_DESIGNED |
| [Screen S32 · Notifications](../../screens/S32_notifications/spec.md) | /w/:workspaceId/notifications | Chưa mở | NOT_DESIGNED |
<!-- END SCREEN CONTEXT -->

## Ca kiểm thử

### Kiểm chứng với dữ liệu giả lập · NOT_RUN

- TC-F17-03-01 → AC-F17-03-01. Chỉ có cụm báo trước 30 ngày. So metadata chưa có ngày hết hạn, không có lịch.
- TC-F17-03-02 → AC-F17-03-02. Nhập ngày nháp rồi xác nhận. So chỉ sau confirm mới có lịch hợp lệ.
- TC-F17-03-03 → AC-F17-03-03. Sửa ngày đã xác nhận. Kiểm lịch cũ bị hủy, revision trước có audit.
- TC-F17-03-04 → AC-F17-03-04. Đến giờ nhắc. So Mailpit không có mail tự gửi đối tác, hash agreement không đổi.
