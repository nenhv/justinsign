# F11-01 — Identity enrollment nội bộ

<!-- BEGIN FEATURE CONTEXT -->
Rank 25 · M11 PKI & Key Management · P0 · Slice S05 · [DETAILED](../../system/implementation-status.md#design-readiness)

- Phụ thuộc F01-02, F10-01 · [gate](../../system/vertical-slices.md) P05 · [support](../../system/dependency-graph.md) —
- [BR](../../system/business-rules.md) BR-01, BR-11, BR-41, BR11-01 · [Security](../../system/security-invariants.md) SEC-01, SEC-02, SEC-05, SEC-06, SEC-10, SEC-14, SEC-15 · [quyền](../../system/permissions.md) · [WF-04](../../flows/WF-04_sinh-khoa-cap-cert-m11.md), [WF-12](../../flows/WF-12_nguoi-nhan-ben-ngoai-m10-m11.md)
- [Mô hình logic](../../system/domain-model.md#logical-erd) · BE dự kiến apps/api/src/modules/certificate/enrollment/, Specialized trust/local-analysis boundary: exact existing or proposed path resolved at activation. Chưa mở DDL, HTTP mới hoặc code cho toàn feature.
<!-- END FEATURE CONTEXT -->

## Quyết định nghiệp vụ

- Chủ thể và quyền: Applicant đã verified xin xét danh tính cá nhân. PKI_OPERATOR độc lập dùng quyền review và proof đúng mục đích.
- Lệnh và dữ liệu: M11 · decideIdentity(request, fixtureId, version, decision) → IdentityReview và mức assurance demo.
- Chuyển trạng thái: Khóa fixture và request, chỉ cho một account được duyệt trên cùng fixture. Từ PENDING ghi APPROVED hoặc REJECTED cùng M14, chưa sinh khóa.
- Từ chối: Không tự duyệt, không lấy membership hay OTP làm identity.
- Cần chốt: Danh sách fixture và quy trình đối soát xung đột khi đăng ký lại.

## Kịch bản nghiệp vụ

**Phạm vi** · Separate PKI_OPERATOR manual synthetic identity fixture review; no self approve/actual CCCD/eKYC claim; enrollment independent of email verification.

M11. Value: gắn identity nội bộ với signer. Actor MEMBER/RECIPIENT, delegated PKI_OPERATOR; pre email verified. Main: nộp thuộc tính tối thiểu, disclosure; operator approve/reject theo quy trình demo và assurance label. Alt: sửa yêu cầu; external onboard scoped; dùng enrollment còn hợp lệ. Exception thiếu approval/conflicting identity => pending/reject. Post APPROVED/REJECTED/PENDING, evidence, chưa key. Rules BR11-01. Perm identity.request/review riêng. Security minimize PII, no legal KYC claim, owner không self-approved. Dep F01-02 và luồng external F10-01. Không yêu cầu membership để xét identity account-global. Screen Identity verification, Certificate admin.

## Stable acceptance criteria
| AC ID | Kết quả cần quan sát | Phạm vi |
|---|---|---|
| AC-F11-01-01 | OTP không auto approve; rejected không phát cert; operator/time/reason audit. | P0 slice; phase expanded AC review |

## Logical implementation context

### Intent and acceptance linkage
- Capability: Submit internal enrollment and review approved identity fixture.

### Decision logic and guard
Verified account alone is insufficient; applicant supplies minimum approved synthetic identity fixture; separate authorized PKI operator reviews and cannot self-approve. Strict scope and exact target/purpose-bound proof for protected decisions; no legal KYC claim.

### Request, state and data flow
1. Resolve actor, authoritative resource version/state, permission and scope from server; validate inputs and relevant current policy (not UI authority).
2. Persist pending request and immutable review facts/assurance label; accept or reject under current state lock, audit decision. Approval does not issue certificate or generate key by itself. S05 includes minimal actual review decision and audit capability, not a seeded always-approved workflow; P05 must demonstrate denial of self-approval. Preserve prior decisions for re-enrollment.
3. Applicant sees pending/approved/rejected, S05 minimal operator review UI/command for the exact pending fixture, scoped to independent reviewer; no full P1 F11-05 queue/renewal/admin dashboard required; do not expose identity records to sender or unrelated admin.
4. Failure path must not publish a transition or expose forbidden resource facts; show bounded safe result. Evaluate stale inputs explicitly. Verify exact state/effect inside relevant owner boundary.

### Failure/edge verification and user story
Email verification does not automatically approve; operator self-review and cross-account denied; rejection blocks issuance; approved fixture shows actor/time/assurance evidence.


## Slice S05 activation and implementation sequence (proposed, NOT_RUN)
**Gate:** P05; **AC:** AC-F11-01-01. No implementation until prerequisite minimum capabilities and mandatory PoC evidence.

| Task | Target / observable result | Verification |
|---|---|---|
| F11-01-A | Inspect actual source, current scope/permissions, compare dependencies; record P05 proof and selected logical design. | Reconciled plan/paths, no future physical contracts. |
| F11-01-B | Submit internal enrollment and review approved identity fixture. Freeze only needed current-slice contracts and add owner guard/command. | Real positive and denial/validation test per technical spec. |
| F11-01-C | Implement transaction/state transitions and relevant integrations; validate fault/retry/revocation behavior without speculative infrastructure. | Email verification does not automatically approve; operator self-review and cross-account denied; rejection blocks issuance; approved fixture shows actor/time/assurance evidence. |
| F11-01-D | Wire only applicable approved UI/real API or worker boundary; demonstrate expected state/errors and update docs from actual code. | AC-F11-01-01; actual integration and browser/technical evidence, no mock completion. |

## Giao diện

<!-- BEGIN SCREEN CONTEXT -->
| Màn hình | Route | Operation thuộc vùng | Thiết kế |
| --- | --- | --- | --- |
| [Screen S22 · Invitation/access gate](../../screens/S22_invitation-access-gate/spec.md) | /sign/invite | Chưa mở | NOT_DESIGNED |
| [Screen S26 · Chứng thư/khóa cá nhân](../../screens/S26_chung-thu-khoa-ca-nhan/spec.md) | /account/certificates | Chưa mở | NOT_DESIGNED |
<!-- END SCREEN CONTEXT -->

## Ca kiểm thử

### Kiểm thử theo quyết định · NOT_RUN

TC-F11-01-01 → AC-F11-01-01 · fixture tổng hợp. Hai tài khoản cùng fixture chờ xét. Duyệt song song rồi kiểm DB tối đa một APPROVED và provider chưa nhận lệnh tạo khóa.
