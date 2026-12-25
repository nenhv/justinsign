# F13-03 — Xuất report kiểm tra

<!-- BEGIN FEATURE CONTEXT -->
Rank 69 · M13 Document Verification · P1 · Slice S09 · [LOGICAL](../../system/implementation-status.md#design-readiness)

- Phụ thuộc F13-01 · [gate](../../system/vertical-slices.md) P09 · [support](../../system/dependency-graph.md) —
- [BR](../../system/business-rules.md) BR-16, BR-22, BR13-03 · [Security](../../system/security-invariants.md) SEC-03, SEC-07, SEC-09, SEC-10, SEC-14 · [quyền](../../system/permissions.md) · [WF-17](../../flows/WF-17_xac-minh-pdf-m13.md)
- [Mô hình logic](../../system/domain-model.md#logical-erd) · BE dự kiến apps/api/src/modules/verification/, Specialized trust/local-analysis boundary: exact existing or proposed path resolved at activation. Chưa mở DDL, HTTP mới hoặc code cho toàn feature.
<!-- END FEATURE CONTEXT -->

## Quyết định nghiệp vụ

- Chủ thể và quyền: Người nộp report hoặc member được phép export đúng hồ sơ.
- Lệnh và dữ liệu: M13 · exportVerification(receipt, fileDigest, format) → JSON hoặc PDF giới hạn theo quyền.
- Chuyển trạng thái: Giữ hash, checkedAt và phiên bản policy gốc. Export không chạy lại xác minh ngầm.
- Từ chối: Receipt hết hạn hoặc hash khác không được lấy report bằng ID đoán.
- Cần chốt: Danh sách trường cert cần ẩn cho từng audience.

## Kịch bản nghiệp vụ

M13. Value: report đối soát không lộ hồ sơ. Actor verifier/authorized member; pre report current hash. Main: export JSON/PDF gồm hash/time/per-signature results/policy/trust; share ACL/expiry nếu có. Alt local download. Exception report stale => verify lại; unauthorized query no metadata. Post report tied to hash/time; không pháp lý. Rules BR13-03. Perm verify.export/share scoped. Security no public guessable envelope IDs/hash lookup. Dep F13-01/02. Screen Report export.

## Stable acceptance criteria
| AC ID | Kết quả cần quan sát | Phạm vi |
|---|---|---|
| AC-F13-03-01 | report khớp hash/time, không áp dụng file khác; user không quyền không tải. | P1 proposed |

## Backend logical implementation (activation-gated)

**P1; activation-gated; NOT_RUN.** Export existing independent verification result, not a new signature or generic document export. F13-01/02 report semantics remain authoritative.

- **Command:** guest with bounded live receipt from supplied-file verification or authorized member with exact scoped result requests JSON/PDF report for that result. Resolve server-side receipt/tenant/ownership or explicit scoped grant; never expose report by hash, naked ID or arbitrary internal envelope query. Validate allowed representation, receipt lifetime, report policy/context and digest. Client cannot supply trusted verdict/per-signature data; render from immutable validated result. If the supplied file or expected digest doesn't match, stale receipt, or requested current assessment needs fresh status, require reverify; do not mark ancient snapshot current. An export of a historical observation clearly labels original checkedAt/status-evidence times and date exported; no new current or historical verdict implied.
- **Contents:** exact file SHA256 and length/revision/signature identifiers, integrity/trust/status/time evidence axes and policy/root fingerprint, unsupported/unknown/unsigned reasons, check time and internal CA limitations. Redact private account/recipient/workspace/evidence not in authorized report; no raw uploads, nonce, parser/exceptions or secrets. Generate bounded deterministic JSON and escaped PDF; report export not independently signed unless optional distinct platform seal separately approved. No PDF content mutation. Public verifier cannot assert sender/consent/business completion. Prefer synchronous streaming, no persistent export job for small bounded report; if authorized scoped download capability is activated, enforce expiry/ACL at retrieval and use private artifact only.
- **State/ownership:** verifier owns result/report, Core only enforces scoped account access when applicable; report preparation must not change original verdict or grant access. Recheck report scope before releasing any staged export. If revoked/stale/unsupported or renderer fails, return safe denial/typed retryable failure without partial labeled complete.
- **AC-F13-03-01 proof:** export report matches exact digest, time, each signature and unknown axes; altered/request-substituted result, expired receipt, other account/tenant and naked ID access deny; PDF/JSON show equivalent values and safe rendering of malicious metadata. No side-effect or legal trust claim and no uploaded original retained.

## Giao diện

<!-- BEGIN SCREEN CONTEXT -->
| Màn hình | Route | Operation thuộc vùng | Thiết kế |
| --- | --- | --- | --- |
| [Screen S28 · Verification report](../../screens/S28_verification-report/spec.md) | /verify/:verificationId | Chưa mở | NOT_DESIGNED |
<!-- END SCREEN CONTEXT -->

## Ca kiểm thử

### Kiểm thử theo quyết định · NOT_RUN

TC-F13-03-01 → AC-F13-03-01 · fixture tổng hợp. Đổi hash A sang B khi yêu cầu export. Kiểm HTTP không trả báo cáo và không tạo link dùng lại. Xuất A được phép giữ đúng checkedAt.
