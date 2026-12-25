# F19-02 — Theo dõi vận hành và xử lý sự cố tối thiểu

<!-- BEGIN FEATURE CONTEXT -->
Rank 84 · M19 System Administration · P1 · Slice S09 · [LOGICAL](../../system/implementation-status.md#design-readiness)

- Phụ thuộc F01-04 · [gate](../../system/vertical-slices.md) P09 · [support](../../system/dependency-graph.md) —
- [BR](../../system/business-rules.md) BR-17, BR-26, BR19-03, BR19-04 · [Security](../../system/security-invariants.md) SEC-01, SEC-02, SEC-10, SEC-13, SEC-15 · [quyền](../../system/permissions.md) · [WF-25](../../flows/WF-25_quan-tri-toi-thieu-m19.md)
- [Mô hình logic](../../system/domain-model.md#logical-erd) · BE dự kiến apps/api/src/modules/administration/. Chưa mở DDL, HTTP mới hoặc code cho toàn feature.
<!-- END FEATURE CONTEXT -->

## Quyết định nghiệp vụ

- Chủ thể và quyền: Người xem health chỉ thấy metadata, retry cần admin.job.retry và scope đích.
- Lệnh và dữ liệu: M19 · getServiceHealth trả mẫu có thời điểm. requestRetry chuyển operation và generation cho owner.
- Chuyển trạng thái: Chỉ owner được xác nhận retry an toàn khi biết chắc chưa có effect, đối soát riêng kết quả bất định.
- Từ chối: Không phát lệnh ký lại hoặc gửi lại từ dashboard khi UNKNOWN.
- Cần chốt: Ngưỡng staleness và danh mục job cho phép retry.

## Kịch bản nghiệp vụ

**Phạm vi** · P0 safe metrics/log and recovery mechanisms; monitoring UI P1.

- Giá trị: phát hiện lỗi gửi email, ký PDF, PKI, OCR/RAG, hỗ trợ recovery. Actor SYSTEM_ADMIN. Pre: admin authenticated.
- Main: xem trạng thái thành phần ứng dụng/worker; backlog và tổng số lỗi từng loại, timestamp lần cập nhật; xem sanitized correlation id + error category; retry tác vụ an toàn/idempotent nếu quy trình cho phép, audit retry. Với phép ký chưa rõ outcome, trạng thái NEEDS_RECONCILIATION (chưa commit thành công) yêu cầu kiểm tra phiếu ký/PDF revision, không retry mù; cụ thể D02.
- Alternative: health endpoint/CLI vận hành thay dashboard chi tiết trong MVP; export sanitized metrics cho báo cáo thực nghiệm.
- Exception: component unavailable hiển thị stale/down, không giả success; retry duplicate bị chặn; không đọc payload PDF/token.
- Post: sự cố hiển thị theo trạng thái thực, retry chỉ khi an toàn. Rules BR19-03 logs/metrics không chứa password, private key, PDF content, RAG snippets nhạy cảm, code auth; BR19-04 thao tác retry không bỏ idempotency/signing precondition. Permission admin.system.metrics, admin.job.retry tùy role. Dependencies M11/M12/M14/M15/M16/M18. Screen Service health/job monitoring.

## Stable acceptance criteria
| AC ID | Kết quả cần quan sát | Phạm vi |
|---|---|---|
| AC-F19-02-01 | khi worker fail dashboard báo degraded với correlation id; log đã scrub; retry cùng operation không tạo hai bằng chứng ký hay hai email nếu idempotent; admin không dùng dashboard tải hợp đồng. | P1 proposed |

## Backend logical implementation (activation-gated)

**Logical owner/design candidate only.** Names below describe use cases, not frozen API paths, DB tables or verified source. Actual physical contract and scoped BE test plan frozen only at activation; current trust rules and existing AC IDs remain authoritative.

- `getServiceHealth` permission admin.system.metrics delegates bounded readiness probes; sample actual component and age, distinguish UNKNOWN/stale/DOWN, and aggregate committed operation states by logical IDs (not duplicate attempts). `inspectFailure` returns only correlation ID, sanitized category, safe action hint, updated time, tenant scoped/no PDF, secrets or prompts.
- `requestRetry` admin.job.retry + exact resource permission, expected attempt generation, policy and reason; owner command decides retryable known-no-side-effect failure and authorized retry before worker dispatch. Reuse existing fenced intent/job, CAS transition and append audit atomically; UNKNOWN external or crypto effect always reconcile under owner, no generic retry/force-success/undo-sign admin path. No probes that consume signing keys or perform outbound messaging. CLI health enough initial activation.
- Data: derive metrics from existing outbox/attempt/job timestamps and sampled actual health, no platform-wide telemetry DB unless measured need. Metadata sanitized view only; stale component not fabricated green.
- Tests AC-F19-02-01: inject unavailable worker, stale timestamp, redaction canaries, unknown remote call retries denied, duplicate retry same logical intent, ops-only actor cannot access artifact. NOT_RUN.

## Giao diện

<!-- BEGIN SCREEN CONTEXT -->
| Màn hình | Route | Operation thuộc vùng | Thiết kế |
| --- | --- | --- | --- |
| [Screen S34 · System health & policy](../../screens/S34_system-health-policy/spec.md) | /admin/ops | Chưa mở | NOT_DESIGNED |
<!-- END SCREEN CONTEXT -->

## Ca kiểm thử

### Kiểm chứng với dữ liệu giả lập · NOT_RUN

- TC-F19-02-01 → AC-F19-02-01. Mô phỏng worker lỗi sau fence. Kiểm dashboard chỉ có correlation đã lọc. Gọi retry hai lần, đo không thêm lần ký hoặc gửi mail bất định.
