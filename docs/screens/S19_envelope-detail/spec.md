# S19 — Envelope detail

> D05: UI pattern retained; only active S01 operation IDs in current OpenAPI are contract candidates. Future regions/endpoints are roadmap illustrations, not frozen implementation.

**Status:** D04 PROPOSED, NOT_RENDERED, not READY_FOR_IMPLEMENTATION. **Route:** /w/:workspaceId/envelopes/:envelopeId. Frontend only, not API route.

**Actor:** Sender / authorized collaborator / auditor scoped

**Purpose:** Theo dõi đúng tiến độ từng người và từng item; hành động quản lý hợp lệ.

**Phase:** - P0
- P1
- P2
- P3

**Related features:** [F03-06](../../features/F03-06_shared-access-quan-ly-gui-envelope-thay-owner-khong-ky-thay/technical-spec.md), [F03-07](../../features/F03-07_chuyen-chu-so-huu-quan-ly-ho-so-sau-ky/technical-spec.md), [F06-05](../../features/F06-05_danh-sach-va-chi-tiet-envelope/technical-spec.md), [F06-06](../../features/F06-06_bulk-send-va-quan-ly-batch/technical-spec.md), [F06-07](../../features/F06-07_metadata-nghiep-vu-cau-hinh-tren-envelope/technical-spec.md), [F06-08](../../features/F06-08_correct-reissue-ho-so-dang-gui-theo-revision-an-toan/technical-spec.md), [F06-10](../../features/F06-10_khoa-chinh-sua-va-kiem-soat-cong-tac/technical-spec.md), [F09-01](../../features/F09-01_dieu-phoi-thu-tu-va-song-song/technical-spec.md), [F09-02](../../features/F09-02_phe-duyet-hoac-tu-choi/technical-spec.md), [F09-03](../../features/F09-03_huy-het-han-yeu-cau/technical-spec.md), [F09-04](../../features/F09-04_hoan-thanh-va-phan-phoi/technical-spec.md), [F09-05](../../features/F09-05_vai-tro-recipient-mo-rong-cc-can-xem-dien-dieu-phoi/technical-spec.md), [F09-06](../../features/F09-06_dieu-kien-lich-gui-delay-va-pause-resume-buoc/technical-spec.md), [F09-07](../../features/F09-07_nhom-nguoi-ky-any-one-of-group/technical-spec.md), [F09-08](../../features/F09-08_doi-nguoi-chiu-trach-nhiem-delegated-signer-co-bang-chung/technical-spec.md), [F10-04](../../features/F10-04_ket-qua-va-tai-ban-cuoi/technical-spec.md), [F10-06](../../features/F10-06_trao-doi-comment-tren-ho-so-ky/technical-spec.md), [F12-02](../../features/F12-02_tao-cms-pades-multi-sign-incremental/technical-spec.md), [F12-03](../../features/F12-03_verify-output-commit-va-retry-an-toan/technical-spec.md), [F14-01](../../features/F14-01_audit-trail-nghiep-vu-va-an-toan/technical-spec.md), [F14-04](../../features/F14-04_goi-tai-ho-so-ky-chung-tu-va-du-lieu-form-theo-lo/technical-spec.md), [F18-01](../../features/F18-01_email-su-kien-ky-hoan-tat/technical-spec.md), [F18-02](../../features/F18-02_nhac-ky-va-canh-bao-het-han/technical-spec.md), [F18-04](../../features/F18-04_theo-doi-delivery-bounce-va-xu-ly-gui-lai-an-toan/technical-spec.md), [F18-05](../../features/F18-05_delivery-nhieu-kenh-sms-whatsapp-va-fallback-email/technical-spec.md)

**Related workflows:** [WF-06](../../flows/WF-06_tao-envelope-nhieu-tai-lieu-m06.md), [WF-07](../../flows/WF-07_recipient-field-m06-m07.md), [WF-08](../../flows/WF-08_phe-duyet-m09-m10.md), [WF-09](../../flows/WF-09_ky-mot-nguoi-m09m12.md), [WF-10](../../flows/WF-10_ky-nhieu-nguoi-tuan-tu-m09m12.md), [WF-11](../../flows/WF-11_ky-song-song-ve-nghiep-vu-m09-m12.md), [WF-13](../../flows/WF-13_tu-choi-ky-m09-m10.md), [WF-14](../../flows/WF-14_huy-yeu-cau-m09.md), [WF-15](../../flows/WF-15_het-han-m09-m18.md), [WF-16](../../flows/WF-16_hoan-tat-envelope-m09-m12-m14-m18.md), [WF-22](../../flows/WF-22_nghia-vu-thoi-han-m15-m17-m18.md), [WF-26](../../flows/WF-26_notification-nhac-m18.md), [WF-28](../../flows/WF-28_dashboard-quyen-truy-cap-va-tim-kiem-m03-m04-m05-m17.md), [WF-31](../../flows/WF-31_batch-send-manage.md), [WF-32](../../flows/WF-32_correct-reissue-reassign.md), [WF-33](../../flows/WF-33_advanced-route.md), [WF-34](../../flows/WF-34_manage-delegate-permission.md), [WF-35](../../flows/WF-35_report-export-archive-retention.md), [WF-36](../../flows/WF-36_external-adapter.md)

