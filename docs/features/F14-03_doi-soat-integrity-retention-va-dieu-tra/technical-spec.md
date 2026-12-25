# F14-03 — Đối soát integrity, retention và điều tra

<!-- BEGIN FEATURE CONTEXT -->
Rank 71 · M14 Evidence & Audit · P1 · Slice S09 · [LOGICAL](../../system/implementation-status.md#design-readiness)

- Phụ thuộc F14-01 · [gate](../../system/vertical-slices.md) P09 · [support](../../system/dependency-graph.md) —
- [BR](../../system/business-rules.md) BR-17, BR-25, BR-26, BR14-03 · [Security](../../system/security-invariants.md) SEC-02, SEC-07, SEC-08, SEC-09, SEC-10, SEC-13 · [quyền](../../system/permissions.md) · [WF-16](../../flows/WF-16_hoan-tat-envelope-m09-m12-m14-m18.md), [WF-25](../../flows/WF-25_quan-tri-toi-thieu-m19.md)
- [Mô hình logic](../../system/domain-model.md#logical-erd) · BE dự kiến apps/api/src/modules/audit/. Chưa mở DDL, HTTP mới hoặc code cho toàn feature.
<!-- END FEATURE CONTEXT -->

## Quyết định nghiệp vụ

- Chủ thể và quyền: Operator có audit.reconcile chỉ điều tra đối tượng thuộc scope được cấp.
- Lệnh và dữ liệu: M14 · reconcileEvidence(targetVersion, baseline) → danh sách sai lệch hoặc chưa đủ căn cứ.
- Chuyển trạng thái: Đối chiếu checkpoint và chuỗi fact. Ghi phát hiện hoặc điều chỉnh bằng event bổ sung.
- Từ chối: Không kết luận toàn vẹn từ manifest và hash cùng nguồn không xác thực.
- Cần chốt: Nơi lưu baseline độc lập và người được quyền công bố.

## Kịch bản nghiệp vụ

M14. Value: phát hiện sai lệch không blockchain. Actor authorized admin/operator; pre evidence and policy known. Main: kiểm hash/manifest/revision refs/event completeness, report missing/modified; resolve bằng correction event. Alt export report, retention preserve required evidence. Exception thiếu trusted baseline => inconclusive not tamper-proof. Post discrepancy retained. Rules BR14-03. Perm audit.reconcile/read scoped. Security no silent rewrite, hash chain không chống admin rewrite mọi anchor; signed checkpoint optional D02. Dep F14-01. Dùng manifest F14-02 khi có hoặc checkpoint tin cậy tương ứng. Screen Admin audit.

## Stable acceptance criteria
| AC ID | Kết quả cần quan sát | Phạm vi |
|---|---|---|
| AC-F14-03-01 | changed event/hash mismatch detected when trusted manifest available; không xóa event qua UI; thiếu baseline unknown. | P1 proposed |

## Backend logical implementation (activation-gated)

**P1; activation-gated; NOT_RUN.** Detect divergence relative to independently trusted baseline, not immutable against an operator who replaces all artifacts/checkpoints. Reuse F14-01 append-only events, F14-02 immutable completion manifest and F13 verification.

- **Command:** scoped audit reconciler (authorized operator, separate audit access; platform admin alone no full document access) chooses explicit allowed resource/version/time range and trusted baseline reference. Filter authorization before query/count; pin checkpoint/ref/policy and exact target set/revision; bounded scan of audit sequence, expected event/correlation/manifest/file refs, compare canonical event digest/chain links and actual immutable bytes and signature verification, not only metadata hashes. Missing object/ref, changed digest, broken sequence, wrong signature or unavailable proof distinguished. Without independent trusted baseline, consistency may be checked but authenticity INCONCLUSIVE; unanchored self-consistent chain not trust proof. Unknown external state not accused of tamper.
- **Outcome:** produce redacted finding with scope/target/revision, expected vs observed digest/sequence, trusted anchor provenance, check time and category (MATCH/MISMATCH/MISSING/INCONCLUSIVE), plus safe investigation action. Read-only analysis cannot repair/change old records; under owner transaction lock finding/current resolution state, authorized operator attaches correction/new audit event referencing original event/version/finding with reason and optional independently verified artifact. Require exact current scope and relevant proof, preserve original and prior findings. CAS duplicate/stale reconciliation resolution (not rewrite event/hash chain). Recheck ACL before output/possible download; no leak of unrelated metadata.
- **Minimum data:** reuse event, manifest, trusted reference if actual independently anchored, bounded investigation result/audit event only if retention needed. No speculative hash-chain/ledger or duplicate forensic event store; signed checkpoint optional only when selected/proven. DEC-11 retention gate unchanged.
- **AC-F14-03-01 proof:** in isolated synthetic fixture alter/delete event or substitute blob where independent baseline exists; detect correct mismatch/missing, never repair automatically. Remove trusted anchor and show inconclusive, not green. Concurrent correction attempts yield one resolved decision plus immutable original, unauthorized update/delete via DB role/API denied, cross-tenant list/export no metadata; simulated audit failure rolls back correction. No claimed tamper-proof/legal compliance.

## Giao diện

<!-- BEGIN SCREEN CONTEXT -->
| Màn hình | Route | Operation thuộc vùng | Thiết kế |
| --- | --- | --- | --- |
| [Screen S29 · Evidence & audit](../../screens/S29_evidence-audit/spec.md) | /w/:workspaceId/envelopes/:envelopeId/evidence | Chưa mở | NOT_DESIGNED |
| [Screen S34 · System health & policy](../../screens/S34_system-health-policy/spec.md) | /admin/ops | Chưa mở | NOT_DESIGNED |
<!-- END SCREEN CONTEXT -->

## Ca kiểm thử

### Kiểm thử theo quyết định · NOT_RUN

TC-F14-03-01 → AC-F14-03-01 · fixture tổng hợp. Bỏ một fact trong bản sao fixture, đối soát với checkpoint đã giữ riêng rồi bỏ checkpoint. Kiểm báo cáo chuyển từ phát hiện thiếu sang chưa đủ cơ sở, không sửa bản gốc.
