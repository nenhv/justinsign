# F12-02 — Tạo CMS/PAdES, multi-sign incremental

<!-- BEGIN FEATURE CONTEXT -->
Rank 32 · M12 Digital Signature · P0 · Slice S06 · [DETAILED](../../system/implementation-status.md#design-readiness)

- Phụ thuộc F11-04, F12-01 · [gate](../../system/vertical-slices.md) P06 · [support](../../system/dependency-graph.md) independent_validation_core, consent_grant_pair
- [BR](../../system/business-rules.md) BR-12, BR-13, BR-28, BR12-02 · [Security](../../system/security-invariants.md) SEC-02, SEC-04, SEC-05, SEC-06, SEC-07, SEC-08, SEC-09, SEC-10, SEC-14 · [quyền](../../system/permissions.md) · [WF-09](../../flows/WF-09_ky-mot-nguoi-m09m12.md), [WF-10](../../flows/WF-10_ky-nhieu-nguoi-tuan-tu-m09m12.md), [WF-11](../../flows/WF-11_ky-song-song-ve-nghiep-vu-m09-m12.md)
- [Mô hình logic](../../system/domain-model.md#logical-erd) · BE dự kiến apps/api/src/modules/signing/preparation/, Specialized trust/local-analysis boundary: exact existing or proposed path resolved at activation. Chưa mở DDL, HTTP mới hoặc code cho toàn feature.
<!-- END FEATURE CONTEXT -->

## Quyết định nghiệp vụ

- Chủ thể và quyền: Worker chuẩn bị chỉ đọc head và field đã xác nhận theo scope. Gateway chỉ ký khi có claim F12-01 đúng binding.
- Lệnh và dữ liệu: M12 · prepareRevision(head, assignedFields, cert) → prepared PDF, ByteRange và DER SignedAttributes. Sau claim, embedSignature → candidate riêng.
- Chuyển trạng thái: Giữ nguyên prefix, đặt digest ByteRange vào messageDigest, ký đúng DER đã duyệt rồi điền Contents cố định. Không publish trước F12-03.
- Từ chối: Tràn placeholder, thay đổi ngoài vùng cho phép hoặc head đã tiến buộc cách ly và review lại.
- Cần chốt: Dung lượng placeholder và bộ thay đổi incremental được verifier chấp nhận.

## Kịch bản nghiệp vụ

**Phạm vi** · P0 one PDF two per-signer CMS/PAdES incremental signatures; B-B candidate; multi-doc & parallel P1/P2 serialized per document.

M12. Value: chữ ký thật từng signer giữ revisions cũ. Actor signing service; pre eligible signer/assignment, base revision and active cert. Main: PREPARE giữ bytes đã ký, tạo placeholder/ByteRange, CMS signed attributes chứa messageDigest của ByteRange **không gọi Transit**; render chính xác prepared bytes → consent/MFA → one-use authorization → ký exact DER attrs qua gateway rồi embed CMS vào placeholder đã khóa, tạo candidate; không flatten/reseal sau R1; kiểm prior revisions. Alt parallel business: A/B cùng READY, A commit R1; B intent R0 stale, review R1 và authorize lại; append serialized. Multi-item bind digest từng item/danh sách đã consent, một item demo trước. Exception concurrency/placeholder overflow/PDF invalid/digest mismatch quarantine, no overwrite. Post signature candidate. Rules BR12-02. Perm signing service. Security SHA-256+ theo policy, unsafe PDF reject/normalize trước R0. Dep F12-01/M05/M07/F11-04. Screen Signing progress/Signature details.

## Stable acceptance criteria
| AC ID | Kết quả cần quan sát | Phạm vi |
|---|---|---|
| AC-F12-02-01 | 2 signatures 2 cert fingerprints; R2 không phá ByteRange R1; race không mất signature; sửa text signed bị phát hiện. | P0 slice; phase expanded AC review |

## Logical implementation context

### Intent and acceptance linkage
- Capability: Prepare PDF incremental revision and CMS/PAdES candidate.

### Decision logic and guard
PREPARE requires eligible current account/assignment, exact validated fields, current base and active signer cert/key version; no signing authorization exists yet and no Transit call permitted. SIGN/EMBED requires already prepared immutable bytes, consent + fresh MFA and consumed one-use authorization bound to that exact preparation. Distinguish PDF ByteRange hash from DER CMS SignedAttributes signing input; implementation/library proof P06 mandatory.

### Request, state and data flow
1. Resolve actor, authoritative resource version/state, permission and scope from server; validate inputs and relevant current policy (not UI authority).
2. **PREPARE** immutable stage, retaining previous bytes/signatures; generate fixed placeholder/ByteRange, exact digest and DER CMS signed attributes. Store stage only for eligible review; never publish candidate or call Transit here. F10-03 renders these exact prepared bytes and binds affirmative consent + fresh MFA.
3. **SIGN/EMBED**: F12-01 consumes exact bound authorization, durably fences dispatch, calls Transit with frozen DER attrs. Embed returned CMS solely in the reserved Contents range of the already-prepared PDF. No regeneration, silent rebase, flatten or reseal. A changed stage/hash/attrs/head/cert/field or overflow requires a new review; per-item appends serialized.
4. Candidate remains isolated, not signed success. Unsupported PDF/overflow/tamper/stale revision quarantine and require review; do not silently rebuild missing signed data.
5. Failure path must not publish a transition or expose forbidden resource facts; show bounded safe result. Evaluate stale inputs explicitly. Verify exact state/effect inside relevant owner boundary.

### Exact artifact chain
Source DocumentVersion is immutable original. SEND freezes an item-specific R0 that already includes declared signature/text field placeholders; R0 is not written back to the source version. A sees prepared C(A,R0), commits R1 only after F12-03. B sees R1 and C(B,R1); R2 must preserve R1 exact prefix, A signature and A locked field values. Track separately sourceVersionSHA256, baseRevisionSHA256, preparedFileSHA256, pdfByteRangeSHA256, attrsDER_SHA256 and finalRevisionSHA256 as logical values. See [signing protocol](../../system/pki-and-signing.md).

### Failure/edge verification and user story
Use two actual signer certificates, R2 append leaves R1 bytes and valid original signature; tampering flagged; wrong CMS attribute input rejected; preparation performs zero key operations; altered prepared bytes/DER/field/head/cert rejected before dispatch; overflow after dispatch quarantined and requires new review; same-base race never loses signature, no second append without new proof.


## Slice S06 activation and implementation sequence (proposed, NOT_RUN)
**Gate:** P06; **AC:** AC-F12-02-01. No implementation until prerequisite minimum capabilities and mandatory PoC evidence.

| Task | Target / observable result | Verification |
|---|---|---|
| F12-02-A | Inspect actual source, current scope/permissions, compare dependencies; record P06 proof and selected logical design. | Reconciled plan/paths, no future physical contracts. |
| F12-02-B | Prepare PDF incremental revision and CMS/PAdES candidate. Freeze only needed current-slice contracts and add owner guard/command. | Real positive and denial/validation test per technical spec. |
| F12-02-C | Implement transaction/state transitions and relevant integrations; validate fault/retry/revocation behavior without speculative infrastructure. | Use two actual signer certificates, R2 append leaves R1 bytes and valid original signature; tampering flagged; wrong CMS attribute input rejected; preparation performs zero key operations; altered prepared bytes/DER/field/head/cert rejected before dispatch; overflow after dispatch quarantined and requires new review; same-base race never loses signature, no second append without new proof. |
| F12-02-D | Wire only applicable approved UI/real API or worker boundary; demonstrate expected state/errors and update docs from actual code. | AC-F12-02-01; actual integration and browser/technical evidence, no mock completion. |

## Giao diện

<!-- BEGIN SCREEN CONTEXT -->
| Màn hình | Route | Operation thuộc vùng | Thiết kế |
| --- | --- | --- | --- |
| [Screen S24 · Confirm intent & authorization](../../screens/S24_confirm-intent-authorization/spec.md) | /sign/:assignmentId/confirm | Chưa mở | NOT_DESIGNED |
| [Screen S25 · Recipient result](../../screens/S25_recipient-result/spec.md) | /sign/:assignmentId/result | Chưa mở | NOT_DESIGNED |
| [Screen S19 · Envelope detail](../../screens/S19_envelope-detail/spec.md) | /w/:workspaceId/envelopes/:envelopeId | Chưa mở | NOT_DESIGNED |
<!-- END SCREEN CONTEXT -->

## Ca kiểm thử

### Kiểm thử theo quyết định · NOT_RUN

TC-F12-02-02 → AC-F12-02-01 · fixture tổng hợp. Dùng candidate R2 có một thay đổi ngoài Contents so với bản đã xem. Kiểm byte diff và kết quả verifier, hash head vẫn R1, không tự ký lại.

### Activation fixture · NOT_RUN

TC-F12-02-01 → AC-F12-02-01 · P06 · SEC-04–08. Use two synthetic enrolled subjects, two certificate fingerprints, and one item. Preserve R1 while appending R2. Verify both revisions independently. Race two jobs on the same head. Reject a stale reviewed digest before invocation. After an uncertain provider result forbid another invocation without reconciliation. A candidate never advances the head until F12-03 verifies, persists evidence and commits under CAS. Confirm a modified signed passage is detected.
