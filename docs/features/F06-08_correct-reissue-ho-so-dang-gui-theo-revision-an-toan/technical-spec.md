# F06-08 — Correct/reissue hồ sơ đang gửi theo revision an toàn

<!-- BEGIN FEATURE CONTEXT -->
Rank 89 · M06 Envelope Management · P2 · Slice S09 · [LOGICAL](../../system/implementation-status.md#design-readiness)

- Phụ thuộc F06-04, F06-05, F09-03, F12-01, F12-03, F14-01 · [gate](../../system/vertical-slices.md) P09 · [support](../../system/dependency-graph.md) —
- [BR](../../system/business-rules.md) BR-06, BR-07, BR-29, BR-30, BR-32 · [Security](../../system/security-invariants.md) SEC-02, SEC-04, SEC-08, SEC-10, SEC-11 · [quyền](../../system/permissions.md) · [WF-32](../../flows/WF-32_correct-reissue-reassign.md)
- [Mô hình logic](../../system/domain-model.md#logical-erd) · BE dự kiến apps/api/src/modules/envelope/. Chưa mở DDL, HTTP mới hoặc code cho toàn feature.
<!-- END FEATURE CONTEXT -->

## Quyết định nghiệp vụ

- Chủ thể và quyền: Sender hoặc delegate có envelope.correct, xác nhận diff và MFA. Lease cộng tác F06-10 là mở rộng sau, chưa là điều kiện cho command gốc.
- Lệnh và dữ liệu: M06 · `correctOrReissue` nhận snapshot, revision và diff. Trả successor riêng hoặc envelope mới có liên kết.
- Chuyển trạng thái: Chặn action mới, xử lý job M12 đang chạy. Chưa ký thì CAS successor và vô hiệu link, consent và grant cũ. Đã ký thì giữ lịch sử, reissue yêu cầu review và ký lại.
- Từ chối: Job UNKNOWN chặn công bố correction. Không chuyển chữ ký của phiên bản trước sang bytes đã sửa.
- Cần chốt: Điều kiện dừng và hòa giải job khi có yêu cầu correction.

## Kịch bản nghiệp vụ

- Phase: P2. Actor SENDER/authorized delegate (F03-06). Main: bắt edit lease và pause các action mới; preview correction recipient/routing/doc/field/metadata; **không sửa frozen snapshot tại chỗ**. Nếu chưa có signature commit: tạo snapshot successor revision, invalidate intent/link/preview, có xác nhận người gửi và participant phải review lại; preserve original audit. Nếu đã có chữ ký: không sửa bytes/role của người đã ký; void phần chưa hoàn tất hoặc reissue envelope mới liên kết old/new, yêu cầu consent/sign lại văn bản thay đổi. Alt resend invitation cùng snapshot (F18-02), sửa display metadata bằng audit event nếu không tác động intent. Exc commit in-flight/lease stale/stale revision → block, reconcile trước.
- Perm/security: envelope.correct scoped + MFA/confirmation, version/token invalidation, no retroactive changes; ký/modify race serialized, rollback không hồi sinh token cũ.
- Dependencies: F06-04, F06-05, F09-03, F12-01, F12-03, F14-01. Screen: S39, S19, S18. Workflow: WF-32.


- Source: DS-E (correct documents), DS-CORRECT, DS-LOCK.

## Stable acceptance criteria
| AC ID | Kết quả cần quan sát | Phạm vi |
|---|---|---|
| AC-F06-08-01 | pending signer sau correction không dùng intent cũ; nếu A đã ký bản 1, bản đó vẫn verify byte-identical và version 2 không có chữ ký A kế thừa; cancel racing signing job không tạo báo complete sai. | P2 proposed |

## Backend logical implementation (activation-gated)

- **Lệnh:** sender/delegate có envelope.correct, current revision + proposed diff + fresh exact confirmation. Pause new actions dưới lock envelope theo thứ tự owner module; F06-10 lease về sau chỉ phối hợp, không thay policy. Resolve ongoing signing jobs/fences: known committed candidate phải reconcile trước quyết định; UNKNOWN chưa settle hoặc lease/revision stale thì conflict.
- **Unsigned path:** chỉ khi chưa có signature commit sau recheck, chuẩn bị immutable successor snapshot riêng, validate ACL/item/recipient/fields như send. Atomic CAS head, revoke old invitations/assignment grants/previews/consent/unused auth, supersede old routing, tạo eligibility/intents mới, audit original + successor; old bytes/evidence giữ nguyên, không hồi sinh token sau rollback hay retry.
- **Signed path:** nếu bất kỳ chữ ký đã commit, không patch snapshot/bytes/history; hủy phần chưa hoàn tất theo F09-03 nếu eligible hoặc reissue envelope mới liên kết predecessor, review + consent + signature mới, không inherit signer bytes/reference như giao dịch mới. Không tự cancel completed. Delivery retry cùng snapshot và phi-content metadata độc lập.
- **Test / AC-F06-08-01:** pending A old intent fails successor; concurrent sign/correct chỉ một legitimate winner; uncertain call blocks correction; old signed A verifies byte-identical, successor không có inherited A signature; retry same revision không sinh bản trùng. [WF-32](../../flows/WF-32_correct-reissue-reassign.md).

## Giao diện

<!-- BEGIN SCREEN CONTEXT -->
| Màn hình | Route | Operation thuộc vùng | Thiết kế |
| --- | --- | --- | --- |
| [Screen S39 · Correct](../../screens/S39_correct/spec.md) | /w/:workspaceId/envelopes/:envelopeId/correct | Chưa mở | NOT_DESIGNED |
| [Screen S19 · Envelope detail](../../screens/S19_envelope-detail/spec.md) | /w/:workspaceId/envelopes/:envelopeId | Chưa mở | NOT_DESIGNED |
| [Screen S18 · Review & send](../../screens/S18_review-send/spec.md) | /w/:workspaceId/envelopes/:envelopeId/review | Chưa mở | NOT_DESIGNED |
<!-- END SCREEN CONTEXT -->

## Ca kiểm thử

### Kiểm chứng theo tình huống

TC-F06-08-01 → AC-F06-08-01 · NOT_RUN. A vừa ký v1, B chưa ký. Thay nội dung bằng reissue và thử dùng link B cũ trên bản mới. Đối chiếu PDF v1 còn nguyên digest, bản mới chưa có chữ ký A và link cũ không cấp quyền.
