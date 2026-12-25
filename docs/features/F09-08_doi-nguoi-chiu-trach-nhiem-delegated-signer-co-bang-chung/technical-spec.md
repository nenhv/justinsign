# F09-08 — Đổi người chịu trách nhiệm/delegated signer có bằng chứng

<!-- BEGIN FEATURE CONTEXT -->
Rank 98 · M09 Signing Workflow · P2 · Slice S09 · [LOGICAL](../../system/implementation-status.md#design-readiness)

- Phụ thuộc F06-08, F09-01, F09-03, F10-01, F11-01, F12-01, F14-01, F18-01 · [gate](../../system/vertical-slices.md) P09 · [support](../../system/dependency-graph.md) —
- [BR](../../system/business-rules.md) BR-08, BR-13, BR-15, BR-31, BR-34 · [Security](../../system/security-invariants.md) SEC-02, SEC-04, SEC-05, SEC-08, SEC-10, SEC-11 · [quyền](../../system/permissions.md) · [WF-32](../../flows/WF-32_correct-reissue-reassign.md), [WF-34](../../flows/WF-34_manage-delegate-permission.md)
- [Mô hình logic](../../system/domain-model.md#logical-erd) · BE dự kiến apps/api/src/modules/signing/workflow/. Chưa mở DDL, HTTP mới hoặc code cho toàn feature.
<!-- END FEATURE CONTEXT -->

## Quyết định nghiệp vụ

- Chủ thể và quyền: Recipient đề nghị chuyển slot chưa hoàn thành, sender phê duyệt theo policy với MFA mới.
- Lệnh và dữ liệu: M09 · transferAssignment(slot, targetAccount, reason, epoch) → liên kết cũ và mới.
- Chuyển trạng thái: Khóa slot, tăng epoch, thu quyền cũ rồi phát invite riêng. Delegate tự review và ký bằng danh tính của mình.
- Từ chối: Cấm vòng chuyển, slot đã commit và job chưa đối soát.
- Cần chốt: Số lần và phạm vi chuyển tiếp được phép.

## Kịch bản nghiệp vụ

- Phase: P2 controlled, opt-in sender policy; không tạo ủy quyền pháp lý mặc định.
- Actor: intended recipient, designated delegate, SENDER approve if required. Main: recipient request transfer future pending assignment with reason/target verified account; policy checks scope & document access, sender approves, revoke original unconsumed grants/link, create new assignment lineage, delegate receives invite and explicit disclosure, signs bằng tên/chứng thư/key của delegate. Alt decline, cancel transfer pending. Exc signer đã commit hoặc role not eligible, target same/user conflict, delegation loop, active job pending.
- Perm/security: recipient.reassign request/envelope.manage approve, fresh MFA, no impersonation, no transfer of private key or approval consent, all parties receive audit/notice; signed artifact untouched, delegation legally qualified status not claimed.
- Dependencies: F06-08, F09-01, F09-03, F10-01, F11-01, F12-01, F14-01, F18-01. Screen: S39, S43, S19, S23. Workflow: WF-32, WF-34.


- Source: DS-DELEGATE, DS-DELEGATESIGN.

## Stable acceptance criteria
| AC ID | Kết quả cần quan sát | Phạm vi |
|---|---|---|
| AC-F09-08-01 | delegated signer B cert/name distinct A, event records A→B; A's old invite/intent fails; completed A cannot replace signature, invalid/unauthorized target rejected. | P2 proposed |

## Backend logical implementation (activation-gated)

- **Lệnh:** intended recipient requests future/pending slot delegation under sender opt-in policy, target verified account + reason, fresh MFA, scope; sender explicit approve/deny when required, target receives distinct invite and disclosure. Deny completed signature, same-account/role conflicts, cycles, unauthorized target, or unresolved crypto work. No delegation of key/cert/auth/consent and no legal mandate assumed.
- **Durable/transaction:** proposal/decision lineage with original and new actor, exact slot/digest/revision; approve under envelope/assignment lock and reconcile job fence, retire old unconsumed grants/invite/auth, create successor assignment via correction where review basis changed, preserve original audit and signatures. Target fresh cert/identity/consent, only activate according to correct route turn. Cancel/decline doesn't modify authority; notify affected participants only after commit.
- **Test / AC-F09-08-01:** A→B event, B appears as actual cert subject, A old invite/intent denied, committed A cannot delegate completed action; wrong user/loop/race deny and old signed artifact unchanged. [Vendor recipient management concepts](https://developers.docusign.com/docs/esign-rest-api/esign101/concepts/recipients/).

## Giao diện

<!-- BEGIN SCREEN CONTEXT -->
| Màn hình | Route | Operation thuộc vùng | Thiết kế |
| --- | --- | --- | --- |
| [Screen S39 · Correct](../../screens/S39_correct/spec.md) | /w/:workspaceId/envelopes/:envelopeId/correct | Chưa mở | NOT_DESIGNED |
| [Screen S43 · Advanced routing](../../screens/S43_advanced-routing/spec.md) | /w/:workspaceId/envelopes/:envelopeId/routing | Chưa mở | NOT_DESIGNED |
| [Screen S19 · Envelope detail](../../screens/S19_envelope-detail/spec.md) | /w/:workspaceId/envelopes/:envelopeId | Chưa mở | NOT_DESIGNED |
| [Screen S23 · Signing/approval portal](../../screens/S23_signing-approval-portal/spec.md) | /sign/:assignmentId/review | Chưa mở | NOT_DESIGNED |
<!-- END SCREEN CONTEXT -->

## Ca kiểm thử

### Kiểm thử theo quyết định · NOT_RUN

TC-F09-08-01 → AC-F09-08-01 · fixture tổng hợp. Chuyển A sang B rồi thử grant A. Kiểm API từ chối, audit giữ A → B, fingerprint ký nếu có thuộc B.
