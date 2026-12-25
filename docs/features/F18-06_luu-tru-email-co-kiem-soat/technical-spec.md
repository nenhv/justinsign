# F18-06 — Lưu trữ email có kiểm soát

<!-- BEGIN FEATURE CONTEXT -->
Rank 143 · M18 Notification · P3 · Slice S09 · [LOGICAL](../../system/implementation-status.md#design-readiness)

- Phụ thuộc F03-03, F14-01, F14-05, F18-04 · [gate](../../system/vertical-slices.md) P09 · [support](../../system/dependency-graph.md) —
- [BR](../../system/business-rules.md) BR-18, BR-37, BR-NOT-01, BR-NOT-02, BR-NOT-03 · [Security](../../system/security-invariants.md) SEC-02, SEC-10, SEC-11, SEC-13 · [quyền](../../system/permissions.md) · [WF-35](../../flows/WF-35_report-export-archive-retention.md), [WF-36](../../flows/WF-36_external-adapter.md)
- [Mô hình logic](../../system/domain-model.md#logical-erd) · BE dự kiến apps/api/src/modules/notifications/. Chưa mở DDL, HTTP mới hoặc code cho toàn feature.
<!-- END FEATURE CONTEXT -->

## Quyết định nghiệp vụ

- Chủ thể và quyền: Records admin được cấp quyền chỉ đề xuất archive đến đích cho phép trên fixture.
- Lệnh và dữ liệu: M18 · proposeArchivePolicy(destinationId, eventClasses, retention) → policy chờ xác nhận.
- Chuyển trạng thái: Sau duyệt ghi receipt đã lọc, chống replay và giữ theo policy. Lỗi archive độc lập với workflow ký.
- Từ chối: Không BCC ngầm, không chuyển OTP, invite hoặc nội dung riêng tới điểm lưu trữ.
- Cần chốt: Tập metadata cần lưu khi đổi retention hoặc bật hold.

## Kịch bản nghiệp vụ

- Phase: P3 external archive connector/research, P2 internal redacted event receipt may use F14-01/04 instead. Actor: authorized records administrator.
- Main: configure archive policy and approved destination, record email delivery metadata/correspondence allowed on synthetic fixture, no silent BCC; preview/confirm and explicit retention, failure report. Alt internal export only. Exc unauthorized destination or email contains restricted information, provider fail.
- Perm/security: no raw invite/token/OTP/cert/private data archived; role-specific retention notice; external sharing separate consent; replay idempotent, no automatic redirect of private messages.
- Dependencies: F18-04, F14-01, F14-05, F03-03. Screen: S44, S34, S29. Workflow: WF-35, WF-36.


- Source: DS-E (email archiving).

## Stable acceptance criteria
| AC ID | Kết quả cần quan sát | Phạm vi |
|---|---|---|
| AC-F18-06-01 | destination not allowlisted blocked; archive receipt contains no tokens; revocation/holds policy respected; safe disable/report failures without blocking unrelated sign. | P3 proposed |

## Backend logical implementation (activation-gated)

**Logical owner/design candidate only.** Names below describe use cases, not frozen API paths, DB tables or verified source. Actual physical contract and scoped BE test plan frozen only at activation; current trust rules and existing AC IDs remain authoritative.

- P3 connector candidate, internal redacted receipt via F14-01/04 is preferred. records admin `proposeArchivePolicy` and confirm validated destination ID/credential vault reference, retention/hold/version, categories and allowed metadata; no user-submitted arbitrary URL/BCC/redirect. Pause policy on permission/consent change; operator can list redacted failures only.
- Only approved synthetic correspondence/metadata receipt from committed event; remove tokens/code/links, credentials and body restricted content before queue. Under scoped owner transaction persist approved payload digest + policy version and delivery intent; worker rechecks current destination/retention/consent, then external call fenced outside tx, reconcile UNKNOWN not retry blind. Archive failure does not alter delivery/signing event; revocation stops future egress, cannot recall bytes already delivered.
- Data: reuse F14 export/hold ledger and F20 connector policy/attempt if applicable; add narrow archive receipt only if distinct retention/proof necessary. Never archive all raw emails by default; no third-party provider before separate approval.
- Tests AC-F18-06-01: reject unknown destination; fixture token/email content redaction; late revoke/hold before dispatch blocks; failed mock export report visible with signing unchanged; same logical event once. NOT_RUN.

## Giao diện

<!-- BEGIN SCREEN CONTEXT -->
| Màn hình | Route | Operation thuộc vùng | Thiết kế |
| --- | --- | --- | --- |
| [Screen S44 · Retention, trust & workspace policy](../../screens/S44_retention-trust-workspace-policy/spec.md) | /w/:workspaceId/settings/policies | Chưa mở | NOT_DESIGNED |
| [Screen S34 · System health & policy](../../screens/S34_system-health-policy/spec.md) | /admin/ops | Chưa mở | NOT_DESIGNED |
| [Screen S29 · Evidence & audit](../../screens/S29_evidence-audit/spec.md) | /w/:workspaceId/envelopes/:envelopeId/evidence | Chưa mở | NOT_DESIGNED |
<!-- END SCREEN CONTEXT -->

## Ca kiểm thử

### Kiểm thử theo quyết định · NOT_RUN

TC-F18-06-01 → AC-F18-06-01 · fixture tổng hợp. Đặt đích ngoài allowlist rồi thử lưu receipt. Kiểm không gọi connector, audit chỉ ghi lý do an toàn và không gián đoạn ký.
