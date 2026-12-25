# F20-01 — Quy tắc chuyển bước nghiệp vụ có cấu hình

<!-- BEGIN FEATURE CONTEXT -->
Rank 120 · M20 Advanced Automation · P2 · Slice S09 · [LOGICAL](../../system/implementation-status.md#design-readiness)

- Phụ thuộc F18-01 · [gate](../../system/vertical-slices.md) P09 · [support](../../system/dependency-graph.md) —
- [BR](../../system/business-rules.md) BR-21, BR-26, BR-AUTO-01, BR-AUTO-02 · [Security](../../system/security-invariants.md) SEC-02, SEC-08, SEC-10, SEC-13, SEC-15 · [quyền](../../system/permissions.md) · [WF-27](../../flows/WF-27_automation-tuong-lai-m20.md)
- [Mô hình logic](../../system/domain-model.md#logical-erd) · BE dự kiến apps/api/src/modules/automation/. Chưa mở DDL, HTTP mới hoặc code cho toàn feature.
<!-- END FEATURE CONTEXT -->

## Quyết định nghiệp vụ

- Chủ thể và quyền: Quản trị có automation.manage xuất bản, sender chủ động chọn trước khi gửi.
- Lệnh và dữ liệu: M20 · publishRule tạo WorkflowDefinitionVersion chứa điều kiện theo kiểu và tuyến approver được phép.
- Chuyển trạng thái: M09 áp rule ghim lúc tạo envelope mới, chỉ chuyển bước khi có sự kiện đã commit.
- Từ chối: Không chạy theo ước tính AI chưa duyệt hoặc khi nhiều nhánh khớp mâu thuẫn.
- Cần chốt: Danh sách trường được xét và độ ưu tiên từng nhánh.

## Kịch bản nghiệp vụ

**Phạm vi** · Phase 2 only; không được cấp AI tool để ký.

- Giá trị: chọn mẫu approval/routing có điều kiện đơn giản, khác M09 luồng cố định. Actor ORG_ADMIN có automation.manage, sender áp dụng template. Điều kiện M09 workflow chuẩn ổn định; policy quyền tenant.
- Luồng: admin chọn trigger condition allowlist, action là route tới approver tiếp theo → validate quyền/không vòng lặp → preview → publish bản rule có version → sender opt-in áp dụng envelope mới. Thay thế: workflow chuẩn khi không có rule. Ngoại lệ: rule không hợp lệ, trigger lặp, action unauthorized → fail closed, manual xử lý.
- Hậu điều kiện rule/version và audit, envelope đã gửi không tự đổi rule. BR-AUTO-01. Dependency M09/M14/F18-01; UI: Automation Settings.
- AC: (1) condition amount confirmed > ngưỡng chạy route đã cấu hình; (2) AI estimate chưa confirm không làm trigger; (3) replay không tạo bước trùng; (4) workflow không có action ký bằng AI.

## Stable acceptance criteria
| AC ID | Kết quả cần quan sát | Phạm vi |
|---|---|---|
| AC-F20-01-01 | condition amount confirmed > ngưỡng chạy route đã cấu hình | P2 proposed |
| AC-F20-01-02 | AI estimate chưa confirm không làm trigger | P2 proposed |
| AC-F20-01-03 | replay không tạo bước trùng | P2 proposed |
| AC-F20-01-04 | workflow không có action ký bằng AI. | P2 proposed |

## Backend logical implementation (activation-gated)

**Logical owner/design candidate only.** Names below describe use cases, not frozen API paths, DB tables or verified source. Actual physical contract and scoped BE test plan frozen only at activation; current trust rules and existing AC IDs remain authoritative.

- `validateRuleDraft` automation.manage receives typed condition tree over confirmed domain fields and allowed approver-routing action, finite operators/value types, explicit default path; reject references to unconfirmed AI estimates, cycles, no/ambiguous branch, actor without grant. Preview evaluates synthetic context only; `publishRule` atomically creates immutable definition version and audit after expected revision; `applyRule` sender opt-in binds version to NEW envelope.
- On qualifying committed workflow transition, M09 owner evaluates pure deterministic rule against exact confirmed snapshot, verifies eligible participant/tenant, and commits next route via same owner transaction and logical step dedupe; evaluation unknown/failure holds for manual review, not fallback to arbitrary signer. Versions frozen after send; no remote I/O or agent instruction execution in rule.
- Data: immutable rule version/snapshot on envelope + existing route transition/audit; no workflow engine or generic expression interpreter if typed conditional suffice.
- Tests AC-F20-01-01, AC-F20-01-02, AC-F20-01-03, AC-F20-01-04: amount confirmed >threshold route, exact boundary/default, AI estimate unconfirmed hold, replay once, rule edit no change prior envelope, unsupported SIGN/ACL action denied. NOT_RUN.

## Giao diện

<!-- BEGIN SCREEN CONTEXT -->
| Màn hình | Route | Operation thuộc vùng | Thiết kế |
| --- | --- | --- | --- |
| [Screen S35 · Workflow automation](../../screens/S35_workflow-automation/spec.md) | /w/:workspaceId/workflows | Chưa mở | NOT_DESIGNED |
<!-- END SCREEN CONTEXT -->

## Ca kiểm thử

### Kiểm chứng với dữ liệu giả lập · NOT_RUN

- TC-F20-01-01 → AC-F20-01-01. Tạo amount confirmed vượt ngưỡng. Đối chiếu bước được giao đúng approver theo rule đang ghim.
- TC-F20-01-02 → AC-F20-01-02. Đưa cùng giá trị từ đề xuất AI chưa confirm. Kiểm không tạo bước đích.
- TC-F20-01-03 → AC-F20-01-03. Phát lại cùng sự kiện hai lần. Đếm StepRun và thông báo, không có bản trùng.
- TC-F20-01-04 → AC-F20-01-04. Thử publish action ký bằng AI. Kiểm không có version mới, rule cũ giữ nguyên.
