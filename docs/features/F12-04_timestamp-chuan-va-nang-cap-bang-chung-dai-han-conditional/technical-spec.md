# F12-04 — Timestamp chuẩn và nâng cấp bằng chứng dài hạn (conditional)

<!-- BEGIN FEATURE CONTEXT -->
Rank 101 · M12 Digital Signature · P2 · Slice S09 · [LOGICAL](../../system/implementation-status.md#design-readiness)

- Phụ thuộc F11-04, F12-02, F12-03, F13-02, F14-02 · [gate](../../system/vertical-slices.md) P09 · [support](../../system/dependency-graph.md) —
- [BR](../../system/business-rules.md) BR-10, BR-12, BR-13, BR-14, BR-29 · [Security](../../system/security-invariants.md) SEC-02, SEC-04, SEC-05, SEC-06, SEC-07, SEC-08, SEC-09, SEC-10, SEC-14 · [quyền](../../system/permissions.md) · [WF-16](../../flows/WF-16_hoan-tat-envelope-m09-m12-m14-m18.md), [WF-17](../../flows/WF-17_xac-minh-pdf-m13.md)
- [Mô hình logic](../../system/domain-model.md#logical-erd) · BE dự kiến apps/api/src/modules/signing/, Specialized trust/local-analysis boundary: exact existing or proposed path resolved at activation. Chưa mở DDL, HTTP mới hoặc code cho toàn feature.
<!-- END FEATURE CONTEXT -->

## Quyết định nghiệp vụ

- Chủ thể và quyền: Worker có policy timestamp rõ ràng, operator quản lý trust, P0 không yêu cầu TSA.
- Lệnh và dữ liệu: M12 · validateTimestamp(imprint, nonce, token, trustPack) → bằng chứng thời gian hoặc lý do thiếu.
- Chuyển trạng thái: Chỉ nâng profile trên candidate riêng khi xác minh đủ liên kết và mọi chữ ký trước còn hợp lệ.
- Từ chối: Sai nonce, chain hoặc imprint không đủ trusted time. Nếu policy bắt buộc thì chặn, không gán giờ server thay thế.
- Cần chốt: Profile thử nghiệm P2 và điều kiện duyệt nhà cung cấp P3.

## Kịch bản nghiệp vụ

- Phase: P2 research PoC public-format RFC3161/B-T/B-LT candidates; real TSA provider P3 conditional; không claim PAdES LT/LTA cho P0.
- Actor: system signature worker authorized, PKI_OPERATOR trust policy. Main: after signing candidate correct policy, request TSA over relevant digest, validate token/nonce/chain/time, preserve issuer status evidence if tested; append acceptable revision only per verified profile; alt P0 B-B and timestamp-provenance=server, explicit degraded/no trusted timestamp; exc invalid/unavailable TSA, stale evidence → fail if mandatory policy, otherwise report not added accurately.
- Perm/security: provider gets digest only not contract bytes, no key closure breach, independent validation; never mint trusted time from local clock. No automatic long-term validity claim.
- Dependencies: F11-04, F12-02, F12-03, F13-02, F14-02. Screen: S29, S28, S34. Workflow: WF-16, WF-17.


- Source: DS-E (standards-based signature/trusted time category), ETSI/RFC3161 validation design in D02; DocuSign documented server clock is not evidence of RFC3161 support for every product type.

## Stable acceptance criteria
| AC ID | Kết quả cần quan sát | Phạm vi |
|---|---|---|
| AC-F12-04-01 | synthetic correct token links right digest; wrong imprint/chain/nonce rejected; offline verifier distinguishes no trusted time from TSA verified; adding artifacts cannot invalidate earlier signatures. | P2 proposed |

## Backend logical implementation (activation-gated)

**P2 research; real TSA P3 conditional; NOT_RUN.** [Signing/time policy](../../system/pki-and-signing.md) and RFC 3161 validation govern. P0 B-B and current verification are not retroactively B-T/LT/LTA or historical trusted-time evidence.

- **Command:** authorized signing/evidence worker accepts exact committed PDF/revision/manifest reference or eligible prepared signature candidate and approved timestamp policy version, not arbitrary user bytes/digest. Resolve actual CMS signature value or exact document-timestamp ByteRange per selected profile; compute message imprint from the standards-defined bytes (not arbitrary file hash). Use explicit hash algorithm allowlist, fresh nonce, pinned/authorized TSA policy and bounded cert/status evidence. TSA receives imprint only; no PDF/key/PII. Reserve a unique subject+digest+profile request/fence, close transaction before remote call; record status without secrets.
- **Validate response:** ensure response status success, token CMS signature/path, TSA timestamping EKU and authorized policy, exact hash algorithm/message imprint/nonce, credible genTime and independently validated chain/status per evidence-time policy. Check timestamp authority separately from document signer. Server time, /M and package creation time never substitutes. If missing, wrong/stale/untrusted/unsupported result, fail mandatory policy or label optional timestamp unavailable; never upgrade profile or silently continue one required by authorization.
- **Publish:** persist immutable verified token/public validation evidence; build staged incremental revision only according to chosen profile (do not rewrite prior PDF bytes or signed ByteRange); independent validator confirms old signatures, permitted changed objects/new timestamp and exact expected digest before CAS on current head/fence/policy and audit. Signed manifest/receipt for original artifact stays immutable; new verified revision linked separately. Revalidate retained validation material before claiming profile; no indefinite validity/LTA claim without separate renewal/proof. Unknown provider result quarantined/reconcile by exact nonce+attempt, no blind retry; stale late result cannot replace newer head. Do not apply a second signer signature or change business consent.
- **Minimum data:** existing revision/candidate/job/fence + timestamp token and status evidence artifact with policy/context, no standalone generalized TSA service/table or trusted-time column until selected profile actually needs it.
- **AC-F12-04-01 proof:** valid synthetic token binds exact digest, independently verified; wrong imprint/nonce/hash/EKU/issuer, stale status, late response or concurrent head change do not upgrade; earlier PDF prefix and every prior signature stay intact, tamper rejects. Offline verifier reports absent/unknown vs validated trusted time separately, mandatory policy fails closed. Actual profile and approved tool/provider PoC required before claiming standards compatibility.

## Giao diện

<!-- BEGIN SCREEN CONTEXT -->
| Màn hình | Route | Operation thuộc vùng | Thiết kế |
| --- | --- | --- | --- |
| [Screen S29 · Evidence & audit](../../screens/S29_evidence-audit/spec.md) | /w/:workspaceId/envelopes/:envelopeId/evidence | Chưa mở | NOT_DESIGNED |
| [Screen S28 · Verification report](../../screens/S28_verification-report/spec.md) | /verify/:verificationId | Chưa mở | NOT_DESIGNED |
| [Screen S34 · System health & policy](../../screens/S34_system-health-policy/spec.md) | /admin/ops | Chưa mở | NOT_DESIGNED |
<!-- END SCREEN CONTEXT -->

## Ca kiểm thử

### Kiểm thử theo quyết định · NOT_RUN

TC-F12-04-01 → AC-F12-04-01 · fixture tổng hợp. Đổi imprint trong fixture. Chạy verifier offline, kiểm trục thời gian không TRUSTED, hash revision gốc không thay đổi.
