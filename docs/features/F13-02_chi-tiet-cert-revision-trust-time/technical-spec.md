# F13-02 — Chi tiết cert, revision, trust, time

<!-- BEGIN FEATURE CONTEXT -->
Rank 31 · M13 Document Verification · P0 · Slice S06 · [DETAILED](../../system/implementation-status.md#design-readiness)

- Phụ thuộc F11-03, F11-04 · [gate](../../system/vertical-slices.md) P06 · [support](../../system/dependency-graph.md) —
- [BR](../../system/business-rules.md) BR-16, BR-27, BR13-02 · [Security](../../system/security-invariants.md) SEC-03, SEC-07, SEC-09, SEC-10, SEC-14 · [quyền](../../system/permissions.md) · [WF-17](../../flows/WF-17_xac-minh-pdf-m13.md), [WF-18](../../flows/WF-18_thu-hoi-cert-m11-m13.md)
- [Mô hình logic](../../system/domain-model.md#logical-erd) · BE dự kiến apps/api/src/modules/verification/validation/, Specialized trust/local-analysis boundary: exact existing or proposed path resolved at activation. Chưa mở DDL, HTTP mới hoặc code cho toàn feature.
<!-- END FEATURE CONTEXT -->

## Quyết định nghiệp vụ

- Chủ thể và quyền: Verifier cô lập chỉ nhận bytes, policy và trust pack. Core gửi thêm expected context qua luồng nội bộ.
- Lệnh và dữ liệu: M13 · evaluateSignatures(revisions, pack, checkedAt) → kết quả crypto, diff, trust, status và thời gian từng chữ ký.
- Chuyển trạng thái: Chỉ tính toán, không sửa artifact. Kết luận hiện tại theo trục bắt buộc và ghi lý do riêng cho bằng chứng lịch sử.
- Từ chối: CRL cũ làm status chưa đủ. Append ngoài policy không được xanh dù chữ ký cũ còn đúng toán học.
- Cần chốt: Bộ fixture diff hợp lệ theo từng profile PDF và thời hạn status.

## Canonical scope amendment
P0 per-axis crypto/integrity/trust/revision/status/time; unknown required current axis not green; historical time UNKNOWN distinct from current-time verdict; no legal-grade claim; advanced timestamp/history profile P2/P3 after PoC.

## Kịch bản nghiệp vụ

**Phạm vi** · P0 per-axis crypto/integrity/trust/revision/status/time; unknown not green, no legal-grade claim; advanced timestamp/history profile P2/P3 after PoC.

M13. Value: phân biệt integrity vs trust/status. Actor independent service/verifier; pre parsed signatures. Main: per-signature CMS/ByteRange result, issuer/serial/validity/trust, revocation status và time basis; phân tích post-sign modifications allowed vs unauthorized; trusted timestamp separate; aggregate current VALID_AT_CHECK_TIME/INVALID_BY_POLICY/INDETERMINATE hoặc UNSIGNED/UNSUPPORTED/MALFORMED, historical UNKNOWN tách riêng, có reason. Alt cert revoked sau trusted signing time có thể còn valid tại historical policy nếu evidence đủ; thiếu trusted timestamp => claimed time riêng, historical assurance unknown. Exception missing chain/CRL stale/unsupported changes báo unknown/invalid rõ. Post reason/policy/version/anchor. Rules BR13-02. Perm result scoped. Security no untrusted network fetch, redact unnecessary PII. Dep F11-03/04. F13-01 gọi lõi đánh giá này khi tích hợp report public. Screen Verification report/Certificate detail.

## Stable acceptance criteria
| AC ID | Kết quả cần quan sát | Phạm vi |
|---|---|---|
| AC-F13-02-01 | 2 append signatures hợp lệ không false tamper; sửa nội dung flagged; unknown root hoặc stale/missing required current status không green; absence timestamp hiển thị historical UNKNOWN, current policy may be VALID_AT_CHECK_TIME only if all required current axes pass. | P0 slice; phase expanded AC review |

## Logical implementation context

### Intent and acceptance linkage
- Capability: Construct per-signature report for integrity, revision, certificate chain, status and time.

### Decision logic and guard
Use independent parsed bytes/trust pack; distinguish valid CMS, trusted chain, allowed vs unauthorized revision changes, current status and historical basis. Claimed signing time is not trusted timestamp; lack evidence not safe green.

### Request, state and data flow
1. Bind submitted bytes, checkedAt, pinned policy and verified trust material. Guest verification must work without Core DB, session or private repository access.
2. Compute report per signature and aggregate justified policy; preserve reason/status/anchor fingerprint and evidence time. Do not assume append invalidates prior signature or assume any append allowed. Network retrieval only explicit trusted pack policy, no untrusted URL.
3. Display per-axis results plus current policy verdict and separate historical UNKNOWN with reasons; certificate detail and timestamp basis. No legal qualification claim or naked public receipt ID.
4. Failure path must not publish a transition or expose forbidden resource facts; show bounded safe result. Evaluate stale inputs explicitly. Verify exact state/effect inside relevant owner boundary.

### Verdict and time separation
Internal demo current check can be VALID_AT_CHECK_TIME only when required integrity, supported profile, permitted revision diff, pinned-root trust and fresh status at checkedAt pass. Missing required current evidence → INDETERMINATE; known policy failure → INVALID_BY_POLICY (not equivalent to bad signature math). UNSIGNED/UNSUPPORTED/MALFORMED are distinct outcomes. P0 has no trusted TSA: claimed signing time is informational, historical validity UNKNOWN, even when all required current axes pass. Public report cannot prove consent, membership, completion or legal validity from PDF alone. See [signing protocol](../../system/pki-and-signing.md).

### Failure/edge verification and user story
Two approved incremental signatures validate; signed bytes tamper flagged; revoked after trusted signing time considered with sufficient status evidence; unknown root/stale CRL never current valid; no trusted timestamp remains historical UNKNOWN even if all current axes pass. No blanket valid or legal claim.


## Slice S06 activation and implementation sequence (proposed, NOT_RUN)
**Gate:** P06; **AC:** AC-F13-02-01. No implementation until prerequisite minimum capabilities and mandatory PoC evidence.

| Task | Target / observable result | Verification |
|---|---|---|
| F13-02-A | Inspect actual source, current scope/permissions, compare dependencies; record P06 proof and selected logical design. | Reconciled plan/paths, no future physical contracts. |
| F13-02-B | Construct per-signature report for integrity, revision, certificate chain, status and time. Freeze only needed current-slice contracts and add owner guard/command. | Real positive and denial/validation test per technical spec. |
| F13-02-C | Implement transaction/state transitions and relevant integrations; validate fault/retry/revocation behavior without speculative infrastructure. | Two approved incremental signatures validate; signed bytes tamper flagged; revoked after trusted signing time considered with sufficient status evidence; unknown root/stale CRL never current valid; no trusted timestamp remains historical UNKNOWN even if all current axes pass. No blanket valid or legal claim. |
| F13-02-D | Wire only applicable approved UI/real API or worker boundary; demonstrate expected state/errors and update docs from actual code. | AC-F13-02-01; actual integration and browser/technical evidence, no mock completion. |

## Giao diện

<!-- BEGIN SCREEN CONTEXT -->
| Màn hình | Route | Operation thuộc vùng | Thiết kế |
| --- | --- | --- | --- |
| [Screen S28 · Verification report](../../screens/S28_verification-report/spec.md) | /verify/:verificationId | Chưa mở | NOT_DESIGNED |
<!-- END SCREEN CONTEXT -->

## Ca kiểm thử

### Kiểm thử theo quyết định · NOT_RUN

TC-F13-02-01 → AC-F13-02-01 · fixture tổng hợp. Chạy lại một PDF hai chữ ký với CRL mới rồi CRL hết hạn. So report, integrity giữ nguyên, lần sau không VALID_AT_CHECK_TIME, thiếu TSA vẫn ghi historical UNKNOWN.
