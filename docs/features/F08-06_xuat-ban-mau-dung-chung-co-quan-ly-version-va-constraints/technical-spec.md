# F08-06 — Xuất bản mẫu dùng chung có quản lý version và constraints

<!-- BEGIN FEATURE CONTEXT -->
Rank 63 · M08 Template Management · P1 · Slice S09 · [LOGICAL](../../system/implementation-status.md#design-readiness)

- Phụ thuộc F03-03, F07-06, F08-01, F08-02, F08-03, F08-04 · [gate](../../system/vertical-slices.md) P09 · [support](../../system/dependency-graph.md) —
- [BR](../../system/business-rules.md) BR-24, BR-33 · [Security](../../system/security-invariants.md) SEC-02, SEC-03, SEC-04, SEC-10 · [quyền](../../system/permissions.md) · [WF-24](../../flows/WF-24_template-m08-m07.md), [WF-30](../../flows/WF-30_compose-template.md)
- [Mô hình logic](../../system/domain-model.md#logical-erd) · BE dự kiến apps/api/src/modules/template/. Chưa mở DDL, HTTP mới hoặc code cho toàn feature.
<!-- END FEATURE CONTEXT -->

## Quyết định nghiệp vụ

- Chủ thể và quyền: Editor sửa cấu hình, publisher duyệt theo policy khi bật P2. Member cần quyền dùng hiện hành.
- Lệnh và dữ liệu: M08 · `publishSharedTemplate` nhận revision đã review, ràng buộc role/field và phạm vi chia sẻ. Trả phiên bản đã pin chính sách.
- Chuyển trạng thái: P1 giới hạn chia sẻ trong workspace. P2 ràng buộc quyết định duyệt với digest, kiểm lại constraint khi clone, sửa và SEND.
- Từ chối: Sửa sau review làm cũ quyết định. Clone không thể tự xóa trường bị khóa hoặc hạ yêu cầu consent.
- Cần chốt: Điều kiện tách người duyệt khỏi editor và ngoại lệ có thể override kèm audit.

## Kịch bản nghiệp vụ

- Phase: P1 share/use permissions trong workspace, P2 reviewer gate và role/field locked policy.
- Actor: TEMPLATE_EDITOR/authorized TEMPLATE_PUBLISHER, MEMBER use. Main: draft→review/publish revision, ACL cho nhóm, thiết lập must-use roles/locked fields/reusable metadata, user tạo envelope từ published draft clone; alt personal template; exc publish thiếu role/required, role lock bypass, obsolete rev.
- Perm/security: editor ≠ publisher khi policy cần, version tag và lineage, verify user permissions at use/send; không nhân nội dung PII đã fill, không copy key/cert/signature; no compulsory policy weakens consent.
- Dependencies: F08-01, F08-02, F08-03, F08-04, F03-05, F07-06. Screen: S20, S21, S41. Workflow: WF-24, WF-30.


- Source: DS-TEMPLATE, DS-E.

## Stable acceptance criteria
| AC ID | Kết quả cần quan sát | Phạm vi |
|---|---|---|
| AC-F08-06-01 | chỉ publisher được publish nếu gate enabled; locked required field không xóa trong clone hoặc phải explicit authorized override; v2 không đổi envelope đã gửi từ v1; archive v1 stops new use, không ảnh hưởng history. | P1 proposed |

## Backend logical implementation (activation-gated)

- **Lệnh:** template editor creates draft, authorized publisher optionally reviews per workspace policy then publishes immutable version; group/profile grants resolved through F03-05 only when active, use/edit/publish not same permission. Input locked field/role/default constraints with explicit version refs, review must bind draft digest/revision and be reevaluated on edits.
- **Durable/guard:** existing template lifecycle with publication decision/audit; avoid separate permission system; actual scoped template ACL and locked constraint config pin with published revision. Clone F08-03 enforces locked required fields/role rules on edit and SEND; override only separately authorized and explicit recorded, cannot weaken consent/auth. Archive blocks new use per F08-04, historical pinned envelopes untouched.
- **Test / AC-F08-06-01:** reviewer gate distinct publisher denied otherwise; mutation after review stale; locked field deletion denied unless authorized policy override; v2 does not affect sent v1; unauthorized group/archived version cannot use. [Vendor template concept](https://developers.docusign.com/docs/esign-rest-api/esign101/concepts/templates/).

## Giao diện

<!-- BEGIN SCREEN CONTEXT -->
| Màn hình | Route | Operation thuộc vùng | Thiết kế |
| --- | --- | --- | --- |
| [Screen S20 · Template list](../../screens/S20_template-list/spec.md) | /w/:workspaceId/templates | Chưa mở | NOT_DESIGNED |
| [Screen S21 · Template editor](../../screens/S21_template-editor/spec.md) | /w/:workspaceId/templates/:templateId/versions/:templateVersionId/edit | Chưa mở | NOT_DESIGNED |
| [Screen S41 · Template composition](../../screens/S41_template-composition/spec.md) | /w/:workspaceId/templates/compositions | Chưa mở | NOT_DESIGNED |
<!-- END SCREEN CONTEXT -->

## Ca kiểm thử

### Kiểm chứng theo tình huống

TC-F08-06-01 → AC-F08-06-01 · NOT_RUN. Bật policy P2, để editor duyệt thiếu quyền rồi publisher duyệt revision cũ. Kiểm DB không có bản công bố. Sau khi duyệt đúng revision, thử xóa required field bị khóa trong clone, API phải chặn.
