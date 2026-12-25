# S44 — Retention, trust & workspace policy

> D05: UI pattern retained; only active S01 operation IDs in current OpenAPI are contract candidates. Future regions/endpoints are roadmap illustrations, not frozen implementation.

**Status:** D04 PROPOSED, NOT_RENDERED, not READY_FOR_IMPLEMENTATION. **Route:** /w/:workspaceId/settings/policies. Frontend only, not API route.

**Actor:** Workspace policy/retention administrator with delegation; evidence manager; PKI operator only in dedicated gated route

**Purpose:** Administer retention, holds, scoped capability policy, disclosures, authorized evidence operations, and phased connector archive policy without implicit data access.

**Phase:** - P1
- P2
- P3

**Related features:** [F05-08](../../features/F05-08_thung-rac-logic-khoi-phuc-va-chinh-sach-an/technical-spec.md), [F10-10](../../features/F10-10_dieu-khoan-su-dung-ho-so-ky-va-tai-chap-thuan/technical-spec.md), [F11-05](../../features/F11-05_hang-doi-enrollment-renewal-va-duyet-danh-tinh-noi-bo/technical-spec.md), [F11-06](../../features/F11-06_adapter-nha-cung-cap-dinh-danh-chung-thu-ngoai/technical-spec.md), [F14-05](../../features/F14-05_retention-purge-hold-noi-bo-va-export-truoc-xoa/technical-spec.md), [F14-06](../../features/F14-06_authoritative-internal-reference-va-doi-soat-ban-sao/technical-spec.md), [F18-05](../../features/F18-05_delivery-nhieu-kenh-sms-whatsapp-va-fallback-email/technical-spec.md), [F18-06](../../features/F18-06_luu-tru-email-co-kiem-soat/technical-spec.md), [F19-04](../../features/F19-04_phan-cap-quan-tri-va-feature-access-policy/technical-spec.md), [F19-05](../../features/F19-05_quan-ly-nhieu-workspace-account-duoc-uy-quyen-va-thao-tac-quan/technical-spec.md)

**Related workflows:** [WF-04](../../flows/WF-04_sinh-khoa-cap-cert-m11.md), [WF-09](../../flows/WF-09_ky-mot-nguoi-m09m12.md), [WF-12](../../flows/WF-12_nguoi-nhan-ben-ngoai-m10-m11.md), [WF-17](../../flows/WF-17_xac-minh-pdf-m13.md), [WF-18](../../flows/WF-18_thu-hoi-cert-m11-m13.md), [WF-25](../../flows/WF-25_quan-tri-toi-thieu-m19.md), [WF-26](../../flows/WF-26_notification-nhac-m18.md), [WF-34](../../flows/WF-34_manage-delegate-permission.md), [WF-35](../../flows/WF-35_report-export-archive-retention.md), [WF-36](../../flows/WF-36_external-adapter.md)

## Permissions and access boundary

- audit.reconcile | Authorized auditor/custodian
- audit.reconcile.read | Authorized auditor/custodian
- cert.revoke.operator | PKI_OPERATOR
- connector.export | records/export operator
- connector.manage | integration administrator
- connector.read | authorized connector operator
- evidence.copy.compare | Authorized verifier/custodian
- evidence.custody.mark | Records custodian
- evidence.custody.read | Authorized custodian/participant
- evidence.export.batch | Report exporter/custodian
- evidence.export.download | Requester or permitted custodian
- evidence.export.read | Requester or permitted custodian
- identity.review | PKI_OPERATOR
- identity.review.queue | PKI_OPERATOR
- notification.self.read | signed-in account
- notification.self.write | signed-in account
- policy.manage | ORG_ADMIN
- records.archive.manage | records administrator
- retention.hold.place | Records custodian
- retention.hold.release | Authorized records custodian
- retention.policy.draft | Policy administrator
- retention.policy.publish | Records policy approver
- retention.purge.approve | Separate records approver
- retention.purge.preview | Records custodian
- retention.purge.read | Authorized custodian
- workspace.admin.batch.confirm | Delegated admin
- workspace.admin.batch.prepare | Delegated account/workspace admin
- workspace.admin.batch.read | Delegated admin
- workspace.delegation.manage | Owner or policy admin
- workspace.delegation.manage | Owner or scoped policy admin
- workspace.policy.manage | Workspace policy admin
- workspace.policy.read | Workspace policy admin

## Layout regions / components

AppShell > policy tablist with RBAC-gated regions: feature policies, retention, holds/purge, disclosure, evidence, archive; role-bound links to PKI/admin center.

## ASCII wireframe

