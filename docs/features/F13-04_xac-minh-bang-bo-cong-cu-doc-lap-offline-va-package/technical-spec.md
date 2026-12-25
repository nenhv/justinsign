# F13-04 — Xác minh bằng bộ công cụ độc lập/offline và package

<!-- BEGIN FEATURE CONTEXT -->
Rank 70 · M13 Document Verification · P1 · Slice S09 · [LOGICAL](../../system/implementation-status.md#design-readiness)

- Phụ thuộc F11-04, F13-01, F13-02, F13-03, F14-02 · [gate](../../system/vertical-slices.md) P09 · [support](../../system/dependency-graph.md) —
- [BR](../../system/business-rules.md) BR-16, BR-22, BR-27, BR-40 · [Security](../../system/security-invariants.md) SEC-03, SEC-07, SEC-09, SEC-10, SEC-14 · [quyền](../../system/permissions.md) · [WF-17](../../flows/WF-17_xac-minh-pdf-m13.md)
- [Mô hình logic](../../system/domain-model.md#logical-erd) · BE dự kiến apps/api/src/modules/verification/, Specialized trust/local-analysis boundary: exact existing or proposed path resolved at activation. Chưa mở DDL, HTTP mới hoặc code cho toàn feature.
<!-- END FEATURE CONTEXT -->

## Quyết định nghiệp vụ

- Chủ thể và quyền: Người kiểm tra offline tự chọn PDF và root tin cậy độc lập.
- Lệnh và dữ liệu: M13 · verifyOffline(file, pinnedPack, manifest?) → report từng revision và kết quả so khớp gói.
- Chuyển trạng thái: Đọc local, kiểm integrity rồi status theo thời điểm. Manifest chưa xác thực chỉ cung cấp thông tin bổ sung.
- Từ chối: Pack thiếu hoặc cũ không tự kết luận tin cậy, không gọi app để tra cứu.
- Cần chốt: Định dạng gói offline và cách báo lỗi qua CLI.

## Kịch bản nghiệp vụ

- Phase: P1 testable offline CLI/utility, not a deployment feature of Docusign. Actor: verifier/GUEST with local file and trusted trust pack.
- Main: supply PDF + explicit trust configuration, parse each signature/revision, compare manifest hashes if package available, report individual integrity/trust/time/revocation (unknown where stale/missing); alt web verifier F13-01; exc unsigned/corrupt/unknown root/mismatched manifest.
- Perm/security: no private key/session/business DB dependency, no search internal metadata by PDF hash, do not blindly trust chain bundled from unknown source; offline revocation cannot claim freshness.
- Dependencies: F13-01, F13-02, F13-03, F11-04, F14-02. Screen: S27, S28 (download/use guidance; offline execution no screen), WF-17.


- Source: D01 TrustSign differentiator; DS-E (tamper detection) and DS-DOCGET (export).

## Stable acceptance criteria
| AC ID | Kết quả cần quan sát | Phạm vi |
|---|---|---|
| AC-F13-04-01 | stop business DB/app, verifier still checks cryptographic integrity using saved bytes and independently selected trust pack; modified PDF fails integrity; unknown or absent evidence explicitly unknown. | P1 proposed |

## Backend logical implementation (activation-gated)

**P1; activation-gated; NOT_RUN.** TrustSign differentiator; no DocuSign offline product-parity claim. Reuse verifier parser/trust policy logic or independently validated companion command; do not create a second set of trust rules.

- **Command:** local operator supplies bounded PDF bytes plus explicitly selected/pinned trust pack/policy and optional evidence manifest/ZIP. No network, session, Core business DB/storage, private key or internal hash lookup. Treat archive PDF, certificates and manifests as untrusted: cap file/count/decompressed bytes, forbid symlink/path traversal/absolute paths/duplicate normalized entries, reject malformed, encrypted or unsupported input safely; compare manifest digest only to exact local bytes. Explicitly select independently retained root/anchor and status pack; bundled issuer cert chain aids path building but is not trusted merely because packaged. No embedded URL fetch or external callback.
- **Flow:** enumerate signature revisions and exact ByteRange/CMS verification under selected policy; validate certificate chain/status evidence and freshness, separate cryptographic validity, trust, status and time observations. Establish check-time with available policy; offline stale/missing CRL or unknown historical status yields UNKNOWN/INDETERMINATE for required axis, not current green. Validate independently anchored manifest only when trusted reference/seal supplied; otherwise label package consistency comparison informational, untrusted origin. Return stable per-signature and overall report including hash, trust/policy reference, checkedAt and explicit non-legal/demo caveat. Optional report export per F13-03; local CLI doesn't require backend route, and UX guidance not a fake API.
- **Minimum data/state:** stateless local computation with PDF + trust/status/public policy + optional manifest. No DB table, new key, cloud upload, durable file retention by default. Do not modify input file; errors and nonzero command exit distinguish malformed/unsupported/invalid/unknown without falsely asserting legal status.
- **AC-F13-04-01 PoC:** stop Core/DB and block networking; real known signed synthetic PDF verifies mathematical integrity under selected pinned trust pack; modify signed byte yields invalid; unsigned and malformed separate; wrong root/missing/stale CRL or missing independent manifest anchor explicitly unknown/inconclusive; reject malicious archive path/zip bomb and no DNS/network calls even with embedded links. Confirm actual independent tool/interoperability, no mock-PASS.

## Giao diện

<!-- BEGIN SCREEN CONTEXT -->
| Màn hình | Route | Operation thuộc vùng | Thiết kế |
| --- | --- | --- | --- |
| [Screen S27 · Independent verify input](../../screens/S27_independent-verify-input/spec.md) | /verify | Chưa mở | NOT_DESIGNED |
| [Screen S28 · Verification report](../../screens/S28_verification-report/spec.md) | /verify/:verificationId | Chưa mở | NOT_DESIGNED |
<!-- END SCREEN CONTEXT -->

## Ca kiểm thử

### Kiểm thử theo quyết định · NOT_RUN

TC-F13-04-01 → AC-F13-04-01 · fixture tổng hợp. Tắt app và DB, kiểm file với manifest bị đổi. Đối chiếu báo cáo đọc offline, trục manifest báo mismatch độc lập với crypto, không gọi network.
