# F14-04 — Gói tải hồ sơ ký, chứng từ và dữ liệu form theo lô

<!-- BEGIN FEATURE CONTEXT -->
Rank 81 · M14 Evidence & Audit · P1 · Slice S09 · [LOGICAL](../../system/implementation-status.md#design-readiness)

- Phụ thuộc F04-03, F06-09, F09-04, F13-03, F14-02 · [gate](../../system/vertical-slices.md) P09 · [support](../../system/dependency-graph.md) —
- [BR](../../system/business-rules.md) BR-17, BR-38 · [Security](../../system/security-invariants.md) SEC-02, SEC-07, SEC-08, SEC-09, SEC-10, SEC-13 · [quyền](../../system/permissions.md) · [WF-35](../../flows/WF-35_report-export-archive-retention.md), [WF-16](../../flows/WF-16_hoan-tat-envelope-m09-m12-m14-m18.md)
- [Mô hình logic](../../system/domain-model.md#logical-erd) · BE dự kiến apps/api/src/modules/audit/. Chưa mở DDL, HTTP mới hoặc code cho toàn feature.
<!-- END FEATURE CONTEXT -->

## Quyết định nghiệp vụ

- Chủ thể và quyền: Chủ hồ sơ hoặc recipient có quyền export đối với từng item.
- Lệnh và dữ liệu: M14 · buildEvidencePackage(selection, scope) → gói PDF nguyên byte và manifest đã lọc.
- Chuyển trạng thái: Chụp selection, rà ACL khi dựng và khi tải. Chỉ công bố file đã đối chiếu hash, không ghép PDF có chữ ký.
- Từ chối: Thu quyền giữa chừng chặn phát hành, bản thiếu không được báo đủ.
- Cần chốt: Giới hạn số file, dung lượng và thời gian giữ ZIP.

## Kịch bản nghiệp vụ

- Phase: P1 single envelope ZIP gồm original signed PDF bytes + manifest/report/checkpoints được phép; P2 batch export async filter. Actor: authorized owner/recipient/report exporter.
- Main: select permitted items, create package manifest mapping document/version/hash/attachment type, completion receipt as separate artifact, optionally CSV for permitted field data, async batch progress and expiry downloads. Alt individual PDF/report. Exc missing blob/hash mismatch, revoked ACL while assembling, too large → incomplete labeled/deny.
- Perm/security: check ACL at selection, assembly, download; package hash not automatically legal signed bundle; preserve individual PDF bytes, don't merge PDFs then claim earlier signatures survive. Protect CSV injection, redact restricted metadata/token/PII, no secret material.
- Dependencies: F09-04, F13-03, F14-02, F06-09, F04-03. Screen: S19, S25, S29, S40. Workflow: WF-35, WF-16.


- Source: DS-DOCGET, DS-DOWNLOAD, DS-FORMDATA.

## Stable acceptance criteria
| AC ID | Kết quả cần quan sát | Phạm vi |
|---|---|---|
| AC-F14-04-01 | ZIP PDFs byte-identical authorized originals; B receives only permitted subset and evidence; partial artifact package marked incomplete; export worker denied after ACL removal. | P1 proposed |

## Backend logical implementation (activation-gated)

**P1; activation-gated; NOT_RUN.** Package exact authorized terminal artifacts and allowed auxiliary field export; no merge/rewrite signed PDFs, no generic document export system.

- **Command:** authorized records custodian/sender/recipient with actual read+export rights selects bounded envelope/document/attachment refs and optional allowed field data; resolve exact immutable version/digest and recipient/document visibility, only completed permitted artifacts; no arbitrary paths, caller-supplied digest or hidden-item counts. Server builds deterministic selection snapshot of exact permitted refs/hash/versions/policy. Reject excessive list/bytes or unsupported format. Permit single existing artifact download when no bundle needed. Dedup refs deterministically only inside authorized set, not across tenants. If requested item inaccessible, safe denial or explicitly authorized subset without revealing omitted protected items. Distinguish allowed-incomplete due missing/mismatch from unauthorized items.
- **Lifecycle:** selection accepted → assembling → ready_complete/ready_incomplete/failed/canceled (logical, not frozen enums). Existing bounded worker/intent claims unique export context and fence; recheck live ACL/session/actor context and exact version per item before reading. Compute SHA256/length against pinned immutable bytes, sanitized ZIP entry names unique (no traversal), preserve PDFs byte-identical, separate completion manifest/receipt, optional redacted field CSV with formula injection defense, no OTP/proof/key/provider internals. Manifest exact artifact version/digest/mime/provenance/status; missing/corrupt authorized artifact marked INCOMPLETE with reason or deny as policy; never label complete erroneously. Stage privately and CAS ready only if current fence, scope and manifest validated, append safe export audit; revoke during assembly/download cancels/denies, remove staged outputs under safe retention. No remote call under DB lock.
- **Delivery/minimum data:** private package + exact manifest/selection/fence/status/expiry; reuse existing job/intent pattern only where async necessary, no new storage system. Live authorization at download; short-lived delivery not durable anonymous URL. Already downloaded copies cannot be recalled. Unsigned package manifest informational unless independent origin proof; do not imply new signature or legal bundle.
- **AC-F14-04-01 proof:** ZIP authorized PDF bytes match original digests; B receipt contains permitted subset only (restricted metadata absent), redacted CSV safe for malicious formula cell; removed blob/hash mismatch marks incomplete, never complete; worker cannot deliver on revoke during assembly or expired retrieval, stale fence/duplicate attempt doesn't replace ready result. Cross-tenant forged refs and path traversal denied. Keep original signed artifacts unchanged.

## Giao diện

<!-- BEGIN SCREEN CONTEXT -->
| Màn hình | Route | Operation thuộc vùng | Thiết kế |
| --- | --- | --- | --- |
| [Screen S19 · Envelope detail](../../screens/S19_envelope-detail/spec.md) | /w/:workspaceId/envelopes/:envelopeId | Chưa mở | NOT_DESIGNED |
| [Screen S25 · Recipient result](../../screens/S25_recipient-result/spec.md) | /sign/:assignmentId/result | Chưa mở | NOT_DESIGNED |
| [Screen S29 · Evidence & audit](../../screens/S29_evidence-audit/spec.md) | /w/:workspaceId/envelopes/:envelopeId/evidence | Chưa mở | NOT_DESIGNED |
| [Screen S40 · Reports](../../screens/S40_reports/spec.md) | /w/:workspaceId/reports | Chưa mở | NOT_DESIGNED |
<!-- END SCREEN CONTEXT -->

## Ca kiểm thử

### Kiểm thử theo quyết định · NOT_RUN

TC-F14-04-01 → AC-F14-04-01 · fixture tổng hợp. B chỉ có quyền item 1 trong hồ sơ hai item. Giải nén gói của B và so hash file 1 với bản gốc. Gói và manifest không lộ item 2.
