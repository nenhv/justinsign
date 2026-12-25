# S06 — Workspace overview

> D05: UI pattern retained; only active S01 operation IDs in current OpenAPI are contract candidates. Future regions/endpoints are roadmap illustrations, not frozen implementation.

**Status:** D04 PROPOSED, NOT_RENDERED, not READY_FOR_IMPLEMENTATION. **Route:** /w/:workspaceId. Frontend only, not API route.

**Actor:** Account self, active workspace member

**Purpose:** Chọn đúng workspace và điều phối các nghiệp vụ có ACL.

**Phase:** - **P0:** ["F03-01"]
- **P1:** ["F04-01", "F04-02", "F04-03"]

**Related features:** [F03-01](../../features/F03-01_workspace-ca-nhan-tao-to-chuc-va-chuyen-ngu-canh/technical-spec.md), [F04-01](../../features/F04-01_tong-quan-cong-viec-ky-theo-workspace-va-hop-thu-ky/technical-spec.md), [F04-02](../../features/F04-02_hoat-dong-gan-day-va-thao-tac-nhanh/technical-spec.md), [F04-03](../../features/F04-03_bao-cao-van-hanh-ky-va-xuat-du-lieu/technical-spec.md)

**Related workflows:** [WF-03](../../flows/WF-03_to-chuc-moi-thanh-vien-m03.md), [WF-10](../../flows/WF-10_ky-nhieu-nguoi-tuan-tu-m09m12.md), [WF-28](../../flows/WF-28_dashboard-quyen-truy-cap-va-tim-kiem-m03-m04-m05-m17.md), [WF-35](../../flows/WF-35_report-export-archive-retention.md)

## Permissions and access boundary

- listWorkspaces: workspace.list; Account self
- createWorkspace: workspace.create; Account self
- checkWorkspaceContext: workspace.enter; Member
- getSigningDashboard: dashboard.read; Member
- listAuthorizedActivity: dashboard.activity.read; Member
- createOperationalReport: workspace.reports.create; Report admin/member
- getOperationalReport: workspace.reports.read; Report owner or authorized manager
- downloadOperationalReport: workspace.reports.download; Report owner
- createReportSchedule: workspace.reports.schedule; Member report scheduler
- changeReportSchedule: workspace.reports.schedule; Report scheduler

## Layout regions / components

- AppShell sidebar + Topbar + WorkspaceSwitcher
- S02a welcome + live workspace/kind only; quick links S11/S14/S15 shown after actual authorized routes become available (S03/S04)
- P1 dashboard bucket cards, as-of, Activity list, reporting CTA

## ASCII wireframe

```text

[Sidebar] [Workspace ▼] [Account]
         [Xin chào]  [+ Yêu cầu ký]
         [Chờ tôi ký P1] [Đã gửi P1] [Hoàn tất P1]
         [Hoạt động P1] [Documents]

```

## Data inventory

- {"field": "items/nextCursor", "origin": "listWorkspaces; chỉ projection DTO được phép"}
- {"field": "workspaceId/displayName/kind/role/state", "origin": "createWorkspace; chỉ projection DTO được phép"}
- {"field": "workspace/membershipRevision/capabilities", "origin": "checkWorkspaceContext; chỉ projection DTO được phép"}
- {"field": "buckets/asOf/quickActions", "origin": "getSigningDashboard; chỉ projection DTO được phép"}
- {"field": "items/nextCursor", "origin": "listAuthorizedActivity; chỉ projection DTO được phép"}
- {"field": "jobId/status", "origin": "createOperationalReport; chỉ projection DTO được phép"}
- {"field": "jobId/status/errorCode", "origin": "getOperationalReport; chỉ projection DTO được phép"}
- {"field": "downloadUrl/expiresAt", "origin": "downloadOperationalReport; chỉ projection DTO được phép"}
- {"field": "scheduleId/status/nextRunAt", "origin": "createReportSchedule; chỉ projection DTO được phép"}
- {"field": "scheduleId/status/revision", "origin": "changeReportSchedule; chỉ projection DTO được phép"}
- {"field": "screen state, focus, pending action, validation, filters; không thay domain state", "origin": "UI transient"}

## Browser API mapping — current S01 only
No mounted contract for this roadmap screen. Define minimal API at relevant slice; previous D04 candidates in historical snapshot.

## Interactions

- Load listWorkspaces; pick workspace → checkWorkspaceContext → render available capabilities; cancel in-flight and flush scoped cache khi switch
- Links to documents/envelopes/create only after mounted authorized routes; S02 has no fake counts or dead CTAs. P1 dashboard bucket drill-down via server filter; reports launch async jobs, scheduled mode explicit cadence
- Denied workspace → chooser, không fallback dữ liệu cũ

## Form validation and state guards

- Active membership and allowed capability; P1 metrics key and asOf backend display
- Dữ liệu báo cáo lọc theo quyền/tenant; disable export khi revoked
- Không tính bucket từ rows cache khác scope.

## States

- **loading:** Skeleton workspace/tiles
- **empty:** Không có workspace hoặc first run; allowed create
- **error:** Denied/stale/partial dashboard; retry independently
- **success:** Context đúng; updated asOf
- **disabled:** CTA không cấp quyền/phase
- **conditional:** P0 minimal; cards/reports P1

## Responsive behavior

Desktop shell 248px/sidebar, mobile nav drawer; cards 4→2→1; report modal drawer.

## Accessibility

Landmarks nav/main, card title and count screen-reader; keyboard workspace list; as-of status announced once.

## Security surface

- Không render workspace B từ cache A; no counts for inaccessible records
- Report artifact authorization rechecked at download; scope revoked deny.

## Review amendments / unresolved decisions

No screen-specific review override; shared D03 review/gates apply.

## Acceptance criteria (proposed, NOT_RUN)

- UIAC-S06-01: Switch workspace đồng thời response cũ không flash — NOT_RUN

- UIAC-S06-02: P0 không có fake dashboard count. S02a chỉ hiện CTA khi route/API triển khai và có quyền — NOT_RUN

- UIAC-S06-03: P1 partial failure giữ navigation, metrics có asOf. — NOT_RUN

## Source basis (static, observation, proposed)

- Tài liệu chính thức DocuSign eSignature: https://www.docusign.com/products/electronic-signature/features (khảo sát tính năng, không xác nhận UI live).
- D03 screens/S06_workspace-overview/spec.md và registry API/feature; wireframe đề xuất TrustSign, chưa triển khai/test.

## OPEN / scope notes

- OPEN: F04-03 schedule/report UI colocated as panel in S06 vs S14; P1 no data fallback.
- F03-01 → listWorkspaces, createWorkspace, checkWorkspaceContext
- F04-01 → getSigningDashboard
- F04-02 → listAuthorizedActivity
- F04-03 → createOperationalReport, getOperationalReport, downloadOperationalReport, createReportSchedule, changeReportSchedule

No claim actual UI rendered or tested, no Stitch call. D04 design tokens [canonical JSON](../../system/design-tokens.json).