## Permissions and access boundary

- {"operation": "getEnvelope", "capability": "envelope.read", "scope": "Active member in workspace + envelope ownership/delegated capability, scope each item/recipient/version; state/revision guard on backend; recipient sessions denied admin endpoints. after SEND resolve current immutable snapshot; display recipient status from canonical workflow projection, not independent source; no private sign job"}
- {"operation": "getEnvelopeRouteProgress", "capability": "envelope.manage or envelope.read", "scope": "Authenticated account with active membership; server derives workspace, confirms envelope ACL and current snapshot, capability and current state; no editable sent snapshot."}
- {"operation": "resendRecipientInvite", "capability": "envelope.manage", "scope": "Authenticated account with active membership; server derives workspace, confirms envelope ACL and current snapshot, capability and current state; no editable sent snapshot. Current live assignment only; normalized intended email immutable; route/expiry and sender rate-limit."}
- {"operation": "cancelRoutingEnvelope", "capability": "envelope.cancel", "scope": "Authenticated account with active membership; server derives workspace, confirms envelope ACL and current snapshot, capability and current state; no editable sent snapshot. Require SENT or IN_PROGRESS, not COMPLETED; fresh step-up if policy."}
- {"operation": "getEnvelopeFinalDistribution", "capability": "envelope.read", "scope": "Authenticated account with active membership; server derives workspace, confirms envelope ACL and current snapshot, capability and current state; no editable sent snapshot. COMPLETED and authorized selected item scope; no final distribution if partial."}
- {"operation": "listEnvelopeAuditEvents", "capability": "audit.read.envelope", "scope": "Active account with workspace membership + access to specific envelope/artifact and capability; infer scope server-side; unauthorized ids indistinguishable from missing. No blanket ORG_ADMIN content access. service filters workspace/resource and redacts private actor data; scope only evidence allowed for this envelope."}
- {"operation": "getEnvelopeEvidence", "capability": "evidence.read", "scope": "Active account with workspace membership + access to specific envelope/artifact and capability; infer scope server-side; unauthorized ids indistinguishable from missing. No blanket ORG_ADMIN content access. per item ACL/entitlement & audit subset; artifactRef opaque, no raw storage key."}
- {"operation": "getEnvelopeNotificationDelivery", "capability": "notification.read", "scope": "Server derives workspace and active membership or explicit resource grant; check current actor capability, resource ACL, expected version/state; deny otherwise. Query only matching envelope event+recipient and view permission."}
- {"operation": "requestRecipientReminder", "capability": "notification.remind", "scope": "Server derives workspace and active membership or explicit resource grant; check current actor capability, resource ACL, expected version/state; deny otherwise. recipient current active route and not complete; cooldown."}
- {"operation": "putEnvelopeReminderPolicy", "capability": "notification.manage", "scope": "Server derives workspace and active membership or explicit resource grant; check current actor capability, resource ACL, expected version/state; deny otherwise. active envelope only, configured timezone/expiry."}
- {"operation": "writeEnvelopeMetadata", "capability": "envelope.metadata.edit", "scope": "Active member in workspace + envelope ownership/delegated capability, scope each item/recipient/version; state/revision guard on backend; recipient sessions denied admin endpoints. published same-tenant schema, expected metadataRevision, validate allowed types/keys; signed intent metadata not editable after send"}
- {"operation": "listSenderThreads", "capability": "envelope.comment.read", "scope": "Authenticated account with active membership; server derives workspace, confirms envelope ACL and current snapshot, capability and current state; no editable sent snapshot. Sender not blanket member access; check thread/item scope and historical revision."}
- {"operation": "createSenderCommentThread", "capability": "envelope.comment.post", "scope": "Authenticated account with active membership; server derives workspace, confirms envelope ACL and current snapshot, capability and current state; no editable sent snapshot. Authorized item/revision and allowed audience assignment only."}
- {"operation": "decideRecipientDelegation", "capability": "envelope.manage", "scope": "Authenticated account with active membership; server derives workspace, confirms envelope ACL and current snapshot, capability and current state; no editable sent snapshot. Opt-in policy, pending request matches current assignment/version, eligible target, fresh bound step-up."}
- {"operation": "pauseEnvelopeRoute", "capability": "envelope.route.manage", "scope": "Authenticated account with active membership; server derives workspace, confirms envelope ACL and current snapshot, capability and current state; no editable sent snapshot. SENT/IN_PROGRESS and authorized policy; block/reconcile active unknown crypto."}
- {"operation": "resumeEnvelopeRoute", "capability": "envelope.route.manage", "scope": "Authenticated account with active membership; server derives workspace, confirms envelope ACL and current snapshot, capability and current state; no editable sent snapshot. Current route pause, no terminal/expiry, resume not before permitted UTC."}
- {"operation": "transferEnvelopeCustody", "capability": "envelope.custody.transfer", "scope": "ACTIVE actor membership for workspaceId or scope-specific valid delegation; recompute effective permission & resource ACL, never trust client tenant; unavailable cross tenant generic NOT_FOUND. envelope completed, actor current owner/grantor, new owner active member same workspace. Fresh step-up exact resource."}
- {"operation": "getEnvelopeBatch", "capability": "batch.read", "scope": "Active member in workspace + envelope ownership/delegated capability, scope each item/recipient/version; state/revision guard on backend; recipient sessions denied admin endpoints. scope batch owner/delegate; no claim child signed from batch FINISHED"}
- {"operation": "getEvidenceExportStatus", "capability": "evidence.export.read", "scope": "Active account with workspace membership + access to specific envelope/artifact and capability; infer scope server-side; unauthorized ids indistinguishable from missing. No blanket ORG_ADMIN content access. exact requester/permission and originating selection renewed ACL; after expiry deny."}

