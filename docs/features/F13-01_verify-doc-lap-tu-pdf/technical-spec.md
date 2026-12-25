# F13-01 — Verify độc lập từ PDF

<!-- BEGIN FEATURE CONTEXT -->
Rank 34 · M13 Document Verification · P0 · Slice S06 · [DETAILED](../../system/implementation-status.md#design-readiness)

- Phụ thuộc F11-04, F13-02 · [gate](../../system/vertical-slices.md) P06 · [support](../../system/dependency-graph.md) —
- [BR](../../system/business-rules.md) BR-16, BR-22, BR13-01 · [Security](../../system/security-invariants.md) SEC-03, SEC-07, SEC-09, SEC-10, SEC-14 · [quyền](../../system/permissions.md) · [WF-17](../../flows/WF-17_xac-minh-pdf-m13.md)
- [Mô hình logic](../../system/domain-model.md#logical-erd) · BE dự kiến apps/api/src/modules/verification/verify/, Specialized trust/local-analysis boundary: exact existing or proposed path resolved at activation. Chưa mở DDL, HTTP mới hoặc code cho toàn feature.
<!-- END FEATURE CONTEXT -->

## Quyết định nghiệp vụ

- Chủ thể và quyền: Guest chỉ kiểm PDF tự cung cấp với trust pack đã chọn, không truy cập dữ liệu Core.
- Lệnh và dữ liệu: M13 · verifySuppliedPdf(bytes, trustPolicy) → report có hash tệp, từng chữ ký và checkedAt.
- Chuyển trạng thái: Parser giới hạn trong sandbox, duyệt revision theo thứ tự, trả kết quả cho người nộp. Không ghi DB nghiệp vụ hoặc giữ PDF mặc định.
- Từ chối: Tệp lỗi khác với tệp chưa ký. Không gọi URL nhúng hoặc nhận root trong PDF làm anchor.
- Cần chốt: Hạn mức parser, thời gian xử lý và TTL receipt công khai.

## Kịch bản nghiệp vụ

**Phạm vi** · P0 independent validator using PDF + trusted pack without app DB; if claim full provider outage, local external tool proof separately. Product CLI P2.

M13. Value: dựa file và trust anchors không cần app DB. Actor VERIFIER/GUEST; pre supplied file PDF within limit. Main: parse an toàn, list signatures, integrity/CMS/ByteRange, chain trust, check status per policy; report. Alt unsigned => UNSIGNED; unknown trust => INDETERMINATE; CLI offline SHOULD nếu đủ thời gian. Exception malformed/encrypted/unsupported or CRL unavailable => unsupported/unknown not valid. Post report không cần DB. Rules BR13-01. Perm public verify supplied input only. Security parser limits/sandbox, no retain original default, prevent SSRF từ embedded cert URLs. Dep F11-04/F13-02. Screen Public verification upload/report.

## Stable acceptance criteria
| AC ID | Kết quả cần quan sát | Phạm vi |
|---|---|---|
| AC-F13-01-01 | app DB offline vẫn verify với trust pack; unsigned/malformed không báo valid; unknown root not trusted. | P0 slice; phase expanded AC review |

## Logical implementation context

### Intent and acceptance linkage
- Capability: Independently verify an uploaded PDF against supplied/curated trust pack.

### Decision logic and guard
Bound file size/pages/parsing and domain; supplied bytes only, no lookup needed in Core DB; no arbitrary network fetching from embedded URLs. Reject malformed/encrypted/unsupported safely. No default retention of uploaded original.

### Request, state and data flow
1. Public guest verifies only bytes supplied in this bounded request; no account, workspace, document version lookup or Core DB dependency. Resolve submitted file, curated root policy and request receipt only; enforce limits and authorize report receipt reads.
2. Sandbox parser, enumerate signatures, calculate ByteRange integrity and validate CMS/chain under explicit root policy and status evidence; independent validation core reused before signing publication. No signing key/API access; absence signature -> UNSIGNED. Public report cannot assert app-specific receipt/consent or finalization; commit validator uses a separate internal exact-context request and authenticated result trusted by Core.
3. Report integrity/trust/status separately with internal CA disclaimer. Unknown required current trust/status is INDETERMINATE; unsupported/malformed/unsigned distinct. If required current axes all pass, VALID_AT_CHECK_TIME under internal demo policy; absence of trusted historical signature time remains HISTORICAL UNKNOWN and not proof of legal/historical validity. CLI offline optional scope after proof.
4. Failure path must not publish a transition or expose forbidden resource facts; show bounded safe result. Evaluate stale inputs explicitly. Verify exact state/effect inside relevant owner boundary.

### Failure/edge verification and user story
Core DB offline with supplied bytes/root still verify; tamper/malformed/unsigned differ; unknown root/CRL stale report nontrusted/unknown; no uploaded real file retained unexpectedly. Fresh status + no TSA shows VALID_AT_CHECK_TIME and explicit historical UNKNOWN; expired receipt or naked result ID denied.


## Slice S06 activation and implementation sequence (proposed, NOT_RUN)
**Gate:** P06; **AC:** AC-F13-01-01. No implementation until prerequisite minimum capabilities and mandatory PoC evidence.

| Task | Target / observable result | Verification |
|---|---|---|
| F13-01-A | Inspect actual source, current scope/permissions, compare dependencies; record P06 proof and selected logical design. | Reconciled plan/paths, no future physical contracts. |
| F13-01-B | Independently verify an uploaded PDF against supplied/curated trust pack. Freeze only needed current-slice contracts and add owner guard/command. | Real positive and denial/validation test per technical spec. |
| F13-01-C | Implement transaction/state transitions and relevant integrations; validate fault/retry/revocation behavior without speculative infrastructure. | Core DB offline with supplied bytes/root still verify; tamper/malformed/unsigned differ; unknown root/CRL stale report nontrusted/unknown; no uploaded real file retained unexpectedly. Fresh status + no TSA shows VALID_AT_CHECK_TIME and explicit historical UNKNOWN; expired receipt or naked result ID denied. |
| F13-01-D | Wire only applicable approved UI/real API or worker boundary; demonstrate expected state/errors and update docs from actual code. | AC-F13-01-01; actual integration and browser/technical evidence, no mock completion. |

## Giao diện

<!-- BEGIN SCREEN CONTEXT -->
| Màn hình | Route | Operation thuộc vùng | Thiết kế |
| --- | --- | --- | --- |
| [Screen S27 · Independent verify input](../../screens/S27_independent-verify-input/spec.md) | /verify | Chưa mở | NOT_DESIGNED |
| [Screen S28 · Verification report](../../screens/S28_verification-report/spec.md) | /verify/:verificationId | Chưa mở | NOT_DESIGNED |
<!-- END SCREEN CONTEXT -->

## Ca kiểm thử

### Kiểm thử theo quyết định · NOT_RUN

TC-F13-01-02 → AC-F13-01-01 · fixture tổng hợp. Ngắt Core và network, đưa hai tệp unsigned và malformed vào verifier. Kiểm hai reason khác nhau, không truy vấn kho hay giữ bản tải lên.

### Activation fixture · NOT_RUN

TC-F13-01-01 → AC-F13-01-01 · P06 · SEC-07/09/14. With application DB and signing access disabled, verify a synthetic multi-sign PDF and the supplied trust pack. Separately try unsigned, malformed, changed bytes and unknown root. Report integrity, revision, trust, revocation and time independently per signature. Unavailable status or time evidence stays unknown. Never fetch embedded network locations or derive trust from a claimed envelope ID.