```text

+ Workspace / Policies
| Features | Retention | Holds | Disclosure | Evidence | Archive |
| Active policy version + version status                         |
| Reason [___________]       Scope + requested transition        |
| Preview impacted records  | Eligible / held / unknown counts   |
| Evidence/approval details | [Request] [Approve if authorized]  |
+ Audit / policy history; roles & access help                    

```

## Data inventory

- {"field/DTO": "policyId, version, featureFlags", "origin": "getWorkspaceFeaturePolicy documented output; query state derived client-side only"}
- {"field/DTO": "policyId, version, status", "origin": "publishWorkspaceFeaturePolicy documented output; query state derived client-side only"}
- {"field/DTO": "policyId, policyNo, state, resourceKind, retentionDays, graceDays, policySha256", "origin": "draftRetentionPolicy documented output; query state derived client-side only"}
- {"field/DTO": "policyId, policyNo, state, resourceKind, retentionDays, graceDays, policySha256", "origin": "publishRetentionPolicy documented output; query state derived client-side only"}
- {"field/DTO": "holdId, state", "origin": "placeRecordHold documented output; query state derived client-side only"}
- {"field/DTO": "holdId, state", "origin": "releaseRecordHold documented output; query state derived client-side only"}
- {"field/DTO": "purgeRequestId, state, selectionSha256, graceUntil", "origin": "previewRetentionPurge documented output; query state derived client-side only"}
- {"field/DTO": "purgeRequestId, state, selectionSha256, graceUntil", "origin": "approveRetentionPurge documented output; query state derived client-side only"}
- {"field/DTO": "purgeRequestId, state, selectionSha256, graceUntil", "origin": "getRetentionPurgeStatus documented output; query state derived client-side only"}
- {"field/DTO": "disclosureVersionId, revisionNo, contentSha256", "origin": "publishDisclosureVersion documented output; query state derived client-side only"}
- {"field/DTO": "items, nextCursor", "origin": "listPKIEnrollmentQueue documented output; query state derived client-side only"}
- {"field/DTO": "enrollmentId, state, assuranceLabel, reviewRevision, createdAt, updatedAt", "origin": "reviewIdentityEnrollment documented output; query state derived client-side only"}
- {"field/DTO": "requestId, state, certificateState", "origin": "reviewCertificateRevocation documented output; query state derived client-side only"}
- {"field/DTO": "exportId, state, packageSha256, expiresAt", "origin": "createBatchEvidenceExport documented output; query state derived client-side only"}
- {"field/DTO": "exportId, state, packageSha256, expiresAt", "origin": "getEvidenceExportStatus documented output; query state derived client-side only"}
- {"field/DTO": "string", "origin": "downloadEvidenceExport documented output; query state derived client-side only"}
- {"field/DTO": "checkId, state, verdict, completedAt", "origin": "requestEvidenceIntegrityCheck documented output; query state derived client-side only"}
- {"field/DTO": "checkId, state, verdict, completedAt", "origin": "getEvidenceIntegrityCheck documented output; query state derived client-side only"}
- {"field/DTO": "referenceId, itemId, revisionId, versionNo, artifactSha256, state", "origin": "createAuthoritativeReference documented output; query state derived client-side only"}
- {"field/DTO": "referenceId, itemId, revisionId, versionNo, artifactSha256, state", "origin": "getAuthoritativeReference documented output; query state derived client-side only"}
- {"field/DTO": "referenceId, verdict, checkedAt", "origin": "compareAuthoritativeCopy documented output; query state derived client-side only"}
- {"field/DTO": "preferences", "origin": "getMyNotificationPreferences documented output; query state derived client-side only"}
- {"field/DTO": "updated", "origin": "putMyNotificationPreferences documented output; query state derived client-side only"}
- {"field/DTO": "id, state, revision", "origin": "upsertArchivePolicy documented output; query state derived client-side only"}
- {"field/DTO": "id, state", "origin": "registerConnectorConfig documented output; query state derived client-side only"}
- {"field/DTO": "runId, state", "origin": "requestConnectorExport documented output; query state derived client-side only"}
- {"field/DTO": "id, state, operationKind, resultSnapshotId, errorCode", "origin": "getConnectorRun documented output; query state derived client-side only"}
- {"field/DTO": "delegationGrantId, expiresAt, status", "origin": "createDelegationGrant documented output; query state derived client-side only"}
- {"field/DTO": "status", "origin": "revokeDelegationGrant documented output; query state derived client-side only"}
- {"field/DTO": "jobId, previewDigest, rows", "origin": "previewAdminBatch documented output; query state derived client-side only"}
- {"field/DTO": "jobId, status", "origin": "confirmAdminBatch documented output; query state derived client-side only"}
- {"field/DTO": "jobId, status, rows", "origin": "getAdminBatch documented output; query state derived client-side only"}

