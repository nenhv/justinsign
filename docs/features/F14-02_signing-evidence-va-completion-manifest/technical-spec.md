# F14-02 — Signing Evidence và completion manifest

<!-- BEGIN FEATURE CONTEXT -->
Rank 38 · M14 Evidence & Audit · P0 · Slice S07 · [DETAILED](../../system/implementation-status.md#design-readiness)

- Phụ thuộc F09-04, F12-03, F14-01 · [gate](../../system/vertical-slices.md) P07 · [support](../../system/dependency-graph.md) —
- [BR](../../system/business-rules.md) BR-14, BR-17, BR14-02 · [Security](../../system/security-invariants.md) SEC-02, SEC-07, SEC-08, SEC-09, SEC-10, SEC-13 · [quyền](../../system/permissions.md) · [WF-16](../../flows/WF-16_hoan-tat-envelope-m09-m12-m14-m18.md)
- [Mô hình logic](../../system/domain-model.md#logical-erd) · BE dự kiến apps/api/src/modules/audit/evidence/. Chưa mở DDL, HTTP mới hoặc code cho toàn feature.
<!-- END FEATURE CONTEXT -->

## Quyết định nghiệp vụ

- Chủ thể và quyền: Core ràng buộc evidence tại commit. Người dùng chỉ xuất bằng chứng đúng assignment hoặc quyền được cấp.
- Lệnh và dữ liệu: M14 · bindEvidence(tx, snapshot, revision, validationRef) → manifest có hash cuối và lineage đến từng cert, intent và action.
- Chuyển trạng thái: Kiểm head dưới khóa của M12/M09, ghi liên kết tối thiểu trước COMPLETED ở Slice S06. Xuất đầy đủ ở Slice S07.
- Từ chối: Hash sai hoặc sự kiện thiếu chặn hoàn tất. Gói partial không được ghi là hoàn chỉnh.
- Cần chốt: Chuẩn canonical cho manifest và tập trường được xuất cho recipient.

## Kịch bản nghiệp vụ

**Phạm vi** · P0 manifest of file hash/identity/revision/event provenance; unsigned workflow receipt is metadata not signature; optional signed receipt/checkpoint P2.

M14. Value: liên kết artifacts/intent/status, không giả X.509 cert. Actor service/sender/assigned recipient; pre committed signature/revision. Main: link envelope snapshot, artifact SHA-256, signature IDs/cert fingerprints/serial, authorized interaction ID/time/event sequence; manifest version/status, completion receipt; export PDF, public chain/meta + permitted audit subset. Alt partial export label incomplete; verifier vẫn kiểm CMS không manifest. Exception missing event/hash mismatch flag no complete. Post readonly evidence. Rules BR14-02/09-04. Perm evidence.export scoped. Security excludes secrets/OTP/private key; minimize PII. Dep F12-03/F09-04/F14-01. Screen Evidence timeline, Completion receipt.

## Stable acceptance criteria
| AC ID | Kết quả cần quan sát | Phạm vi |
|---|---|---|
| AC-F14-02-01 | manifest hash bytes exact; mismatch detected; incomplete not complete; export no secret. | P0 slice; phase expanded AC review |

## Logical implementation context

### Intent and acceptance linkage
- Capability: Bind complete/partial evidence to final bytes, signer facts and exact snapshot.

### Decision logic and guard
Require committed signature/revision/authorized interaction and permitted evidence reader. A manifest is workflow metadata, not an X.509 signature or proof of public CA trust. Unsigned manifest hash proves no origin if attacker replaces both manifest and hash. Compare against independently retained trusted reference, not hash packaged alongside file alone. P0 no platform sealing/checkpoint service required. Scope recipients to assigned artifact.

### Request, state and data flow
1. Resolve actor, authoritative resource version/state, permission and scope from server; validate inputs and relevant current policy (not UI authority).
2. Build deterministic canonical manifest of snapshot, exact SHA-256(final bytes), revision/signature/cert fingerprint and evidence event refs, authenticated independent validation context/result reference; verify digest and completeness before status promotion. Mandatory minimum S06 finalization binding (tested P06) with exact final bytes digest, per-signature provenance + committed evidence facts sufficient for F09-04/F10-04. Full scoped package/export S07 (P07); do not delay evidence binding until S07 or mark full feature verified in S06; historic evidence retained without raw secrets.
3. Export readonly PDF and public trust/allowed audit data only, label partial/incomplete or corruption clearly. Independent PDF verification still possible without manifest.
4. Failure path must not publish a transition or expose forbidden resource facts; show bounded safe result. Evaluate stale inputs explicitly. Verify exact state/effect inside relevant owner boundary.

### Failure/edge verification and user story
Mismatched final bytes/manifest -> detectable and no complete success; missing required evidence incomplete; repeat finalize stable reference; export excludes OTP/keys and denied tenant data.


## Slice S07 activation and implementation sequence (proposed, NOT_RUN)
**Gate:** P07; **AC:** AC-F14-02-01. No implementation until prerequisite minimum capabilities and mandatory PoC evidence.

| Task | Target / observable result | Verification |
|---|---|---|
| F14-02-A | Inspect actual source, current scope/permissions, compare dependencies; record P07 proof and selected logical design. | Reconciled plan/paths, no future physical contracts. |
| F14-02-B | Bind complete/partial evidence to final bytes, signer facts and exact snapshot. Freeze only needed current-slice contracts and add owner guard/command. | Real positive and denial/validation test per technical spec. |
| F14-02-C | Implement transaction/state transitions and relevant integrations; validate fault/retry/revocation behavior without speculative infrastructure. | Mismatched final bytes/manifest -> detectable and no complete success; missing required evidence incomplete; repeat finalize stable reference; export excludes OTP/keys and denied tenant data. |
| F14-02-D | Wire only applicable approved UI/real API or worker boundary; demonstrate expected state/errors and update docs from actual code. | AC-F14-02-01; actual integration and browser/technical evidence, no mock completion. |

## Giao diện

<!-- BEGIN SCREEN CONTEXT -->
| Màn hình | Route | Operation thuộc vùng | Thiết kế |
| --- | --- | --- | --- |
| [Screen S29 · Evidence & audit](../../screens/S29_evidence-audit/spec.md) | /w/:workspaceId/envelopes/:envelopeId/evidence | Chưa mở | NOT_DESIGNED |
| [Screen S25 · Recipient result](../../screens/S25_recipient-result/spec.md) | /sign/:assignmentId/result | Chưa mở | NOT_DESIGNED |
<!-- END SCREEN CONTEXT -->

## Ca kiểm thử

### Kiểm thử theo quyết định · NOT_RUN

TC-F14-02-01 → AC-F14-02-01 · fixture tổng hợp. Thay một byte bản cuối giữa bước dựng manifest và readback. So digest, trạng thái DB và receipt. Không công bố gói hoàn chỉnh, giữ revision đã commit.
