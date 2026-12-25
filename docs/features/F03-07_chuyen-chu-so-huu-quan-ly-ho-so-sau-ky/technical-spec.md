# F03-07 — Chuyển chủ sở hữu/quản lý hồ sơ sau ký

<!-- BEGIN FEATURE CONTEXT -->
Rank 87 · M03 Organization & Workspace · P2 · Slice S09 · [LOGICAL](../../system/implementation-status.md#design-readiness)

- Phụ thuộc F03-04, F05-05, F09-04, F14-01, F14-02 · [gate](../../system/vertical-slices.md) P09 · [support](../../system/dependency-graph.md) —
- [BR](../../system/business-rules.md) BR-03, BR-04, BR-34, BR-38 · [Security](../../system/security-invariants.md) SEC-01, SEC-02, SEC-10, SEC-15 · [quyền](../../system/permissions.md) · [WF-34](../../flows/WF-34_manage-delegate-permission.md), [WF-35](../../flows/WF-35_report-export-archive-retention.md)
- [Mô hình logic](../../system/domain-model.md#logical-erd) · BE dự kiến apps/api/src/modules/workspace/. Chưa mở DDL, HTTP mới hoặc code cho toàn feature.
<!-- END FEATURE CONTEXT -->

## Quyết định nghiệp vụ

- Chủ thể và quyền: Người có quyền chuyển custody, người nhận ACTIVE cùng tenant. Kiểm retention hold và MFA.
- Lệnh và dữ liệu: M03 · confirmTransfer(resource, target, revision) phối hợp owner M17 và ACL. Tách custodian khỏi signer.
- Chuyển trạng thái: Xác nhận preview còn hiện hành, đổi custody và grant trong cùng commit, giữ digest và chứng cứ.
- Từ chối: Target mất membership hay trạng thái hồ sơ thay đổi thì rollback, không chuyển liên tenant.
- Cần chốt: Chốt chính sách giữ quyền cũ và xử lý legal hold.

## Kịch bản nghiệp vụ

- Phase: P2. Actor: owner có grant transfer, ORG_ADMIN được policy; người nhận mới là member đủ điều kiện.
- Main: đề nghị chuyển custody/ownership metadata và ACL sau hoàn thành, preview access cũ/mới, confirm, apply atomic, log; alt giữ đồng quản lý read riêng; exc target ngoài tenant, retention hold, in-flight conversion.
- Perm/security: document.custody.transfer + MFA, giữ owner_at_sign/recipient evidence lịch sử. Không sửa bytes signed, cert, time; không quảng cáo eOriginal negotiable instrument.
- Dependencies: F03-04, F05-05, F09-04, F14-01, F14-02. Screen: S37, S12, S19. Workflow: WF-34, WF-35.


- Source: DS-E (custody management).

## Stable acceptance criteria
| AC ID | Kết quả cần quan sát | Phạm vi |
|---|---|---|
| AC-F03-07-01 | sau chuyển người cũ mất access nếu grant bị thu hồi; final hash và verification không đổi; thao tác ngoài tenant bị chặn. | P2 proposed |

ROADMAP / S09 (workspace expansion; không phải S02 hiện tại). Physical schema, exact API, tasks not frozen. Read requirements, [system domain model](../../system/domain-model.md), [vertical slice plan](../../system/vertical-slices.md). Design only when selected using the [active feature template](../../system/engineering.md) and [current delivery roadmap](../../development-roadmap.md); previous D03/D04 guesses archived in baseline ZIP, not implementation requirements.

## Backend logical implementation (activation-gated)

1. **Preview transfer.** Authenticated current custody owner/explicit org transfer manager requests identified completed document/envelope and existing active same-tenant target membership. Verify completed status, retention/hold and no conflicting correction/transition; show mutable custody and access consequences only, never overwrite original sender/signer identity.
2. **Confirm.** Fresh MFA exact purpose+resource+target+current revision; canonical owner locks resource/workspace and rechecks both actor and target membership. Compare preview/revision; change custody pointer and explicit old/new ACL as one transaction, increment authoritative revision, append audit with previous/new custodian and policy. No signed bytes, archived signature facts, timestamps, cert or frozen sender/recipient snapshot edited. Old owner retains only independently valid access. Concurrent revoke/transfer, cross-tenant target or hold fails atomically.
3. **Data/edge.** Reuse current custody field/ACL owner and audit; transfer receipt linked to existing resource rather than duplicate document/ownership history table. Keep ownership transfer of workspace itself under separately approved recovery/transfer policy (not enabled here). Deny in-flight or stale transfer, no auto-transfer if worker or user exits.
4. **AC-F03-07-01 fixture (NOT_RUN).** Completed A changes custodian to B; independently verify same signed hash and historical author, old ACL revoked; another-tenant target denied, legal hold or stale preview no partial transfer.
Product reference (post-completion reassignment): [DocuSign detailed features](https://www.docusign.com/products/electronic-signature/features).

## Giao diện

<!-- BEGIN SCREEN CONTEXT -->
| Màn hình | Route | Operation thuộc vùng | Thiết kế |
| --- | --- | --- | --- |
| [Screen S37 · Workspace policies & delegation](../../screens/S37_workspace-policies-delegation/spec.md) | /w/:workspaceId/settings/access | Chưa mở | NOT_DESIGNED |
| [Screen S12 · Chi tiết Document](../../screens/S12_chi-tiet-document/spec.md) | /w/:workspaceId/documents/:documentId | Chưa mở | NOT_DESIGNED |
| [Screen S19 · Envelope detail](../../screens/S19_envelope-detail/spec.md) | /w/:workspaceId/envelopes/:envelopeId | Chưa mở | NOT_DESIGNED |
<!-- END SCREEN CONTEXT -->

## Ca kiểm thử

### Kiểm chứng với dữ liệu giả lập · NOT_RUN

- TC-F03-07-01 → AC-F03-07-01. Thu hồi membership đích sau preview. Kiểm giao dịch không đổi custodian hay ACL, chạy verify digest trước và sau giống nhau.
