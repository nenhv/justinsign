# F06-10 — Khóa chỉnh sửa và kiểm soát cộng tác

<!-- BEGIN FEATURE CONTEXT -->
Rank 90 · M06 Envelope Management · P2 · Slice S09 · [LOGICAL](../../system/implementation-status.md#design-readiness)

- Phụ thuộc F06-01, F06-04, F06-08, F07-04, F14-01 · [gate](../../system/vertical-slices.md) P09 · [support](../../system/dependency-graph.md) —
- [BR](../../system/business-rules.md) BR-06, BR-07, BR-29, BR-30, BR-32 · [Security](../../system/security-invariants.md) SEC-02, SEC-04, SEC-08, SEC-10, SEC-11 · [quyền](../../system/permissions.md) · [WF-07](../../flows/WF-07_recipient-field-m06-m07.md), [WF-32](../../flows/WF-32_correct-reissue-reassign.md)
- [Mô hình logic](../../system/domain-model.md#logical-erd) · BE dự kiến apps/api/src/modules/envelope/. Chưa mở DDL, HTTP mới hoặc code cho toàn feature.
<!-- END FEATURE CONTEXT -->

## Quyết định nghiệp vụ

- Chủ thể và quyền: Người chỉnh sửa có env.edit hiện hành. Lease chỉ điều phối, không tự trao quyền.
- Lệnh và dữ liệu: M06 · `acquireEditLease` nhận nháp và revision, trả hạn cùng proof gắn actor và session.
- Chuyển trạng thái: Acquire → heartbeat → release hoặc hết hạn. Save luôn kiểm đồng thời revision, quyền, trạng thái và fence lease còn hiệu lực.
- Từ chối: Heartbeat hoặc release của phiên cũ không thể kéo dài hoặc gỡ khóa đã thay chủ. Không ghi sau SEND.
- Cần chốt: Thời hạn lease và khoảng heartbeat theo thời gian server.

## Kịch bản nghiệp vụ

- Phase: P2. Actor: owner SENDER/delegate có env.edit. Main: acquire short-lived edit lease/expected revision, heartbeat, save CAS, release; lock UI read-only cho người khác; alt optimistic single-editor draft F07-04; exc lease expiry/stale, client crash, signing underway.
- Perm/security: lease token bounded tenant/user/object và không là authorization; check ACL từng write, không chặn signing vì lock UI một cách vô hạn; service state quyết định eligibility, no arbitrary force edit after freeze.
- Dependencies: F06-01, F06-04, F07-04, F06-08, F14-01. Screen: S15, S17, S19, S39. Workflow: WF-07, WF-32.


- Source: DS-LOCK.

## Stable acceptance criteria
| AC ID | Kết quả cần quan sát | Phạm vi |
|---|---|---|
| AC-F06-10-01 | 2 tab cạnh tranh, CAS chỉ 1 save, tab kia reload; expiry release an toàn không dùng stale token; send/correct/sign preconditions vẫn server enforced. | P2 proposed |

## Backend logical implementation (activation-gated)

- **Lệnh:** optional short lease acquire/heartbeat/release cho draft editor or correction owner authorized; if no conflicting live lease and expected draft revision correct then grant lease bound workspace+object+actor+session, opaque proof/fence; expiry dùng fresh DB time. UI read-only hint derives from lease nhưng mỗi save vẫn kiểm ACL/state and CAS.
- **Durable/guard:** chỉ thêm edit-lease logical state khi P2 concurrent editing thật có nhu cầu; không distributed locking server. Atomic compare active lease+fence+revision, lease replacement/timeout stale old heartbeat/save/release deny; release không rollback committed edits. SEND/correct/sign theo canonical state locks, không block indefinitely vì lease UI; correction freeze F06-08 mới có quyền pause issue, reconcile in-flight.
- **Test / AC-F06-10-01:** A/B competing tabs only one edit lease; expiry via fresh DB time allows replacement, old token cannot mutate; simultaneous CAS only one save; removed membership/terminal/send blocks despite lease; worker/sign state not altered by UI lock. [Vendor concept: locking](https://developers.docusign.com/docs/esign-rest-api/reference/templates/templatelocks).

## Giao diện

<!-- BEGIN SCREEN CONTEXT -->
| Màn hình | Route | Operation thuộc vùng | Thiết kế |
| --- | --- | --- | --- |
| [Screen S15 · New/draft step Files](../../screens/S15_new-draft-step-files/spec.md) | /w/:workspaceId/envelopes/:envelopeId/edit/files | Chưa mở | NOT_DESIGNED |
| [Screen S17 · Field editor](../../screens/S17_field-editor/spec.md) | /w/:workspaceId/envelopes/:envelopeId/edit/fields | Chưa mở | NOT_DESIGNED |
| [Screen S19 · Envelope detail](../../screens/S19_envelope-detail/spec.md) | /w/:workspaceId/envelopes/:envelopeId | Chưa mở | NOT_DESIGNED |
| [Screen S39 · Correct](../../screens/S39_correct/spec.md) | /w/:workspaceId/envelopes/:envelopeId/correct | Chưa mở | NOT_DESIGNED |
<!-- END SCREEN CONTEXT -->

## Ca kiểm thử

### Kiểm chứng theo tình huống

TC-F06-10-01 → AC-F06-10-01 · NOT_RUN. Hai tab cùng revision. Để lease A hết hạn rồi cho B lấy lease mới. Gửi release và save trễ từ A. Kiểm DB vẫn giữ fence B và chỉ B lưu được một revision.