## Browser API mapping — current S01 only
No mounted contract for this roadmap screen. Define minimal API at relevant slice; previous D04 candidates in historical snapshot.

## Interactions

- Fetch feature policy only within delegated workspace; show active immutable version, draft flags and reason; step-up where contract requires.
- Draft and publish retention policy; place/release scoped hold; purge preview binds exact target and is separate from approval, no bypass hold.
- Disclosure publish version, no impersonation of recipient acknowledgment; show read-only summary of published version if available.
- Evidence export/integrity/reference tabs initiate bounded requests and poll safe status, download only after status + authorization; compare reference reports without claim of legal validity.
- PKI reviews only in operator role mode with separate role boundary; notifications own account only; archive connector P3 explicit opt-in; admin batch preview then confirm exact authorized plan.

## Form validation and state guards

- Policy cannot weaken global minimum; grant ceiling, reason and step-up required when specified; retention hold blocks purge; approval separation as contract dictates.
- Batch and purge exact digest/state; policy editing does not grant document access; no secret render.

## States

- **loading:** Skeleton tab contents; job pending status no premature completion.
- **empty:** No custom policy/holds/exports; explicitly distinguish default and unknown.
- **error:** Forbidden generic, stale preview requires new preview; job error with safe retry only; no raw provider details.
- **success:** Published version or operation receipt; queued export/purge remains pending until terminal server state.
- **disabled:** Disable destructive controls while stale scope/hold/required approval missing; P3 archive hidden/off.
- **conditional:** P1 lifecycle/disclosure/PKI review, P2 retention/evidence/policy/admin, P3 archive/provider fixture gated independently.

## Responsive behavior

Desktop tab panels and preview table; mobile stacked read-only policy/receipt; destructive preview/confirmation desktop or accessible full-screen dialog.

## Accessibility

Tab keyboard navigation; tables accessible headers; do not encode hold or failure only by color; explicit confirmation labels.

## Security surface

No broad document ACL from admin role, step-up/reason, segregated duties, scoped identity queue; no provider callback exposed, no raw secrets or auto purge.

## Review amendments / unresolved decisions

No screen-specific review override; shared D03 review/gates apply.

## Acceptance criteria (proposed, NOT_RUN)

- UIAC-S44-01: Member without policy grant cannot open or mutate policy. — NOT_RUN

- UIAC-S44-02: Hold prevents purge even if preview was generated before hold. — NOT_RUN

- UIAC-S44-03: Batch/retention confirmation operates on server-bound preview, not client count. — NOT_RUN

- UIAC-S44-04: Queued evidence integrity remains pending; report unknown distinct from pass. — NOT_RUN

- UIAC-S44-05: P3 archive disabled by default and no callback button. — NOT_RUN

## Source basis (static, observation, proposed)

- DocuSign official eSignature feature overview — https://www.docusign.com/products/electronic-signature/features (static product capability, not exact UI)
- DocuSign developer center, static — https://developers.docusign.com/
- D01 prior pinned KMAEdu screen specification (static, not re-tested): https://github.com/tgiap04/kmaedu/blob/4132ccb9266582526f23dfe48679f6f101e0c497/docs/screens/SCR008_LoginPage/spec.md ; methodology for per-screen contract only.
- D01–D03 static registry and screen spec, no live vendor UI or acceptance test; all layout proposals are independent TrustSign design.

## OPEN / scope notes

- Dedicated PKI operator mode belongs to PKI/admin screen route when no workspace policy role; recipient consent and certificate self-enrollment/renewal route elsewhere.
- Provider identity callback is machine-only; fixture enrollment P3 no production claim.
- F05-08 lifecycle normal document operations remain in document screen; F18 preferences self-only.
- F05-08 OPEN: no direct mapped browser operation in this screen; preserve feature in registry, no fabricated endpoint.
- F11-06 OPEN: no direct mapped browser operation in this screen; preserve feature in registry, no fabricated endpoint.

No claim actual UI rendered or tested, no Stitch call. D04 design tokens [canonical JSON](../../system/design-tokens.json).

## User-provided AdminView reference (visual only, NOT_EXECUTED)
[Exact TSX source and adaptation map](../S10_to-chuc-thanh-vien/admin-reference.md). Không có trust/retention/PKI workflow trong source. Chỉ card/form style tham khảo cho feature policy được phép; dấu “VERIFIED” trong source không có giá trị và không hiển thị trust status. Không thêm eHanko feature.
