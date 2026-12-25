# F11-04 — Trust anchors và public metadata

<!-- BEGIN FEATURE CONTEXT -->
Rank 28 · M11 PKI & Key Management · P0 · Slice S05 · [DETAILED](../../system/implementation-status.md#design-readiness)

- Phụ thuộc F11-02, F11-03 · [gate](../../system/vertical-slices.md) P05 · [support](../../system/dependency-graph.md) certificate_eligibility
- [BR](../../system/business-rules.md) BR-16, BR-22, BR-27, BR11-04 · [Security](../../system/security-invariants.md) SEC-01, SEC-02, SEC-05, SEC-06, SEC-10, SEC-14, SEC-15 · [quyền](../../system/permissions.md) · [WF-04](../../flows/WF-04_sinh-khoa-cap-cert-m11.md), [WF-17](../../flows/WF-17_xac-minh-pdf-m13.md)
- [Mô hình logic](../../system/domain-model.md#logical-erd) · BE dự kiến apps/api/src/modules/certificate/trust-anchors/, Specialized trust/local-analysis boundary: exact existing or proposed path resolved at activation. Chưa mở DDL, HTTP mới hoặc code cho toàn feature.
<!-- END FEATURE CONTEXT -->

## Quyết định nghiệp vụ

- Chủ thể và quyền: Chỉ principal có trust.manage sau phê duyệt được đổi pack. Người xác minh lấy dữ liệu công khai.
- Lệnh và dữ liệu: M11 · publishTrustPack(version, chain, crl, policy) → bộ trust có fingerprint và thời điểm.
- Chuyển trạng thái: Xác thực CRL và chuỗi, CAS phiên bản hiện tại kèm audit, lưu bản trước. Phân phối pin root qua kênh độc lập.
- Từ chối: Không tự tin root từ PDF. Tài liệu status thiếu hoặc cũ không chứng minh trạng thái hiện hành.
- Cần chốt: Kênh phân phối fingerprint ban đầu và cách đổi pin.

## Kịch bản nghiệp vụ

**Phạm vi** · P0 trust pack public root fingerprint+chain+status info via independent channel; trust admin UI P1.

M11. Value: verifier không cần tin app DB. Actor PKI_OPERATOR/SYSTEM_ADMIN, VERIFIER; pre issuer chain approved. Main: publish CA chain/fingerprint, trust policy version, revocation source; approve and audit changes; preserve archived metadata, export public cert. Alt verifier own trust store. Exception unknown anchor/no CRL => indeterminate not green. Post public trust pack only. Rules BR11-04/13-01. Perm trust.manage riêng và trust.read public. Security pin trusted root qua kênh tin cậy, no auto-trust embedded. Dep F11-02/03. F13-01 sử dụng trust pack sau khi publish. Screen Trust center, Admin.

## Stable acceptance criteria
| AC ID | Kết quả cần quan sát | Phạm vi |
|---|---|---|
| AC-F11-04-01 | verifier nhập public root và xem fingerprint; non-admin không thay anchors; root không thuộc trust store không trusted. | P0 slice; phase expanded AC review |

## Logical implementation context

### Intent and acceptance linkage
- Capability: Publish/version curated CA trust pack and public certificate/status metadata.

### Decision logic and guard
Separate trust-management authorization and approved trust root; public read contains no private key or internal identity detail beyond approved public cert data. Embedded PDF root does not become trusted automatically.

### Request, state and data flow
1. Resolve actor, authoritative resource version/state, permission and scope from server; validate inputs and relevant current policy (not UI authority).
2. Publish fingerprint/version, chain and verified issuer status material; archive prior versions for independent verifier; update only audited approved changes. CRL freshness/signature verified; unknown or stale not silently green.
3. Verifier imports/selects trusted root deliberately, shows trust basis/fingerprint and internal-CA limits. Independent verifier can use supplied pack without Core DB.
4. Failure path must not publish a transition or expose forbidden resource facts; show bounded safe result. Evaluate stale inputs explicitly. Verify exact state/effect inside relevant owner boundary.

### Failure/edge verification and user story
Verify against correct vs unknown root; unauthorized trust update fails; signed CRL stale/absent yields explicit unknown; exported pack contains no private key or credential.


## Slice S05 activation and implementation sequence (proposed, NOT_RUN)
**Gate:** P05; **AC:** AC-F11-04-01. No implementation until prerequisite minimum capabilities and mandatory PoC evidence.

| Task | Target / observable result | Verification |
|---|---|---|
| F11-04-A | Inspect actual source, current scope/permissions, compare dependencies; record P05 proof and selected logical design. | Reconciled plan/paths, no future physical contracts. |
| F11-04-B | Publish/version curated CA trust pack and public certificate/status metadata. Freeze only needed current-slice contracts and add owner guard/command. | Real positive and denial/validation test per technical spec. |
| F11-04-C | Implement transaction/state transitions and relevant integrations; validate fault/retry/revocation behavior without speculative infrastructure. | Verify against correct vs unknown root; unauthorized trust update fails; signed CRL stale/absent yields explicit unknown; exported pack contains no private key or credential. |
| F11-04-D | Wire only applicable approved UI/real API or worker boundary; demonstrate expected state/errors and update docs from actual code. | AC-F11-04-01; actual integration and browser/technical evidence, no mock completion. |

## Giao diện

<!-- BEGIN SCREEN CONTEXT -->
| Màn hình | Route | Operation thuộc vùng | Thiết kế |
| --- | --- | --- | --- |
| [Screen S26 · Chứng thư/khóa cá nhân](../../screens/S26_chung-thu-khoa-ca-nhan/spec.md) | /account/certificates | Chưa mở | NOT_DESIGNED |
| [Screen S28 · Verification report](../../screens/S28_verification-report/spec.md) | /verify/:verificationId | Chưa mở | NOT_DESIGNED |
| [Screen S34 · System health & policy](../../screens/S34_system-health-policy/spec.md) | /admin/ops | Chưa mở | NOT_DESIGNED |
<!-- END SCREEN CONTEXT -->

## Ca kiểm thử

### Kiểm thử theo quyết định · NOT_RUN

TC-F11-04-01 → AC-F11-04-01 · fixture tổng hợp. Thay root trong pack bằng root của fixture khác. Kiểm verifier từ chối tin khi pin không khớp, thử publish bằng user thường và kiểm version không đổi.
