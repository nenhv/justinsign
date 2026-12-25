# F20-02 — Tự động hóa hậu ký/ tích hợp webhook

<!-- BEGIN FEATURE CONTEXT -->
Rank 144 · M20 Advanced Automation · P3 · Slice S09 · [LOGICAL](../../system/implementation-status.md#design-readiness)

- Phụ thuộc F18-01 · [gate](../../system/vertical-slices.md) P09 · [support](../../system/dependency-graph.md) —
- [BR](../../system/business-rules.md) BR-18, BR-21, BR-26, BR-37, BR-AUTO-01, BR-AUTO-02 · [Security](../../system/security-invariants.md) SEC-02, SEC-08, SEC-10, SEC-13, SEC-15 · [quyền](../../system/permissions.md) · [WF-27](../../flows/WF-27_automation-tuong-lai-m20.md), [WF-60](../../flows/WF-60_connector-api-invocation.md)
- [Mô hình logic](../../system/domain-model.md#logical-erd) · BE dự kiến apps/api/src/modules/automation/. Chưa mở DDL, HTTP mới hoặc code cho toàn feature.
<!-- END FEATURE CONTEXT -->

## Quyết định nghiệp vụ

- Chủ thể và quyền: Quản trị automation.manage chỉ bật sau duyệt đích, quyền xuất và consent.
- Lệnh và dữ liệu: M20 · configureWebhook ghim cấu hình nhận sự kiện COMPLETED, worker dùng intent theo sự kiện và generation.
- Chuyển trạng thái: Kiểm lại quyền trước I/O, giao payload tối thiểu có xác thực, lưu kết quả tách trạng thái hoàn tất.
- Từ chối: Chặn URL tùy ý và redirect ngoài phạm vi, không trao quyền gửi cho model.
- Cần chốt: Chính sách xác thực provider và đối soát timeout trước khi ra ngoài mock.

## Kịch bản nghiệp vụ

**Phạm vi** · P3 signed/scoped webhooks/adapter only with egress allowlist, explicit configuration and provider authorization; no content by default; no AI direct action.

- Giá trị: gửi sự kiện hoàn tất tới hệ thống bên ngoài do user cấu hình, không gửi toàn bộ tài liệu mặc định; actor ORG_ADMIN automation.manage. Điều kiện webhook allowlist xác minh đích, M09 completed, policy chia sẻ.
- Luồng đề xuất future: admin review payload/scope → kích hoạt → event committed → ký/xác thực payload gửi đích allowlist → ghi delivery attempt; alt tắt integration. Ngoại lệ: đích lỗi/unsafe → fail, retry có giới hạn, revoke secret.
- Hậu điều kiện future delivery metadata, không sửa file/envelope. BR-AUTO-01/02. Dependencies M14, F18-01 pattern. UI future Integration Settings.
- AC hiện tại: (1) MVP không expose arbitrary webhook/external egress; (2) không có action AI gửi sang hệ thống ngoài. Future: cùng event logical dedupe, audit, không payload mật khi chưa được phê duyệt.

## Stable acceptance criteria
| AC ID | Kết quả cần quan sát | Phạm vi |
|---|---|---|
| AC-F20-02-01 | MVP không expose arbitrary webhook/external egress | P3 proposed |
| AC-F20-02-02 | không có action AI gửi sang hệ thống ngoài. Future: cùng event logical dedupe, audit, không payload mật khi chưa được phê duyệt. | P3 proposed |

## Backend logical implementation (activation-gated)

**Logical owner/design candidate only.** Names below describe use cases, not frozen API paths, DB tables or verified source. Actual physical contract and scoped BE test plan frozen only at activation; current trust rules and existing AC IDs remain authoritative.

- Current scope prohibits arbitrary external webhook/AI outbound; future activation only explicit provider/security gate. `configureWebhook` automation.manage previews allowlisted verified destination and event types/payload fields, consent + secret vault reference; immutable config generation with revoke/disable. Use synthetic mock; no unresolved DNS/redirect/SSRF or raw payload.
- Only committed COMPLETED event allowed in minimal phase; owner transaction creates scope-bound logical delivery intent keyed event + config generation. Worker rechecks active config, ACL/data consent, target allowlist including resolution immediately before call; timestamps/signs canonical body under separated connector credential; bounded retry on proven safe failure, UNKNOWN reconciliation. Never include PDF/PII/token by default; acknowledgments only delivery status.
- Data reuse typed outbox/attempt and connector config only when needed, no broker. No network call in DB tx, no change envelope/signature on fail.
- Tests AC-F20-02-01 and AC-F20-02-02: MVP route/tool absent, egress-denied test; gated mock duplicate event exactly one logical intent, disabled/unsafe host blocked, payload minimization; forged receipt rejected and unknown reconciled. NOT_RUN. Product reference: workflow/webhook capabilities are inspiration, not actual TrustSign permission.

## Giao diện

<!-- BEGIN SCREEN CONTEXT -->
| Màn hình | Route | Operation thuộc vùng | Thiết kế |
| --- | --- | --- | --- |
| [Screen S35 · Workflow automation](../../screens/S35_workflow-automation/spec.md) | /w/:workspaceId/workflows | Chưa mở | NOT_DESIGNED |
| [Screen S72 · Integration/API client & connector config](../../screens/S72_integration-api-client-connector-config/spec.md) | /w/:workspaceId/settings/integrations | Chưa mở | NOT_DESIGNED |
<!-- END SCREEN CONTEXT -->

## Ca kiểm thử

### Kiểm chứng với dữ liệu giả lập · NOT_RUN

- TC-F20-02-01 → AC-F20-02-01. Thử cấu hình URL không được phép trong MVP. Kiểm không có kết nối đi hoặc action egress cho AI.
- TC-F20-02-02 → AC-F20-02-02. Phát lại cùng sự kiện vào sink giả lập P3. So một intent logic, có audit và không gửi nội dung PDF.