## Layout regions / components

- AppShell Breadcrumb StatusBadge
- Header state/version/time + actions
- Tabs Items Recipients Timeline Evidence
- Recipient route cards and Delivery panel
- Conditional metadata/correction

## ASCII wireframe

```text

[Envelope title] [SENT] [Actions]
[Items] [Recipients] [Timeline] [Evidence]
Alice SIGNER READY  Bob SIGNER WAITING
[Signed items 1/2] [Delivery queued]
[Resend] [Cancel] [Evidence]

```

## Data inventory

- {"field": "envelopeId/title/status/draftRevision/stateVersion/snapshotId/expiresAt/items/recipients/updatedAt", "origin": "getEnvelope"}
- {"field": "envelopeId/snapshotId/state/stateVersion/activeSteps/remainingRequiredActions/completionReady", "origin": "getEnvelopeRouteProgress"}
- {"field": "inviteId/status/expiresAt/deliveryStatus", "origin": "resendRecipientInvite"}
- {"field": "envelopeId/state/stateVersion/retainedSignedArtifacts", "origin": "cancelRoutingEnvelope"}
- {"field": "envelopeId/manifestId/files", "origin": "getEnvelopeFinalDistribution"}
- {"field": "items/nextCursor", "origin": "listEnvelopeAuditEvents"}
- {"field": "manifestId/version/schemaVersion/manifestSha256/completeness/completionStatus/generatedAt/entries", "origin": "getEnvelopeEvidence"}
- {"field": "items/nextCursor", "origin": "getEnvelopeNotificationDelivery"}
- {"field": "intentId/state", "origin": "requestRecipientReminder"}
- {"field": "revision/nextDueAt/state", "origin": "putEnvelopeReminderPolicy"}
- {"field": "envelopeId/metadataRevision/schemaId", "origin": "writeEnvelopeMetadata"}
- {"field": "threads/nextCursor", "origin": "listSenderThreads"}
- {"field": "threadId/commentId/state", "origin": "createSenderCommentThread"}
- {"field": "requestId/status/successorAssignmentId/originalAssignmentId", "origin": "decideRecipientDelegation"}
- {"field": "envelopeId/snapshotId/state/stateVersion/activeSteps/remainingRequiredActions/completionReady", "origin": "pauseEnvelopeRoute"}
- {"field": "envelopeId/snapshotId/state/stateVersion/activeSteps/remainingRequiredActions/completionReady", "origin": "resumeEnvelopeRoute"}
- {"field": "envelopeId/custodyMembershipId/revision/status", "origin": "transferEnvelopeCustody"}
- {"field": "batchId/state/manifestSha256/validCount/invalidCount/createdCount/sentCount/failedCount/unknownCount", "origin": "getEnvelopeBatch"}
- {"field": "exportId/state/packageSha256/expiresAt", "origin": "getEvidenceExportStatus"}

