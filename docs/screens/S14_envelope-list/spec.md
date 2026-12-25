# S14 — Envelope list

> D05: UI pattern retained; only active S01 operation IDs in current OpenAPI are contract candidates. Future regions/endpoints are roadmap illustrations, not frozen implementation.

**Status:** D04 PROPOSED, NOT_RENDERED, not READY_FOR_IMPLEMENTATION. **Route:** /w/:workspaceId/envelopes. Frontend only, not API route.

**Actor:** Sender/authorized member or explicit delegate

**Purpose:** Danh sách envelope theo ACL, status và điều phối draft/đã gửi.

**Phase:** - **P0:** ["F06-05"]
- **P1:** ["F04-01", "F04-03", "F05-08"]
- **P2:** ["F03-06", "F06-06"]

**Related features:** [F03-06](../../features/F03-06_shared-access-quan-ly-gui-envelope-thay-owner-khong-ky-thay/technical-spec.md), [F04-01](../../features/F04-01_tong-quan-cong-viec-ky-theo-workspace-va-hop-thu-ky/technical-spec.md), [F04-03](../../features/F04-03_bao-cao-van-hanh-ky-va-xuat-du-lieu/technical-spec.md), [F05-08](../../features/F05-08_thung-rac-logic-khoi-phuc-va-chinh-sach-an/technical-spec.md), [F06-05](../../features/F06-05_danh-sach-va-chi-tiet-envelope/technical-spec.md), [F06-06](../../features/F06-06_bulk-send-va-quan-ly-batch/technical-spec.md)

**Related workflows:** [WF-06](../../flows/WF-06_tao-envelope-nhieu-tai-lieu-m06.md), [WF-07](../../flows/WF-07_recipient-field-m06-m07.md), [WF-10](../../flows/WF-10_ky-nhieu-nguoi-tuan-tu-m09m12.md), [WF-16](../../flows/WF-16_hoan-tat-envelope-m09-m12-m14-m18.md), [WF-28](../../flows/WF-28_dashboard-quyen-truy-cap-va-tim-kiem-m03-m04-m05-m17.md), [WF-31](../../flows/WF-31_batch-send-manage.md), [WF-34](../../flows/WF-34_manage-delegate-permission.md), [WF-35](../../flows/WF-35_report-export-archive-retention.md)

## Permissions and access boundary

- listEnvelopes: envelope.read; MEMBER or scoped SENDER/delegate
- getEnvelope: envelope.read; MEMBER or scoped SENDER/delegate
- getSigningDashboard: dashboard.read; Member
- createOperationalReport: workspace.reports.create; Report admin/member
- getOperationalReport: workspace.reports.read; Report owner or authorized manager
- downloadOperationalReport: workspace.reports.download; Report owner
- createReportSchedule: workspace.reports.schedule; Member report scheduler
- changeReportSchedule: workspace.reports.schedule; Report scheduler
- getEnvelopeBatch: batch.read; MEMBER or scoped SENDER/delegate

## Layout regions / components

- AppShell
- Status filter tabs DRAFT/SENT/IN_PROGRESS/COMPLETED/CANCELLED/EXPIRED/DECLINED + New
- DataTable title/status/expiry/update/actions, cursor
- P1 reporting, P2 Bulk send and delegation navigation

## ASCII wireframe

```text

[Ký kết] [+ Tạo yêu cầu]
[Draft] [Đang xử lý] [Hoàn thành] [Khác]
[Title | State | Expiry | Actions]
[Load more]

```

## Data inventory

- {"field": "items/nextCursor", "origin": "listEnvelopes; chỉ projection DTO được phép"}
- {"field": "envelopeId/title/status/draftRevision/stateVersion/snapshotId/expiresAt/items/recipients/updatedAt", "origin": "getEnvelope; chỉ projection DTO được phép"}
- {"field": "buckets/asOf/quickActions", "origin": "getSigningDashboard; chỉ projection DTO được phép"}
- {"field": "jobId/status", "origin": "createOperationalReport; chỉ projection DTO được phép"}
- {"field": "jobId/status/errorCode", "origin": "getOperationalReport; chỉ projection DTO được phép"}
- {"field": "downloadUrl/expiresAt", "origin": "downloadOperationalReport; chỉ projection DTO được phép"}
- {"field": "scheduleId/status/nextRunAt", "origin": "createReportSchedule; chỉ projection DTO được phép"}
- {"field": "scheduleId/status/revision", "origin": "changeReportSchedule; chỉ projection DTO được phép"}
- {"field": "batchId/state/manifestSha256/validCount/invalidCount/createdCount/sentCount/failedCount/unknownCount", "origin": "getEnvelopeBatch; chỉ projection DTO được phép"}
- {"field": "screen state, focus, pending action, validation, filters; không thay domain state", "origin": "UI transient"}

