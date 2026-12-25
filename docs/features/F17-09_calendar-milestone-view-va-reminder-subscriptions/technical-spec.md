# F17-09 — Calendar/milestone view và reminder subscriptions

<!-- BEGIN FEATURE CONTEXT -->
Rank 114 · M17 Agreement Management · P2 · Slice S09 · [LOGICAL](../../system/implementation-status.md#design-readiness)

- Phụ thuộc F15-03, F17-02, F18-02, F17-03 · [gate](../../system/vertical-slices.md) P09 · [support](../../system/dependency-graph.md) —
- [BR](../../system/business-rules.md) BR-19, BR-23, BR-36, BR-38, BR-AGR-01, BR-AGR-02 · [Security](../../system/security-invariants.md) SEC-02, SEC-10, SEC-13 · [quyền](../../system/permissions.md) · [WF-22](../../flows/WF-22_nghia-vu-thoi-han-m15-m17-m18.md)
- [Mô hình logic](../../system/domain-model.md#logical-erd) · BE dự kiến apps/api/src/modules/agreement/. Chưa mở DDL, HTTP mới hoặc code cho toàn feature.
<!-- END FEATURE CONTEXT -->

## Quyết định nghiệp vụ

- Chủ thể và quyền: Người có agreement.read quản đăng ký nhắc cho chính mình.
- Lệnh và dữ liệu: M17 · subscribeMilestone(markerRevision, offsets, zone) ràng buộc mốc đã xác nhận với subscription.
- Chuyển trạng thái: Mốc notice, expiry và renewal cần dữ liệu xác nhận qua F17-03. Nếu thiếu, chỉ hiển thị ngày nghĩa vụ đã xác nhận. Giữ ngày địa phương, lên lịch qua M18, đổi mốc hủy lịch cũ và kiểm ACL lại khi gửi.
- Từ chối: Không dùng mốc chưa rõ, lỗi chuyển phát không đổi nghĩa vụ.
- Cần chốt: Cách xử lý giờ địa phương trùng hoặc thiếu khi đổi mùa.

## Kịch bản nghiệp vụ

- **Phase:** P2. **Actor/permission:** MEMBER agreement.read + subscription.manage for self; owner được cấp agreement.manage có thể assign task qua F17-02. **Giá trị:** calendar các notice/expiry/obligation dates đã xác nhận, nhắc nhiều mốc theo preference.
- **Pre/Main/alt/exception:** xem confirmed metadata/timezone → chọn event/lead offsets allowed → người dùng xác nhận subscription → schedule canonical F18-02 event → ACL lại trước delivery → calendar/task acknowledgement. Ngày thiếu/nguồn mâu thuẫn không schedule; edit/cancel version hủy events cũ; delivery retry không duplicate schedule.
- **Post/security:** không tự gia hạn/hủy/gửi đối tác hoặc ký hợp đồng; notify chính người đã đăng ký, nội dung tối thiểu/không PDF/token; unconfirmed extraction không trigger.
- **Liên hệ nghiệp vụ, gồm cả nhánh tùy chọn khi dùng:** F17-02/03, F18-02/03, F15-03. Thứ tự triển khai theo hard dependency trong roadmap. Xem Screen và WF ở đầu technical-spec.


- **Nguồn:** [Agreement Manager renewals/obligations](https://www.docusign.com/products/platform/agreement-manager), [Agreement List Table notifications](https://support.docusign.com/s/document-item?_LANG=esxm&bundleId=msb1736279079453&language=en_US&topicId=yjz1702945473104.html).

## Stable acceptance criteria
| AC ID | Kết quả cần quan sát | Phạm vi |
|---|---|---|
| AC-F17-09-01 | notice date 30 ngày trước expiry đã confirm tạo đúng lead offset/timezone; đổi date hủy reminder cũ; ACL revoke drop notification; delivery lỗi không đổi obligation status. | P2 proposed |

## Backend logical implementation (activation-gated)

**Candidate flow only.** Freeze concrete schema/API and runtime limits after applicable slice gate; follow existing dependency order and [AI/RAG contract](../../system/ai-rag.md). All proofs NOT_RUN.

- **Calendar:** live agreement.read, authorized current workspace records, explicit bounded date range/timezone preferences, show only confirmed obligation/notice/expiry/renewal milestones from owner state and real revisions. UNKNOWN/missing/conflicted dates not scheduled/guessed; date-only semantics preserve local day. Filter ACL before counts/list; not separate calendar authority.
- **Subscribe:** subscription.manage for self + read exact target, input confirmed event kind/identity + expected date revision, allowed lead offsets/channel preference; validate bounds and timezone/day conversion, display resulting due instant before explicit confirmation. Save/update/cancel minimal subscription revision with audit; reuse F18-02 typed schedule intent keyed target/date revision/user/offset, unique logical delivery so duplicate/retry doesn't produce extra send. Date edits/role or ACL revocation supersede/cancel stale pending intents, worker rechecks current revision/eligibility before dispatch; no blind retry UNKNOWN.
- **Read/data:** subscriptions private to authorized subscriber, protected notification minimal and internal only; no PDF/bearer in payload or counterparty auto-contact. Failure leaves milestone/obligation state unchanged. Derive calendar from current confirmed data instead of calendar-event duplicate store; no separate scheduler/automation engine.
- **Tests:** AC-F17-09-01 confirmed notice 30 days before expiry and lead offsets/timezone correct on synthetic DST fixture; change date invalidates old intent, duplicate retry no duplicate delivery; ACL revoke before dispatch drops notification; delivery failure does not mark DONE or renew contract. NOT_RUN.

## Giao diện

<!-- BEGIN SCREEN CONTEXT -->
| Màn hình | Route | Operation thuộc vùng | Thiết kế |
| --- | --- | --- | --- |
| [Screen S31 · Agreement inventory/detail](../../screens/S31_agreement-inventory-detail/spec.md) | /w/:workspaceId/agreements | Chưa mở | NOT_DESIGNED |
| [Screen S32 · Notifications](../../screens/S32_notifications/spec.md) | /w/:workspaceId/notifications | Chưa mở | NOT_DESIGNED |
| [Screen S63 · Worksheets, portfolio reports & calendar](../../screens/S63_worksheets-portfolio-reports-calendar/spec.md) | /w/:workspaceId/agreements/insights | Chưa mở | NOT_DESIGNED |
<!-- END SCREEN CONTEXT -->

## Ca kiểm thử

### Kiểm chứng với dữ liệu giả lập · NOT_RUN

- TC-F17-09-01 → AC-F17-09-01. Chọn nhắc trước 30 ngày rồi thay mốc, kiểm hàng đợi không dùng lịch cũ. Thu hồi ACL trước gửi, đối chiếu Mailpit trống và trạng thái nghĩa vụ không đổi.