## Browser API mapping — current S01 only
No mounted contract for this roadmap screen. Define minimal API at relevant slice; previous D04 candidates in historical snapshot.

## Interactions

- Load envelope and route independently
- Show waiting vs active vs terminal per assignment, no inferred percent from participant count
- Resend needs current assignment epoch and live permission
- Cancel explicit reason + state revision, refresh on conflict
- View partial retained signed artifacts but not final until ready
- Correction link S39 when permitted
- P1 reminder uses recipient scoped action
- Review evidence S29

## Form validation and state guards

- Expected stateVersion/epoch for mutations
- cancel does not delete signed revisions
- separate route, job, notification and distribution states

## States

- **loading:** Skeleton status+tabs
- **empty:** No authorized events/deliveries yet
- **error:** State changed → refresh; permission loss clear tabs
- **success:** Backend state rendered; final only when available
- **disabled:** Actions blocked on state or ACL, not optimistic
- **conditional:** P2 pause/delegation/custody/batch conditional, P3 delivery adapter status only

## Responsive behavior

Desktop tabs/table; mobile cards sorted route order, overflow actions

## Accessibility

Status text+icon, accessible table headers, confirmation focus, time with timezone

## Security surface

- Sender cannot sign for recipient
-  audit/evidence ACL separately
-  no private field access beyond grant
-  no resend to unrelated email

## Review amendments / unresolved decisions

No screen-specific review override; shared D03 review/gates apply.

## Acceptance criteria (proposed, NOT_RUN)

- UIAC-S19-01: Out-of-turn recipient not falsely READY — NOT_RUN

- UIAC-S19-02:  resend conflict requests refresh — NOT_RUN

- UIAC-S19-03:  cancellation preserves prior signed artifact — NOT_RUN

- UIAC-S19-04:  COMPLETED alone does not imply all download grants — NOT_RUN

## Source basis (static, observation, proposed)

- DOC: D01 product/research-sources.md DM-04 pinned Documenso EnvelopeEditor three-step preview
- DOC: https://www.docusign.com/products/electronic-signature/features static product inventory
- PROPOSED: screens/S19_envelope-detail/spec.md + D03 operation registry, no live test

## OPEN / scope notes

- P0 no advanced batch/custody controls. P2 delegation detail route API read list OPEN if necessary.
- OPEN UI scope/contract: F03-06 — Shared access quản lý/gửi envelope thay owner (không ký thay); backend-only, related screen or later-phase read-only until exact UI contract approved.
- OPEN UI scope/contract: F06-08 — Correct/reissue hồ sơ đang gửi theo revision an toàn; backend-only, related screen or later-phase read-only until exact UI contract approved.
- OPEN UI scope/contract: F06-10 — Khóa chỉnh sửa và kiểm soát cộng tác; backend-only, related screen or later-phase read-only until exact UI contract approved.
- OPEN UI scope/contract: F09-02 — Phê duyệt hoặc từ chối; backend-only, related screen or later-phase read-only until exact UI contract approved.
- OPEN UI scope/contract: F12-02 — Tạo CMS/PAdES, multi-sign incremental; backend-only, related screen or later-phase read-only until exact UI contract approved.
- OPEN UI scope/contract: F12-03 — Verify output, commit và retry an toàn; backend-only, related screen or later-phase read-only until exact UI contract approved.
- OPEN UI scope/contract: F18-05 — Delivery nhiều kênh SMS/WhatsApp và fallback email; backend-only, related screen or later-phase read-only until exact UI contract approved.

No claim actual UI rendered or tested, no Stitch call. D04 design tokens [canonical JSON](../../system/design-tokens.json).

## User-provided AdminView reference (visual only, NOT_EXECUTED)
[Exact TSX source and adaptation map](../S10_to-chuc-thanh-vien/admin-reference.md). Vùng Sending Defaults chỉ tham khảo input/reminder layout khi F18-02 được activate; reminder không tạo signing state, no arbitrary policy overwrite, no demo numeric bounds.
