# F04-03 — Báo cáo vận hành ký và xuất dữ liệu

<!-- BEGIN FEATURE CONTEXT -->
Rank 78 · M04 Dashboard & Reports · P1 · Slice S09 · [LOGICAL](../../system/implementation-status.md#design-readiness)

- Phụ thuộc F04-01, F06-05, F09-04, F14-01, F18-03 · [gate](../../system/vertical-slices.md) P09 · [support](../../system/dependency-graph.md) —
- [BR](../../system/business-rules.md) BR-03, BR-38 · [Security](../../system/security-invariants.md) SEC-02, SEC-10, SEC-13 · [quyền](../../system/permissions.md) · [WF-35](../../flows/WF-35_report-export-archive-retention.md)
- [Mô hình logic](../../system/domain-model.md#logical-erd) · BE dự kiến apps/api/src/modules/dashboard/. Chưa mở DDL, HTTP mới hoặc code cho toàn feature.
<!-- END FEATURE CONTEXT -->

## Quyết định nghiệp vụ

- Chủ thể và quyền: Người có quyền report theo workspace và ACL. Xuất dữ liệu trường cần thêm field.export.
- Lệnh và dữ liệu: M04 · report(filter) và requestExport(filter, columns) trả tổng hoặc export handle có hạn, dùng projection đã lọc.
- Chuyển trạng thái: Chốt mốc báo cáo, dedup hồ sơ và bảo vệ ô CSV. Kiểm lại quyền trước publish và lúc tải.
- Từ chối: Rút quyền khi job chạy thì không phát link. Lỗi schedule không đổi trạng thái ký.
- Cần chốt: Chốt giới hạn export, cột nhạy cảm và TTL của artifact.

## Kịch bản nghiệp vụ

- Phase: P1 lọc + export CSV, P2 reports cấu hình/lịch chạy. Actor: SENDER, REPORT_VIEWER/ORG_ADMIN theo ACL.
- Main: filter range/timezone, status, owner, recipient, team; count and drill-down; export danh sách fields tối thiểu hoặc field data có riêng quyền, scheduled report inbox nội bộ opt-in; alt download manual. Exc report quá lớn, quyền revoked khi job chạy.
- Perm/security: reports.read/export, field.export explicit, không aggregate ngoài ACL; export hạn, chống injection CSV, không bao gồm credential/PII restricted. Không gửi ra nguồn ngoài nếu thiếu quyền.
- Dependencies: F04-01, F06-05, F09-04, F14-01, F18-03. Screen: S40, S06, S14. Workflow: WF-35.


- Source: DS-E (reporting/data export), DS-FORMDATA.

## Stable acceptance criteria
| AC ID | Kết quả cần quan sát | Phạm vi |
|---|---|---|
| AC-F04-03-01 | count = drilldown được phép; tenant B không lộ count; job phát download cuối check ACL; CSV cells nguy hiểm được neutralize; schedule có history/error riêng. | P1 proposed |

## Backend logical implementation (activation-gated)

1. **Report selector.** Authorized reports.read/export actor submits bounded UTC from/to (timezone shown for display), status, owner, recipient/team filters and sort. Validate current workspace member and ACL; all aggregate/count and drilldown use same predicate, deduplicated envelope identity. No count existence leak for foreign tenant. Form-field export separately field.export authorized and allowlisted.
2. **Export.** Build scoped read-only CSV from actual permitted result, explicit columns and escaping/neutralization of formula prefixes including tabs/newlines; quote cells correctly and limit bytes/rows. Recheck grant/revocation before returning artifact URL/bytes and at actual download, short-lived private object only. P1 bounded synchronous output preferred; async/scheduled P2 only with actual need, durable state/selector/version and ACL recheck at execution/publication/download, cancel/error distinct; no email attachments to outsiders.
3. **Data/edge.** Canonical envelope/recipient/field facts, no duplicate reporting tables. Optional report config/job/history only if P2 scheduling activated, reuse worker/evidence; not permission snapshot from creation. Validate filter and report limits, denied field omit/reject explicit policy, worker fail no successful report. UI dashboard renders count only from completed query.
4. **AC-F04-03-01 fixture (NOT_RUN).** Aggregate count=drilldown, inaccessible row excluded in export (incl joined recipient), spreadsheet formula rendered inert, job actor revoked before completion cannot download; scheduled job/error evidence tested separately when activated.
Product refs: [DocuSign report features](https://www.docusign.com/products/electronic-signature/features), [authorized envelope field data](https://developers.docusign.com/docs/esign-rest-api/how-to/get-envelope-tab-values/).

## Giao diện

<!-- BEGIN SCREEN CONTEXT -->
| Màn hình | Route | Operation thuộc vùng | Thiết kế |
| --- | --- | --- | --- |
| [Screen S40 · Reports](../../screens/S40_reports/spec.md) | /w/:workspaceId/reports | Chưa mở | NOT_DESIGNED |
| [Screen S06 · Workspace overview](../../screens/S06_workspace-overview/spec.md) | /w/:workspaceId | Chưa mở | NOT_DESIGNED |
| [Screen S14 · Envelope list](../../screens/S14_envelope-list/spec.md) | /w/:workspaceId/envelopes | Chưa mở | NOT_DESIGNED |
<!-- END SCREEN CONTEXT -->

## Ca kiểm thử

### Kiểm chứng với dữ liệu giả lập · NOT_RUN

- TC-F04-03-01 → AC-F04-03-01. Cho giá trị bắt đầu bằng dấu bằng vào trường được phép. Kiểm CSV đọc dưới dạng text. Rút grant trước khi tải, API chặn và không trả object.
