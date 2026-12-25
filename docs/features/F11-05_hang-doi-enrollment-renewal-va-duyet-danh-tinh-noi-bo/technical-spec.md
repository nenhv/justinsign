# F11-05 — Hàng đợi enrollment/renewal và duyệt danh tính nội bộ

<!-- BEGIN FEATURE CONTEXT -->
Rank 68 · M11 PKI & Key Management · P1 · Slice S09 · [LOGICAL](../../system/implementation-status.md#design-readiness)

- Phụ thuộc F11-01, F11-02, F11-03, F14-01, F18-01 · [gate](../../system/vertical-slices.md) P09 · [support](../../system/dependency-graph.md) —
- [BR](../../system/business-rules.md) BR-11, BR-22, BR-27, BR-40, BR-41 · [Security](../../system/security-invariants.md) SEC-01, SEC-02, SEC-05, SEC-06, SEC-10, SEC-14, SEC-15 · [quyền](../../system/permissions.md) · [WF-04](../../flows/WF-04_sinh-khoa-cap-cert-m11.md), [WF-18](../../flows/WF-18_thu-hoi-cert-m11-m13.md)
- [Mô hình logic](../../system/domain-model.md#logical-erd) · BE dự kiến apps/api/src/modules/certificate/, Specialized trust/local-analysis boundary: exact existing or proposed path resolved at activation. Chưa mở DDL, HTTP mới hoặc code cho toàn feature.
<!-- END FEATURE CONTEXT -->

## Quyết định nghiệp vụ

- Chủ thể và quyền: Applicant chỉ xem yêu cầu của mình. Operator tách biệt có MFA mới xem hàng đợi đúng quyền.
- Lệnh và dữ liệu: M11 · reviewEnrollment(request, revision, decision) → quyết định có lý do, tham chiếu lần cấp.
- Chuyển trạng thái: Quyết định đúng revision mới cho phép F11-02 xử lý. Renewal giữ liên kết cert trước.
- Từ chối: Không xử lý trùng hai quyết định, không tự duyệt hoặc bỏ qua thu hồi đang chờ.
- Cần chốt: Điều kiện yêu cầu xét lại identity khi renewal.

## Kịch bản nghiệp vụ

- Phase: P1 UI nâng từ P0 controlled fixture/operator, không thay điều kiện identity. Actor: applicant account, distinct PKI_OPERATOR.
- Main: request/track enrollment và renewal; operator review synthetic fixture/evidence tối thiểu, duplicate subject detection, approve/reject reason; chỉ then key/cert issue theo F11-02; notify result; alt operator supervised manual flow; exc incomplete data, self approval, conflicting identity, revoked status.
- Perm/security: separated officer from signer/sender, fresh MFA, minimal synthetic data, no government ID ingestion in demo. Renewal new cert/key version as required, preserve old evidence.
- Dependencies: F11-01, F11-02, F11-03, F14-01, F18-01. Screen: S26, S34, S44. Workflow: WF-04, WF-18.


- Source: DS-AUTH, DS-E (identity/admin controls alignment, not equivalent legal assurance).

## Stable acceptance criteria
| AC ID | Kết quả cần quan sát | Phạm vi |
|---|---|---|
| AC-F11-05-01 | applicant cannot self-approve; rejected not issue; revoke queued/issued key prevents new signing; renewal preserves historical certificate linkage. | P1 proposed |

## Backend logical implementation (activation-gated)

**P1, activation-gated; NOT_RUN.** Reuse F11-01 independent review and F11-02/03 issuance/lifecycle. S05 requires actual minimum review capability before any cert issuance (not full P1 queue); do not block F11-01 on entire F11-05 and do not mark this feature done from seeded fixtures.

- **Commands/queries:** applicant submits or reads own enrollment/renewal request under live verified account; input authoritative synthetic fixture identity reference, correction reason or current cert reference for renewal. Normalize fixture identifiers to canonical namespace, require disclosure/assurance acknowledgement, enforce one active pending request per relevant subject/purpose, immutable reviewed attributes and explicit new revision for changed request. Applicant cannot choose cert subject/SPKI or review outcome. Operator queue/detail filters assigned, eligible requests before totals/pagination; separate active PKI_OPERATOR, not applicant or unrelated workspace admin. Return minimum status, assurance label and safe reason (no raw PII or secret references).
- **Decision:** PENDING → APPROVED or REJECTED under owner transaction: lock review/subject, enforce same request revision, current operator assignment/eligibility, no self-approval, fresh MFA proof bound to exact request+decision, check canonical fixture identity uniqueness across principals (including concurrent submissions), consume proof and append audit outcome atomically. Missing/incomplete review remains pending or rejected with safe reason. Terminal request immutable, resubmission uses new request revision; stale/duplicate decision conflicts, not silently reapproval. Approval permits later F11-02 issuance only; no cert/key/private operation within review, no direct sign grant. Renewal repeats required policy checks and references predecessor cert; never overwrite/deactivate history incorrectly. Role/account disable or enrollment revoke after approval must stop affected issuance at its live gate; revoked cert/key never used for new signing. A revoked predecessor does not itself authorize or prevent a separately approved replacement/renewal under F11-02/03 policy. Notification outbox carries safe result metadata only.
- **Minimum data:** reuse enrollment/review request + operator assignment + fixture binding + immutable decision/audit and existing cert lifecycle lineage. Queue is a query, not a separate queue table/broker. No real government identity, biometrics, ID storage, or legal KYC equivalence; S05 proof and actual consent/role design required.
- **AC-F11-05-01 synthetic proof:** valid reviewed enrollment → exactly one approved review with audit and eligible issuance; own/same applicant review, reassigned operator, stale revision, duplicate fixture bound to another principal and parallel approve/deny must not succeed twice; rejected request never triggers issuance; revoked queued/issued state produces no new signature; renewal references old immutable cert evidence. Inject audit failure and ensure decision/proof rollback. Test owner/PG/API and real PKI gate; no browser default.

## Giao diện

<!-- BEGIN SCREEN CONTEXT -->
| Màn hình | Route | Operation thuộc vùng | Thiết kế |
| --- | --- | --- | --- |
| [Screen S26 · Chứng thư/khóa cá nhân](../../screens/S26_chung-thu-khoa-ca-nhan/spec.md) | /account/certificates | Chưa mở | NOT_DESIGNED |
| [Screen S34 · System health & policy](../../screens/S34_system-health-policy/spec.md) | /admin/ops | Chưa mở | NOT_DESIGNED |
| [Screen S44 · Retention, trust & workspace policy](../../screens/S44_retention-trust-workspace-policy/spec.md) | /w/:workspaceId/settings/policies | Chưa mở | NOT_DESIGNED |
<!-- END SCREEN CONTEXT -->

## Ca kiểm thử

### Kiểm thử theo quyết định · NOT_RUN

TC-F11-05-01 → AC-F11-05-01 · fixture tổng hợp. Hai operator mở cùng request rồi một người reject trước. Thử approve trên bản cũ, kiểm không tạo attempt cấp và lý do reject được giữ.
