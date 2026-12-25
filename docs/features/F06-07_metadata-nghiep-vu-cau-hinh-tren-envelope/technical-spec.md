# F06-07 — Metadata nghiệp vụ cấu hình trên envelope

<!-- BEGIN FEATURE CONTEXT -->
Rank 79 · M06 Envelope Management · P1 · Slice S09 · [LOGICAL](../../system/implementation-status.md#design-readiness)

- Phụ thuộc F04-03, F06-03, F06-04, F06-05, F14-01 · [gate](../../system/vertical-slices.md) P09 · [support](../../system/dependency-graph.md) —
- [BR](../../system/business-rules.md) BR-06, BR-07, BR-29, BR-30, BR-32 · [Security](../../system/security-invariants.md) SEC-02, SEC-04, SEC-08, SEC-10, SEC-11 · [quyền](../../system/permissions.md) · [WF-07](../../flows/WF-07_recipient-field-m06-m07.md), [WF-35](../../flows/WF-35_report-export-archive-retention.md)
- [Mô hình logic](../../system/domain-model.md#logical-erd) · BE dự kiến apps/api/src/modules/envelope/. Chưa mở DDL, HTTP mới hoặc code cho toàn feature.
<!-- END FEATURE CONTEXT -->

## Quyết định nghiệp vụ

- Chủ thể và quyền: Quản trị viên có quyền quản lý định nghĩa, sender có quyền nhập. Đọc và xuất cần quyền riêng trên hồ sơ và trường.
- Lệnh và dữ liệu: M06 · `setEnvelopeMetadata` nhận key, giá trị typed và schema gắn vào draft, trả bản đã validate.
- Chuyển trạng thái: Lưu theo revision, pin định nghĩa cần thiết khi SEND, giữ nguyên PDF. Thay nhãn sau gửi không sửa evidence.
- Từ chối: Chặn SEND nếu thiếu required, loại giá trị ẩn khỏi filter và export cho người thiếu quyền.
- Cần chốt: Danh sách metadata phải đóng băng cùng nội dung so với nhãn chỉ phục vụ hiển thị.

## Kịch bản nghiệp vụ

- Phase: P1 fields text/list required, P2 quy tắc schema/version. Actor: ORG_ADMIN schema, SENDER fill.
- Main: define custom metadata (mã hợp đồng, bộ phận, đối tác), validate, lưu nháp, freeze metadata version cần thiết khi send; lọc/sort/export theo ACL; alt optional/empty. Exc schema stale, required thiếu, values invalid.
- Perm/security: env.metadata.manage/edit/read; không đưa secrets/PII không cần vào query/export; metadata không thay bytes PDF hay ký; thay metadata sau send cần event riêng (không ghi đè evidence).
- Dependencies: F06-03, F06-04, F06-05, F04-03, F14-01. Screen: S18, S19, S40, S37. Workflow: WF-07, WF-35.


- Source: DS-META.

## Stable acceptance criteria
| AC ID | Kết quả cần quan sát | Phạm vi |
|---|---|---|
| AC-F06-07-01 | missing required block send; sửa display label không đổi schema pinned cũ; filter chỉ tài nguyên có ACL; export không bao gồm hidden field values. | P1 proposed |

## Backend logical implementation (activation-gated)

- **Lệnh:** ORG_ADMIN env.metadata.manage định nghĩa key ổn định, label, type text/list, required/options và visibility; SENDER env.metadata.edit gán giá trị trên DRAFT. Không reuse key đổi kiểu/nghĩa trái schema đang dùng; validate key unique, options distinct, text bounded, explicit nullable/required; P1 fixed minimum, P2 upgrade schema version theo policy.
- **Durable/guard:** lưu schema/values trong representation metadata có thể version/pin tới draft revision; không tạo 1 table cho mỗi custom field. CAS draft; preflight validate required theo definition được pin; SEND manifest chỉ pin metadata cần thiết, không thay PDF bytes. Post-send metadata phi nội dung nếu được phép append event riêng và giữ giá trị lịch sử; material change F06-08. Query filter/sort/export chỉ tập envelopes được ACL và visible keys, không leak count/hidden values qua search/export.
- **Test / AC-F06-07-01:** thiếu required hoặc unknown option reject send; sửa label/version giữ snapshot cũ; filter/export A chỉ A; hidden field không xuất hay ảnh hưởng inference; stale schema save conflict. Không nhầm metadata nội bộ với signed clause.

## Giao diện

<!-- BEGIN SCREEN CONTEXT -->
| Màn hình | Route | Operation thuộc vùng | Thiết kế |
| --- | --- | --- | --- |
| [Screen S18 · Review & send](../../screens/S18_review-send/spec.md) | /w/:workspaceId/envelopes/:envelopeId/review | Chưa mở | NOT_DESIGNED |
| [Screen S19 · Envelope detail](../../screens/S19_envelope-detail/spec.md) | /w/:workspaceId/envelopes/:envelopeId | Chưa mở | NOT_DESIGNED |
| [Screen S40 · Reports](../../screens/S40_reports/spec.md) | /w/:workspaceId/reports | Chưa mở | NOT_DESIGNED |
| [Screen S37 · Workspace policies & delegation](../../screens/S37_workspace-policies-delegation/spec.md) | /w/:workspaceId/settings/access | Chưa mở | NOT_DESIGNED |
<!-- END SCREEN CONTEXT -->

## Ca kiểm thử

### Kiểm chứng theo tình huống

TC-F06-07-01 → AC-F06-07-01 · NOT_RUN. Lập key Department bắt buộc. Để trống khi SEND, kiểm DB chưa có snapshot. Bổ sung và gửi, đổi label rồi đối chiếu manifest cũ và bản export hạn chế quyền không lộ giá trị.
