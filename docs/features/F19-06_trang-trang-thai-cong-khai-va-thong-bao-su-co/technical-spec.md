# F19-06 — Trang trạng thái công khai và thông báo sự cố

<!-- BEGIN FEATURE CONTEXT -->
Rank 119 · M19 System Administration · P2 · Slice S09 · [LOGICAL](../../system/implementation-status.md#design-readiness)

- Phụ thuộc F14-01, F18-03, F19-02, F19-03 · [gate](../../system/vertical-slices.md) P09 · [support](../../system/dependency-graph.md) —
- [BR](../../system/business-rules.md) BR-03, BR-26, BR-38 · [Security](../../system/security-invariants.md) SEC-01, SEC-02, SEC-10, SEC-13, SEC-15 · [quyền](../../system/permissions.md) · [WF-25](../../flows/WF-25_quan-tri-toi-thieu-m19.md), [WF-26](../../flows/WF-26_notification-nhac-m18.md)
- [Mô hình logic](../../system/domain-model.md#logical-erd) · BE dự kiến apps/api/src/modules/administration/. Chưa mở DDL, HTTP mới hoặc code cho toàn feature.
<!-- END FEATURE CONTEXT -->

## Quyết định nghiệp vụ

- Chủ thể và quyền: Khách xem trạng thái đã lọc, chỉ publisher được phép xác nhận sự cố.
- Lệnh và dữ liệu: M19 · publishIncident(revision, components, notice) tạo bản tin công khai có thời điểm.
- Chuyển trạng thái: Hiển thị alias và độ mới từ mẫu thực, thay đổi công bố lưu audit riêng.
- Từ chối: Không lộ topology hay khách hàng. Thiếu mẫu không thể khẳng định uptime.
- Cần chốt: Cửa sổ đo và ngưỡng stale theo thành phần.

## Kịch bản nghiệp vụ

- Phase: P2. Actor: SYSTEM_ADMIN status publisher; users/GUEST read only public service status.
- Main: component health/incident marker, redacted incident timeline, measured availability per selected window based on actual telemetry, optional subscription alerts; alt internal F19-02 if no public view; exc health stale unknown/unavailable, no fabricated uptime.
- Perm/security: public view only curated service metadata, no host/IP secrets, raw logs, tenant IDs; admin controls notice and audit; no guarantee 99.99% or commercial SLA.
- Dependencies: F19-02, F19-03, F18-03, F14-01. Screen: S45, S34. Workflow: WF-25, WF-26.


- Source: DS-E (availability/status alerts, security trust center).

## Stable acceptance criteria
| AC ID | Kết quả cần quan sát | Phạm vi |
|---|---|---|
| AC-F19-06-01 | stale time label, synthetic outage shows affected component without tenant leakage; admin change audited; uptime computed from retained test measurements, not marketing number. | P2 proposed |

## Backend logical implementation (activation-gated)

**Logical owner/design candidate only.** Names below describe use cases, not frozen API paths, DB tables or verified source. Actual physical contract and scoped BE test plan frozen only at activation; current trust rules and existing AC IDs remain authoritative.

- `getPublicStatus` anonymous returns curated component aliases, sanitized state age and published notices only; no tenant IDs, topology/internal logs, provider token. Separate `publishIncident` status publisher authorized admin, validated severity/state/time/components/plain-text message with expected revision; human preview + confirm, immutable change audit. No inference from failed individual user request.
- Internal F19-02 measured eligible sample timestamps, status and staleness threshold -> aggregate availability over selected bounded window; report covered interval/unknown gaps separately, no false green or commercial SLA. Optional notice subscribers explicit verified opt-in; notification via F18-03/F18-01, no automatic bulk email. Incident resolve appends update not rewrite historical samples; cached public response bounded and invalidated on new publish.
- Data: reuse actual telemetry and audit; persist curated incident if needed, not raw multi-tenant logs. No public endpoint if internal status sufficient for MVP.
- Tests AC-F19-06-01: synthetic outage shows component only; stale sample appears unknown, no secret canary; unauthorized publish denied, revision conflict/audit; availability computed from known sample coverage incl gaps. NOT_RUN.

## Giao diện

<!-- BEGIN SCREEN CONTEXT -->
| Màn hình | Route | Operation thuộc vùng | Thiết kế |
| --- | --- | --- | --- |
| [Screen S45 · Service status](../../screens/S45_service-status/spec.md) | /status | Chưa mở | NOT_DESIGNED |
| [Screen S34 · System health & policy](../../screens/S34_system-health-policy/spec.md) | /admin/ops | Chưa mở | NOT_DESIGNED |
<!-- END SCREEN CONTEXT -->

## Ca kiểm thử

### Kiểm chứng với dữ liệu giả lập · NOT_RUN

- TC-F19-06-01 → AC-F19-06-01. Mô phỏng outage chứa mã tenant nội bộ rồi xuất bản bản tin đã duyệt. Kiểm response công khai không có mã, mẫu cũ có nhãn stale và audit đúng actor.
