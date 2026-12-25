# F14-05 — Retention/purge, hold nội bộ và export trước xóa

<!-- BEGIN FEATURE CONTEXT -->
Rank 116 · M14 Evidence & Audit · P2 · Slice S09 · [LOGICAL](../../system/implementation-status.md#design-readiness)

- Phụ thuộc F05-08, F14-01, F14-03, F14-04, F18-02, F19-03 · [gate](../../system/vertical-slices.md) P09 · [support](../../system/dependency-graph.md) —
- [BR](../../system/business-rules.md) BR-17, BR-38 · [Security](../../system/security-invariants.md) SEC-02, SEC-07, SEC-08, SEC-09, SEC-10, SEC-13 · [quyền](../../system/permissions.md) · [WF-35](../../flows/WF-35_report-export-archive-retention.md)
- [Mô hình logic](../../system/domain-model.md#logical-erd) · BE dự kiến apps/api/src/modules/audit/. Chưa mở DDL, HTTP mới hoặc code cho toàn feature.
<!-- END FEATURE CONTEXT -->

## Quyết định nghiệp vụ

- Chủ thể và quyền: Custodian được cấp quyền áp chính sách đã duyệt, chỉ mô phỏng trên dữ liệu tổng hợp.
- Lệnh và dữ liệu: M14 · previewPurge(policyVersion, targets) → phạm vi, mốc và lý do loại trừ.
- Chuyển trạng thái: Sau duyệt, worker kiểm lại hold và tham chiếu từng mục trước xử lý, theo dõi phần còn lại và tombstone tối thiểu.
- Từ chối: Hold mới, mất quyền hoặc backup chưa xử lý chặn xác nhận xóa hoàn tất.
- Cần chốt: DEC-11 về thời hạn, bản sao lưu và quyền gỡ hold.

## Kịch bản nghiệp vụ

- Phase: P2 admin policy & simulated retention on synthetic assets; no regulatory certification. Actor: policy admin + authorized records custodian.
- Main: set versioned retention duration/start/status and hold flags, preview affected objects and reason, notices/grace period, explicit purge approval and asynchronous deletion of allowed derived/binary data + minimal tombstone/audit per policy, verify references/backups/lifecycle; alt archive/restore before purge; exc active envelope, hold, external dependency, wrong scope, backup pending → block/report incomplete.
- Perm/security: least privilege record policy separate owner/signer; never purge active or referenced evidence silently; no claim recoverable after confirmed physical purge; no promises about copies already downloaded; no content in retained minimal deletion log beyond allowed policy. DEC-11 retention policy must resolve before production.
- Dependencies: F05-08, F14-01, F14-03, F14-04, F18-02, F19-03. Screen: S44, S29, S34. Workflow: WF-35.


- Source: DS-PURGE, DS-E (retention/archive).

## Stable acceptance criteria
| AC ID | Kết quả cần quan sát | Phạm vi |
|---|---|---|
| AC-F14-05-01 | legal/internal hold stops job, countdown messages/preview exact; scope-revoked job cancels; partial cleanup status tracks remaining artifacts/derived indexes; audit deletion event retained per policy, no silent rewrite history. | P2 proposed |

## Backend logical implementation (activation-gated)

**P2 synthetic policy simulation; NOT_RUN.** DEC-11 policy approval and actual storage/backups/deletion proof precede physical purge. Archive/visibility does not delete data or affect cryptographic validity. No regulatory retention certification, no automatic destructive job on live data.

- **Commands:** explicitly assigned policy admin versions approved data-class retention rule (start basis/duration/eligible states/grace/backup handling); records custodian sets/clears scoped hold with purpose and separate authorization. Policy version immutable; changes not silently retroactive. Preview purge candidates from authoritative records in allowed scope, exact reason/deadline/policy/input digest/expected revision and dependent references; no enumeration of inaccessible items. Notify only permitted recipients via existing delivery. Explicit purge approval bound to exact candidate set/policy/preview digest and proof, separate from archive/restore. Require private/export evidence when policy demands, no fake backup confirmation.
- **Eligibility/fence:** under owner transaction lock current resource/ref graph and active policy/hold revision; reject open/active envelope, hold, required evidence reference, dependency/backup pending, stale preview/proof or revoked authority. Hold applied before irreversible dispatch prevents purge; if irreversible deletion already started, hold/new decision can't promise retroactive restoration—report conflict/partial and freeze remaining work. Establish durable per-object fence and state APPROVED → QUEUED → DELETE_STARTED → COMPLETE/PARTIAL/UNKNOWN/canceled; enforce current actor/policy/hold before each destructive step (same lock/fence with hold changes), not DB lock during external delete. Retire permission on revoke; late stale result cannot mark new work complete. Known absence/deleted requires verified adapter evidence; unknown provider/backup status no blind retry or claim confirmed. Track remaining artifacts/derived indexes and backup policy; never remove required reference silently, no destroy signer keys/evidence implicitly.
- **Minimum data:** reuse versioned policy, explicit hold and preview/approval context, bounded job/fence and minimal tombstone/audit only where actual policy requires. Purge can run as synthetic fixture before production, no default periodic deletion or table per stage. Retain only policy-allowed scope/resource/ref/outcome/time reason; originals/signatures not rewritten. Downloaded/external copies beyond scope; never promise recoverable after confirmed physical purge.
- **AC-F14-05-01 proof:** frozen synthetic time preview deadline/start/notice exact; hold before dispatch blocks and race serializes with fence; active/ref/backup pending, stale policy or role revoke cancels/denies. Simulate partial storage/index/backup failure and unknown delete, verify no false completion or retry past fence; tombstone retained, old audit/evidence unmodified. Check successful allowed purge receipt and nonreturn from local store only; restore not claimed after verified purge.

## Giao diện

<!-- BEGIN SCREEN CONTEXT -->
| Màn hình | Route | Operation thuộc vùng | Thiết kế |
| --- | --- | --- | --- |
| [Screen S44 · Retention, trust & workspace policy](../../screens/S44_retention-trust-workspace-policy/spec.md) | /w/:workspaceId/settings/policies | Chưa mở | NOT_DESIGNED |
| [Screen S29 · Evidence & audit](../../screens/S29_evidence-audit/spec.md) | /w/:workspaceId/envelopes/:envelopeId/evidence | Chưa mở | NOT_DESIGNED |
| [Screen S34 · System health & policy](../../screens/S34_system-health-policy/spec.md) | /admin/ops | Chưa mở | NOT_DESIGNED |
<!-- END SCREEN CONTEXT -->

## Ca kiểm thử

### Kiểm thử theo quyết định · NOT_RUN

TC-F14-05-01 → AC-F14-05-01 · fixture tổng hợp. Đặt hold sau preview trước khi job chạy. Kiểm inventory fixture và audit cho thấy bytes, index và evidence vẫn còn, job báo bị chặn.
