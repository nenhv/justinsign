# F03-08 — Branding workspace và hồ sơ gửi/ký

<!-- BEGIN FEATURE CONTEXT -->
Rank 55 · M03 Organization & Workspace · P1 · Slice S09 · [LOGICAL](../../system/implementation-status.md#design-readiness)

- Phụ thuộc F03-03, F06-03, F18-01 · [gate](../../system/vertical-slices.md) P09 · [support](../../system/dependency-graph.md) —
- [BR](../../system/business-rules.md) BR-03, BR-04, BR-34, BR-38 · [Security](../../system/security-invariants.md) SEC-01, SEC-02, SEC-10, SEC-15 · [quyền](../../system/permissions.md) · [WF-34](../../flows/WF-34_manage-delegate-permission.md), [WF-07](../../flows/WF-07_recipient-field-m06-m07.md)
- [Mô hình logic](../../system/domain-model.md#logical-erd) · BE dự kiến apps/api/src/modules/workspace/. Chưa mở DDL, HTTP mới hoặc code cho toàn feature.
<!-- END FEATURE CONTEXT -->

## Quyết định nghiệp vụ

- Chủ thể và quyền: Brand manager được ủy quyền cùng workspace, sender chỉ chọn revision đã publish.
- Lệnh và dữ liệu: M03 · publishBrand(expectedRevision, assets) trả BrandVersion. M06 ghim lựa chọn, M18 dùng khi render.
- Chuyển trạng thái: Kiểm asset và preview trước publish. Bản đã tham chiếu vẫn nguyên vẹn qua thay đổi sau này.
- Từ chối: Từ chối script, tracking, brand tenant khác hoặc nội dung che cảnh báo trust.
- Cần chốt: Chốt palette, asset được phép và quy tắc fallback về mặc định.

## Kịch bản nghiệp vụ

- Phase: P1 cơ bản, P2 multiple brand theo group, không sao chép logo Docusign.
- Actor: ORG_ADMIN, SENDER có quyền brand.use. Main: upload logo của workspace, bảng màu/font an toàn, preview email/portal, select published brand revision trong draft; alt default neutral brand. Exc logo unsafe, HTML/script/link không allow, brand revoked.
- Perm/security: brand.manage/brand.use scoped, sanitize ảnh và text, URL allowlist, tên provider/tenant rõ; không làm giả màn xác thực hay che warning/trust; frozen brand reference trong envelope.
- Dependencies: F03-03, F06-03, F18-01. Screen: S37, S18, S23. Workflow: WF-34, WF-07.


- Source: DS-BRAND, DS-E.

## Stable acceptance criteria
| AC ID | Kết quả cần quan sát | Phạm vi |
|---|---|---|
| AC-F03-08-01 | brand A không dùng được ở tenant B; sửa brand không thay email lịch sử/appearance đã ký; preview và email dùng đúng revision; HTML/script bị từ chối. | P1 proposed |

ROADMAP / S09 (workspace expansion; không phải S02 hiện tại). Physical schema, exact API, tasks not frozen. Read requirements, [system domain model](../../system/domain-model.md), [vertical slice plan](../../system/vertical-slices.md). Design only when selected using the [active feature template](../../system/engineering.md) and [current delivery roadmap](../../development-roadmap.md); previous D03/D04 guesses archived in baseline ZIP, not implementation requirements.

## Backend logical implementation (activation-gated)

1. **Brand preparation.** Authorized admin updates approved visual fields only: logo/private raster, safe color/font tokens, text of bounded length and allowlisted links; reject arbitrary HTML/CSS/script or external tracking. Create draft revision, preview same render inputs used for email/portal; fresh approval per policy before publish; default neutral brand when not entitled. No fake identity authority or hiding warnings/trust elements.
2. **Publish/use.** Under workspace and expected brand revision, validate active manager/permission, publish immutable revision and deactivate old choices without deleting referenced version. Sender selects only published same-workspace permitted brand in draft. On send pin exact version/digest in envelope snapshot; M18 renderer and portal resolve it, no mutable current-brand fallback. Revoked brand not selectable for new drafts; history/old messages remain unchanged.
3. **Data/edge.** Reuse workspace settings/private asset storage; version brand only because sent content pins it. No separate render service or per-user theme duplicate needed. Optional multiple brands/group restriction only upon P2 activation; render failure returns safe neutral pre-send error rather than wrong tenant's logo.
4. **AC-F03-08-01 fixture (NOT_RUN).** Brand A never accessible/selectable in B, reject SVG/script/unsafe URL; preview/send pin same revision; change/revoke after send does not alter sent email/appearance, trust warnings remain visible.
Product reference: [DocuSign signing/sending brands](https://support.docusign.com/s/document-item?bundleId=pik1583277475390&language=en_US&topicId=zjl1583277333205.html).

## Giao diện

<!-- BEGIN SCREEN CONTEXT -->
| Màn hình | Route | Operation thuộc vùng | Thiết kế |
| --- | --- | --- | --- |
| [Screen S37 · Workspace policies & delegation](../../screens/S37_workspace-policies-delegation/spec.md) | /w/:workspaceId/settings/access | Chưa mở | NOT_DESIGNED |
| [Screen S18 · Review & send](../../screens/S18_review-send/spec.md) | /w/:workspaceId/envelopes/:envelopeId/review | Chưa mở | NOT_DESIGNED |
| [Screen S23 · Signing/approval portal](../../screens/S23_signing-approval-portal/spec.md) | /sign/:assignmentId/review | Chưa mở | NOT_DESIGNED |
<!-- END SCREEN CONTEXT -->

## Ca kiểm thử

### Kiểm chứng với dữ liệu giả lập · NOT_RUN

- TC-F03-08-01 → AC-F03-08-01. Publish v2 rồi gửi lại preview của v1 đã ghim. So nội dung mail synthetic và DB vẫn dùng v1. Thử script bị từ chối trước publish.
