# F21-03 — Form instances, link/email, prefill và standalone submissions

<!-- BEGIN FEATURE CONTEXT -->
Rank 125 · M21 Web Forms & Document Generation · P2 · Slice S09 · [LOGICAL](../../system/implementation-status.md#design-readiness)

- Phụ thuộc F01-04, F03-04, F18-01, F21-01 · [gate](../../system/vertical-slices.md) P09 · [support](../../system/dependency-graph.md) —
- [BR](../../system/business-rules.md) BR-05, BR-06, BR-33, BR-35 · [Security](../../system/security-invariants.md) SEC-02, SEC-03, SEC-04, SEC-10, SEC-13 · [quyền](../../system/permissions.md) · [WF-55](../../flows/WF-55_form-design-instance.md)
- [Mô hình logic](../../system/domain-model.md#logical-erd) · BE dự kiến apps/api/src/modules/forms/. Chưa mở DDL, HTTP mới hoặc code cho toàn feature.
<!-- END FEATURE CONTEXT -->

## Quyết định nghiệp vụ

- Chủ thể và quyền: Publisher ghim chính sách tiếp nhận, filler chỉ mở FormInstance có proof hợp lệ.
- Lệnh và dữ liệu: M21 · createFormInstance chọn FormDefinitionVersion, prefill cho phép và hạn truy cập. Submit tạo Submission.
- Chuyển trạng thái: Kiểm điều kiện hiển thị ở server, ghi một submission cho lần nộp, không cấp session hay quyền ký.
- Từ chối: Chặn token hết hạn, bị revoke hoặc nhầm instance trước đọc cả giá trị điền sẵn.
- Cần chốt: Mức dữ liệu cho phép với public form và thời hạn xóa bản dở.

## Kịch bản nghiệp vụ

- **Phase:** P2. **Actor/permission:** form.publisher/form.instance.create, filler with scoped invitation/session or public data-entry link explicit policy. **Giá trị:** thu dữ liệu từ khách hàng/nội bộ trên một instance đúng schema, có thể gửi mail link hoặc mở embedded later.
- **Pre/Main/alt/exception:** create instance from published version → server-side prefill permitted fields + opaque unique token/expiry → fill pages/save progress/version + validate server → explicit submit idempotently → authorized view/download typed submissions. Expired token or invalid input → reject; duplicate submission returns same ID. Public link rate limited, limited PII and terms notice.
- **Post/security:** form submission immutable snapshot, ACL+retention, no PII in URL/log; embed via allowed origin optional P3; form access grants no document/envelope membership; authentication/eID/consent signature use F10/M11/M12 later.
- **Liên hệ nghiệp vụ, gồm cả nhánh tùy chọn khi dùng:** F21-01, F01-04, F18-01, F03-04. Thứ tự triển khai theo hard dependency trong roadmap. Xem Screen và WF ở đầu technical-spec.


- **Nguồn:** [Web Forms API](https://developers.docusign.com/docs/web-forms-api/), [Prefill](https://developers.docusign.com/docs/web-forms-api/plan-integration/prefill-instance-fields/), [API and UI functionality](https://developers.docusign.com/docs/web-forms-api/web-forms-101/api-ui-functionality/).

## Stable acceptance criteria
| AC ID | Kết quả cần quan sát | Phạm vi |
|---|---|---|
| AC-F21-03-01 | token wrong instance cannot view data; prefilled server-approved values; resubmit no duplicate; hidden/internal fields not exposed; submission not signature; revoked token read denied. | P2 proposed |

## Backend logical implementation (activation-gated)

**Logical owner/design candidate only.** Names below describe use cases, not frozen API paths, DB tables or verified source. Actual physical contract and scoped BE test plan frozen only at activation; current trust rules and existing AC IDs remain authoritative.

- `createFormInstance` form.publisher/instance.create pins published version, authorized prefill only allowed read fields, explicit access policy (scoped filler or public minimal data intake), expiry and opaque proof; no raw token in app DB/log/URLs beyond controlled link mechanism. Reuse existing typed invitation/delivery pattern only purpose-separated; public link not account/sign/envelope authority. Validate current policy and consent/retention; no external egress P3.
- `saveProgress` filler exact live proof+instance+schema revision under version CAS, evaluate visibility server-side, reject hidden/unknown/invalid input and client prefill override; no global data access. `submitForm` validates required visible answers and active proof/expiry, transaction commits immutable submitted typed snapshot + digest, consumes one-use decision/marks SUBMITTED and audit; same logical request returns existing result only authorized scope, mismatch conflict. Revocation stops further reads/saves; list/download requires submission.read.
- Data logical instance+draft values+immutable final snapshot (single aggregate/version if sufficient), token hash/expiry scoped; avoid new identity or signing model.
- Tests AC-F21-03-01: wrong instance/revoked/expired token denied, prefill immutable, hidden fields not exposed/accepted, replay and concurrent submit one snapshot, no envelope or cert created. NOT_RUN.

## Giao diện

<!-- BEGIN SCREEN CONTEXT -->
| Màn hình | Route | Operation thuộc vùng | Thiết kế |
| --- | --- | --- | --- |
| [Screen S68 · Form instance](../../screens/S68_form-instance/spec.md) | /forms/:instanceId | Chưa mở | NOT_DESIGNED |
| [Screen S67 · Web Form builder/library](../../screens/S67_web-form-builder-library/spec.md) | /w/:workspaceId/forms/builder | Chưa mở | NOT_DESIGNED |
<!-- END SCREEN CONTEXT -->

## Ca kiểm thử

### Kiểm chứng với dữ liệu giả lập · NOT_RUN

- TC-F21-03-01 → AC-F21-03-01. Dùng proof A mở B rồi nộp đồng thời hai lần cho A. So response không lộ prefill B, có đúng một submission A và không tạo quyền ký.
