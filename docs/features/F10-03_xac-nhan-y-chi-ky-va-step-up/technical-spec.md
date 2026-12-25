# F10-03 — Xác nhận ý chí ký và step-up

<!-- BEGIN FEATURE CONTEXT -->
Rank 29 · M10 Signing Portal · P0 · Slice S06 · [DETAILED](../../system/implementation-status.md#design-readiness)

- Phụ thuộc F10-02, F11-02, F11-03 · [gate](../../system/vertical-slices.md) P06 · [support](../../system/dependency-graph.md) consent_grant_pair, certificate_eligibility
- [BR](../../system/business-rules.md) BR-02, BR-10, BR-11, BR-28, BR10-03 · [Security](../../system/security-invariants.md) SEC-01, SEC-02, SEC-04, SEC-05, SEC-10, SEC-11, SEC-07, SEC-08 · [quyền](../../system/permissions.md) · [WF-09](../../flows/WF-09_ky-mot-nguoi-m09m12.md), [WF-10](../../flows/WF-10_ky-nhieu-nguoi-tuan-tu-m09m12.md)
- [Mô hình logic](../../system/domain-model.md#logical-erd) · BE dự kiến apps/api/src/modules/signing/portal/. Chưa mở DDL, HTTP mới hoặc code cho toàn feature.
<!-- END FEATURE CONTEXT -->

## Quyết định nghiệp vụ

- Chủ thể và quyền: Signer READY với session, assignment, cert hợp lệ và proof SIGN mới. Không thay consent bằng MFA đăng nhập.
- Lệnh và dữ liệu: M10 · confirmSignReview(reviewId, challenge, affirmative) → consent + SignatureAuthorization ISSUED cho đúng prepared bytes.
- Chuyển trạng thái: Khóa head và binding, kiểm epoch, cert và DER đã chuẩn bị. Consume proof qua M01, ghi consent và gọi owner M12 cấp grant cùng audit trong một transaction.
- Từ chối: Thay field, cert hay revision buộc xem lại. Không cấp grant khi replay, không tự báo SIGNED.
- Cần chốt: TTL tương tác và giới hạn thời gian giữa preview, MFA và claim.

## Kịch bản nghiệp vụ

**Phạm vi** · Explicit consent on exact rendered revision/digest + fresh step-up TOTP, assignment/turn and cert/key version, one-use auth. Not equivalent to login/MFA alone.

M10. Value: bằng chứng hành động chủ động với dữ liệu đã xem. Actor RECIPIENT signer; pre READY, valid fields, active cert. Main: preview exact version/revision/item và cert; explicit consent; step-up fresh challenge gắn interaction; nhận grant một lần rồi F12-01. Alt: cancel hoặc cert renew -> không grant; revision đổi -> xem lại. Exception MFA fail/replay/stale/expired/account disabled => no sign. Post authorization pending hoặc failed, không báo ký thành công. Rules BR10-03/12-01. Perm recipient.sign only. Security no OTP log, CSRF/session binding, AI/sender không gọi thay. Dep M01/F11-02 và phần chuẩn bị của M12. F12-01 tiếp nhận grant về sau. Screen Signature review/MFA.

## Stable acceptance criteria
| AC ID | Kết quả cần quan sát | Phạm vi |
|---|---|---|
| AC-F10-03-01 | đổi một field sau consent -> stale; challenge dùng lại bị chặn; AI/approve không phát grant ký. | P0 slice; phase expanded AC review |

## Logical implementation context

### Intent and acceptance linkage
- Capability: Prepare exact review and explicit signer consent, bound step-up for one-use grant.

### Decision logic and guard
Require eligible signer own account/assignment access grant (not organization membership or an existing signature authorization), live session, active enrolled certificate/key, exact already-prepared immutable bytes+field digest/base revision, current head, expiry. F12-02 prepares without Transit before this step. Separate user affirmative consent from purpose-bound MFA/signature authorization; no caller-supplied key or digest accepted blindly.

### Request, state and data flow
1. Resolve actor, authoritative resource version/state, permission and scope from server; validate inputs and relevant current policy (not UI authority).
2. Bind exact snapshot/item/assignment, signer, key version/cert, prepared PDF digest and cryptographic signing inputs, nonce, session/epoch, fresh challenge, TTL. A change in any reviewed input/stale head revokes grant; consume once downstream F12; explicit cancel no sign.
3. Review displays signer, exact prepared PDF bytes and cert assurance; consent starts unchecked. Explicit consent then purpose-bound fresh MFA challenge; final submission atomically records consent and consumes proof for one-use authorization, progress pending not SIGNED until independent commit. No AI automatic approval; no email OTP identity substitution.
4. Failure path must not publish a transition or expose forbidden resource facts; show bounded safe result. Evaluate stale inputs explicitly. Verify exact state/effect inside relevant owner boundary.

### Failure/edge verification and user story
Change one field/base head/key or session after consent -> reject; wrong/replayed challenge no grant; wrong actor and AI denied; user cancel no crypto dispatch.


## Slice S06 activation and implementation sequence (proposed, NOT_RUN)
**Gate:** P06; **AC:** AC-F10-03-01. No implementation until prerequisite minimum capabilities and mandatory PoC evidence.

| Task | Target / observable result | Verification |
|---|---|---|
| F10-03-A | Inspect actual source, current scope/permissions, compare dependencies; record P06 proof and selected logical design. | Reconciled plan/paths, no future physical contracts. |
| F10-03-B | Prepare exact review and explicit signer consent, bound step-up for one-use grant. Freeze only needed current-slice contracts and add owner guard/command. | Real positive and denial/validation test per technical spec. |
| F10-03-C | Implement transaction/state transitions and relevant integrations; validate fault/retry/revocation behavior without speculative infrastructure. | Change one field/base head/key or session after consent -> reject; wrong/replayed challenge no grant; wrong actor and AI denied; user cancel no crypto dispatch. |
| F10-03-D | Wire only applicable approved UI/real API or worker boundary; demonstrate expected state/errors and update docs from actual code. | AC-F10-03-01; actual integration and browser/technical evidence, no mock completion. |

## Giao diện

<!-- BEGIN SCREEN CONTEXT -->
| Màn hình | Route | Operation thuộc vùng | Thiết kế |
| --- | --- | --- | --- |
| [Screen S24 · Confirm intent & authorization](../../screens/S24_confirm-intent-authorization/spec.md) | /sign/:assignmentId/confirm | Chưa mở | NOT_DESIGNED |
<!-- END SCREEN CONTEXT -->

## Ca kiểm thử

### Kiểm thử theo quyết định · NOT_RUN

TC-F10-03-01 → AC-F10-03-01 · fixture tổng hợp. Sau preview R0 cho A, đổi một giá trị trước confirm. Gửi lại proof. Kiểm không grant ISSUED trên binding cũ, không key call.