## Browser API mapping — current S01 only
No mounted contract for this roadmap screen. Define minimal API at relevant slice; previous D04 candidates in historical snapshot.

## Interactions

- Load status filter cursor; status label exact enum
- New → S15; DRAFT edit → S15/16/17 with exact draft revision via getEnvelope; sent/terminal → S19 read/action route guarded
- P1 report generation explicit filters; P2 Bulk send → S38, delegation S37

## Form validation and state guards

- Only server current scope; cursor reset filter/workspace
- DraftRevision and stateVersion not inferred from row text; no direct send/delete from list
- Reports explicit scoped filter, no count leakage

## States

- **loading:** Skeleton rows
- **empty:** No envelopes or filtered result; New if permitted
- **error:** Denied/expired/failed response reset cursor
- **success:** Status update reflected after fetch
- **disabled:** No creation/edit beyond capabilities; terminal no edit
- **conditional:** P0 core list/get; P1 reports; P2 bulk and delegates

## Responsive behavior

Table → stacked cards, filter horizontal scroll/accordion, CTA top.

## Accessibility

Filter tab selected states, no color-only badges, accessible row title/link.

## Security surface

- No cross-workspace rows/total leakage; not exposing signed docs inline; ACL rechecked at open; no action on stale terminal.

## Review amendments / unresolved decisions

No screen-specific review override; shared D03 review/gates apply.

## Acceptance criteria (proposed, NOT_RUN)

- UIAC-S14-01: Draft click goes edit route; SENT cannot modify normal draft — NOT_RUN

- UIAC-S14-02: Terminal status explicit, no misleading "complete" when cancelled — NOT_RUN

- UIAC-S14-03: Unauthorized API no display. — NOT_RUN

## Source basis (static, observation, proposed)

- Tài liệu chính thức DocuSign eSignature: https://www.docusign.com/products/electronic-signature/features (khảo sát tính năng, không xác nhận UI live). D01 static pins (không test): Documenso UXS01 https://github.com/documenso/documenso/blob/1af80278910157ec04783552cfeafd2ce017fbad/apps/remix/app/components/general/app-nav-desktop.tsx#L30-L108 (nav/team), UXS04 https://github.com/documenso/documenso/blob/1af80278910157ec04783552cfeafd2ce017fbad/apps/remix/app/components/general/document/document-page-view-recipients.tsx#L48-L231 (recipient status); multi-PDF official docs https://github.com/documenso/documenso/blob/main/apps/docs/content/docs/developers/api/documents.mdx.
- D03 screens/S14_envelope-list/spec.md và registry API/feature; wireframe đề xuất TrustSign, chưa triển khai/test.

## OPEN / scope notes

- OPEN: listEnvelopes supports status/cursor only, no title search/sort/due filter unless added contract. F05-08 archive document operation unrelated envelope lifecycle; repository nav S11 not archival button. F03-06 delegation controls S37.
- F03-06 OPEN: chưa có browser operation phù hợp vai trò màn hình; read/navigate hoặc chờ đặc tả.
- F04-01 → getSigningDashboard
- F04-03 → createOperationalReport, getOperationalReport, downloadOperationalReport, createReportSchedule, changeReportSchedule
- F05-08 OPEN: chưa có browser operation phù hợp vai trò màn hình; read/navigate hoặc chờ đặc tả.
- F06-05 → listEnvelopes, getEnvelope
- F06-06 → getEnvelopeBatch

No claim actual UI rendered or tested, no Stitch call. D04 design tokens [canonical JSON](../../system/design-tokens.json).
