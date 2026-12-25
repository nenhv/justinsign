# F09-07 — Nhóm người ký (any-one-of group)

<!-- BEGIN FEATURE CONTEXT -->
Rank 97 · M09 Signing Workflow · P2 · Slice S09 · [LOGICAL](../../system/implementation-status.md#design-readiness)

- Phụ thuộc F03-05, F06-02, F09-01, F10-01, F11-02, F12-03, F14-01 · [gate](../../system/vertical-slices.md) P09 · [support](../../system/dependency-graph.md) —
- [BR](../../system/business-rules.md) BR-08, BR-13, BR-15, BR-31, BR-34 · [Security](../../system/security-invariants.md) SEC-02, SEC-04, SEC-05, SEC-08, SEC-10, SEC-11 · [quyền](../../system/permissions.md) · [WF-33](../../flows/WF-33_advanced-route.md)
- [Mô hình logic](../../system/domain-model.md#logical-erd) · BE dự kiến apps/api/src/modules/signing/workflow/. Chưa mở DDL, HTTP mới hoặc code cho toàn feature.
<!-- END FEATURE CONTEXT -->

## Quyết định nghiệp vụ

- Chủ thể và quyền: Thành viên thuộc pool pinned và còn quyền mới được nhận slot, từng người dùng cert riêng.
- Lệnh và dữ liệu: M09 · claimSlot(groupVersion, slot, actor) → lease có fence.
- Chuyển trạng thái: CAS slot tự do, commit thành công đóng slot và quyền còn lại. Hết TTL chỉ giải phóng sau đối soát job.
- Từ chối: Mất membership, fence cũ hoặc job UNKNOWN chặn tiếp quản.
- Cần chốt: Thời hạn lease và cơ chế xử lý claim treo.

## Kịch bản nghiệp vụ

- Phase: P2. Actor: ORG_ADMIN define scoped group, SENDER assigns group slot, eligible group member claims.
- Main: group members allowlisted/versioned at send, invite eligible pool or inbox; claimant atomically reserves slot TTL, confirm account+identity cert+review, sign under own key/name; completed slot release/close peers; alt owner reassign or release pending claim after safe expiry; exc race, removed membership/expired claim/invalid certificate, in-flight commit.
- Perm/security: group claim grants narrow doc visibility, no shared credential or generic group key, revoke membership immediately, actual signer evidence, no multiple successful signers for one slot.
- Dependencies: F03-05, F06-02, F09-01, F10-01, F11-02, F12-03, F14-01. Screen: S43, S16, S19, S23. Workflow: WF-33.


- Source: DS-GROUPS.

## Stable acceptance criteria
| AC ID | Kết quả cần quan sát | Phạm vi |
|---|---|---|
| AC-F09-07-01 | simultaneous claim A and B only one lease wins; signer cert identifies actual A, others cannot use old link after completion; claim expires only after reconcile no in-flight signature. | P2 proposed |

## Backend logical implementation (activation-gated)

- **Lệnh:** ORG_ADMIN defines scoped group and sender selects versioned eligible members for assignment slot, freeze candidate list at SEND while checking live current membership each access. Eligible account claims READY slot via atomic CAS with short TTL/fence, grants exact assignment/item; other group users not entitled to private slot values. Sign claimant uses own approved identity/key/cert and fresh F10-03 intent.
- **Durable/guard:** group definition reuses F03-05 if applicable plus slot claimant/fence state; no shared key/account. On commit mark one slot completed and revoke peer grants/invites; release only after expiry and reconcile prior in-flight/UNKNOWN (never just timeout), revoke current membership denies next action, reassign through F09-08 when appropriate. Whole group claim serialized with sign revision.
- **Test / AC-F09-07-01:** A/B simultaneous claim one wins; actual signer A cert and audit; B old grant denied after A commit; expired in-flight claim cannot be reassigned until settled; removed group membership denies. [Vendor signing groups](https://developers.docusign.com/docs/esign-rest-api/reference/signinggroups/signinggroups/).

## Giao diện

<!-- BEGIN SCREEN CONTEXT -->
| Màn hình | Route | Operation thuộc vùng | Thiết kế |
| --- | --- | --- | --- |
| [Screen S43 · Advanced routing](../../screens/S43_advanced-routing/spec.md) | /w/:workspaceId/envelopes/:envelopeId/routing | Chưa mở | NOT_DESIGNED |
| [Screen S16 · Draft step recipients](../../screens/S16_draft-step-recipients/spec.md) | /w/:workspaceId/envelopes/:envelopeId/edit/recipients | Chưa mở | NOT_DESIGNED |
| [Screen S19 · Envelope detail](../../screens/S19_envelope-detail/spec.md) | /w/:workspaceId/envelopes/:envelopeId | Chưa mở | NOT_DESIGNED |
| [Screen S23 · Signing/approval portal](../../screens/S23_signing-approval-portal/spec.md) | /sign/:assignmentId/review | Chưa mở | NOT_DESIGNED |
<!-- END SCREEN CONTEXT -->

## Ca kiểm thử

### Kiểm thử theo quyết định · NOT_RUN

TC-F09-07-01 → AC-F09-07-01 · fixture tổng hợp. A và B claim song song. Đo một lease thắng trong DB. Cho lease hết hạn với job UNKNOWN, thử lại và xác nhận không cấp quyền thứ hai.
