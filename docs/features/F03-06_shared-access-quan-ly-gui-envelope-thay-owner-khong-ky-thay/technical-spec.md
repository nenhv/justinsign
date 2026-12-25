# F03-06 — Shared access quản lý/gửi envelope thay owner (không ký thay)

<!-- BEGIN FEATURE CONTEXT -->
Rank 86 · M03 Organization & Workspace · P2 · Slice S09 · [LOGICAL](../../system/implementation-status.md#design-readiness)

- Phụ thuộc F03-04, F06-01, F06-04, F09-03, F14-01 · [gate](../../system/vertical-slices.md) P09 · [support](../../system/dependency-graph.md) —
- [BR](../../system/business-rules.md) BR-03, BR-04, BR-34, BR-38 · [Security](../../system/security-invariants.md) SEC-01, SEC-02, SEC-10, SEC-15 · [quyền](../../system/permissions.md) · [WF-34](../../flows/WF-34_manage-delegate-permission.md), [WF-07](../../flows/WF-07_recipient-field-m06-m07.md)
- [Mô hình logic](../../system/domain-model.md#logical-erd) · BE dự kiến apps/api/src/modules/workspace/. Chưa mở DDL, HTTP mới hoặc code cho toàn feature.
<!-- END FEATURE CONTEXT -->

## Quyết định nghiệp vụ

- Chủ thể và quyền: Người giao và người được giao còn quyền trên envelope thuộc đúng phạm vi.
- Lệnh và dữ liệu: M03 · grantDelegation(actionSet, resources, expiry) trả Delegation. M06 kiểm lại hai identity tại send.
- Chuyển trạng thái: Grant chỉ là tập con quyền hiện tại, revoke chặn lần gọi sau. Audit ghi actor và represented owner.
- Từ chối: Không chuyển quyền ký, truy cập key hay hồ sơ ngoài phạm vi kể cả khi sender có quyền.
- Cần chốt: Chốt trần quyền theo từng action và TTL.

## Kịch bản nghiệp vụ

- Phase: P2. Actor: owner SENDER, delegate MEMBER được cấp, ORG_ADMIN theo chính sách.
- Main: owner cấp grant draft/send/manage/organize theo resource/TTL; delegate nhìn danh sách đúng scope, soạn/gửi/void nếu được quyền; audit cả actual actor + owner represented. Alt revoke, expire; exception grant vượt owner/recipients' rights.
- Perm/security: envelope.delegate.manage, explicit grant; không có quyền signer, không truyền passkey/key/cert owner; notify owner khi có thao tác quan trọng.
- Dependencies: F03-04, F06-01, F06-04, F09-03, F14-01. Screen: S37, S14, S19. Workflow: WF-34, WF-07.


- Source: DS-E (shared access), DS-PERM.

## Stable acceptance criteria
| AC ID | Kết quả cần quan sát | Phạm vi |
|---|---|---|
| AC-F03-06-01 | delegate được send envelope A nhưng không sign A thay owner; revoke khóa access ngay; policy không cho quản B; timeline ghi hai identity. | P2 proposed |

ROADMAP / S09 (workspace expansion; không phải S02 hiện tại). Physical schema, exact API, tasks not frozen. Read requirements, [system domain model](../../system/domain-model.md), [vertical slice plan](../../system/vertical-slices.md). Design only when selected using the [active feature template](../../system/engineering.md) and [current delivery roadmap](../../development-roadmap.md); previous D03/D04 guesses archived in baseline ZIP, not implementation requirements.

## Backend logical implementation (activation-gated)

1. **Issue/read shared access.** Owner or explicitly authorized management actor uses live same-workspace membership, resource-scoped grant, finite verb set (manage/edit/send) and bounded start/end window; create only subset of grantor's current rights. Grant target active member, scope explicit envelope set or owner-managed scope only if policy activated. No recipient signing privilege, credential/key, cert or generic impersonation.
2. **Delegate action.** Resolve both actual actor and represented owner before querying/list or command; recheck actor/owner membership, delegation expiry/revoke, effective scope and original resource state. Delegate invokes canonical envelope owner commands for editing, sending, reminders/void only as entitled; old PDF/snapshot/recipient assignment constraints preserved. Commit business effect and audit actual actor plus represented owner in same transaction. Owner alert through existing typed event/intent if required. No mail-on-behalf arbitrary address.
3. **Revoke.** Update live grant revision under scope lock, cancel unclaimed unauthorized draft operations or let canonical fenced owner re-evaluation deny; never reverse committed send/evidence. Expiry checked at every read/action; no cron required for security. Reuse scoped grant mechanism; no separate delegate envelope copy. Wrong resource/tenant returns safe denial; unavailable owner does not auto-transfer rights.
4. **AC-F03-06-01 fixture (NOT_RUN).** Delegate sends A with explicit send right; edit-only grant cannot send; cannot sign/void outside grant or manage B. Expiry/revoke blocks subsequent action including resend, audit has dual identity and committed prior signed digest intact.
Product refs: [Manage shared access](https://support.docusign.com/s/document-item?_LANG=enus&bundleId=pik1583277475390&language=en_US&rsc_301=&topicId=imk1656607611659.html), [send on behalf](https://support.docusign.com/s/document-item?_LANG=esxm&bundleId=oeq1643226594604&language=en_US&topicId=ssu1663269526570.html).

## Giao diện

<!-- BEGIN SCREEN CONTEXT -->
| Màn hình | Route | Operation thuộc vùng | Thiết kế |
| --- | --- | --- | --- |
| [Screen S37 · Workspace policies & delegation](../../screens/S37_workspace-policies-delegation/spec.md) | /w/:workspaceId/settings/access | Chưa mở | NOT_DESIGNED |
| [Screen S14 · Envelope list](../../screens/S14_envelope-list/spec.md) | /w/:workspaceId/envelopes | Chưa mở | NOT_DESIGNED |
| [Screen S19 · Envelope detail](../../screens/S19_envelope-detail/spec.md) | /w/:workspaceId/envelopes/:envelopeId | Chưa mở | NOT_DESIGNED |
<!-- END SCREEN CONTEXT -->

## Ca kiểm thử

### Kiểm chứng với dữ liệu giả lập · NOT_RUN

- TC-F03-06-01 → AC-F03-06-01. Cấp send A rồi thử send B và ký thay A. Kiểm API deny, không có job ký hoặc intent B. Revoke rồi send A cũng bị chặn.
