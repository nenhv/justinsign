# S37 — Workspace policies & delegation

> D05: UI pattern retained; only active S01 operation IDs in current OpenAPI are contract candidates. Future regions/endpoints are roadmap illustrations, not frozen implementation.

**Status:** D04 PROPOSED, NOT_RENDERED, not READY_FOR_IMPLEMENTATION. **Route:** /w/:workspaceId/settings/access. Frontend only, not API route.

**Actor:** Owner/org or delegated policy admin with explicit per-operation scope

**Purpose:** Quản lý permission, delegation, branding, metadata policy và admin batches, không mặc nhiên truy cập nội dung.

**Phase:** - **P1:** ["F03-08", "F06-07"]
- **P2:** ["F03-05", "F03-06", "F03-07", "F19-04", "F19-05"]
- **P3:** ["F01-05"]

**Related features:** [F01-05](../../features/F01-05_dang-nhap-federated-sso-to-chuc/technical-spec.md), [F03-05](../../features/F03-05_nhom-nguoi-dung-permission-profile-va-phan-quyen-linh-hoat/technical-spec.md), [F03-06](../../features/F03-06_shared-access-quan-ly-gui-envelope-thay-owner-khong-ky-thay/technical-spec.md), [F03-07](../../features/F03-07_chuyen-chu-so-huu-quan-ly-ho-so-sau-ky/technical-spec.md), [F03-08](../../features/F03-08_branding-workspace-va-ho-so-gui-ky/technical-spec.md), [F06-07](../../features/F06-07_metadata-nghiep-vu-cau-hinh-tren-envelope/technical-spec.md), [F19-04](../../features/F19-04_phan-cap-quan-tri-va-feature-access-policy/technical-spec.md), [F19-05](../../features/F19-05_quan-ly-nhieu-workspace-account-duoc-uy-quyen-va-thao-tac-quan/technical-spec.md)

**Related workflows:** [WF-02](../../flows/WF-02_dang-nhap-mfa-m01-m02.md), [WF-03](../../flows/WF-03_to-chuc-moi-thanh-vien-m03.md), [WF-07](../../flows/WF-07_recipient-field-m06-m07.md), [WF-25](../../flows/WF-25_quan-tri-toi-thieu-m19.md), [WF-34](../../flows/WF-34_manage-delegate-permission.md), [WF-35](../../flows/WF-35_report-export-archive-retention.md)

## Permissions and access boundary

- checkWorkspaceContext: workspace.enter; Member
- beginStepUp: self.stepUp; Authenticated account
- verifyStepUp: self.stepUp; Authenticated account
- changeMembership: workspace.membership.manage; Workspace admin
- createPermissionProfile: workspace.permission.profile.manage; Workspace policy admin
- assignPermissionProfile: workspace.permission.profile.manage; Workspace policy admin
- createMemberGroup: workspace.group.manage; Workspace group manager
- setMemberGroupLink: workspace.group.manage; Workspace group manager
- createDelegationGrant: workspace.delegation.manage; Owner or scoped policy admin
- revokeDelegationGrant: workspace.delegation.manage; Owner or policy admin
- transferEnvelopeCustody: envelope.custody.transfer; Current authorized custodian / admin with ACL
- publishWorkspaceBrand: workspace.brand.manage; Workspace branding admin
- getWorkspaceBrand: workspace.brand.read; Member or scoped recipient
- publishWorkspaceFeaturePolicy: workspace.policy.manage; Workspace policy admin
- getWorkspaceFeaturePolicy: workspace.policy.read; Workspace policy admin
- previewAdminBatch: workspace.admin.batch.prepare; Delegated account/workspace admin
- confirmAdminBatch: workspace.admin.batch.confirm; Delegated admin
- getAdminBatch: workspace.admin.batch.read; Delegated admin
- createEnvelopeMetadataSchema: envelope.metadata.manage; MEMBER or scoped SENDER/delegate
- publishEnvelopeMetadataSchema: envelope.metadata.manage; MEMBER or scoped SENDER/delegate
- configureFederation: workspace.federation.manage; Federation admin

## Layout regions / components

- AppShell settings tabs P1 Brand & Envelope Metadata Schema, P2 Permission Profiles/Member Groups/Delegations/Policy/Custody/Admin batches, P3 Federation
- DataTable summaries and modal create/edit, preview effective access, before/after step-up confirmation
- Admin batch per-row dry run with scoped error

## ASCII wireframe

```text

[Access settings]
[Brand P1] [Metadata P1] [Profiles P2] [Delegation P2] [Federation P3]
[Policy details / scope / latest revision]
[Preview change] [Confirm + MFA]

```

## Data inventory

- {"field": "workspace/membershipRevision/capabilities", "origin": "checkWorkspaceContext; chỉ projection DTO được phép"}
- {"field": "challengeId/expiresAt/status", "origin": "beginStepUp; chỉ projection DTO được phép"}
- {"field": "proofId/purpose/contextId/expiresAt", "origin": "verifyStepUp; chỉ projection DTO được phép"}
- {"field": "membershipId/userId/displayName/role/state/revision", "origin": "changeMembership; chỉ projection DTO được phép"}
- {"field": "profileId/version/status", "origin": "createPermissionProfile; chỉ projection DTO được phép"}
- {"field": "assignmentId/status", "origin": "assignPermissionProfile; chỉ projection DTO được phép"}
- {"field": "groupId/revision", "origin": "createMemberGroup; chỉ projection DTO được phép"}
- {"field": "status/groupRevision", "origin": "setMemberGroupLink; chỉ projection DTO được phép"}
- {"field": "delegationGrantId/expiresAt/status", "origin": "createDelegationGrant; chỉ projection DTO được phép"}
- {"field": "status", "origin": "revokeDelegationGrant; chỉ projection DTO được phép"}
- {"field": "envelopeId/custodyMembershipId/revision/status", "origin": "transferEnvelopeCustody; chỉ projection DTO được phép"}
- {"field": "brandVersionId/version/status", "origin": "publishWorkspaceBrand; chỉ projection DTO được phép"}
- {"field": "brandVersionId/version/primaryColor/displayLabel/logoArtifactId", "origin": "getWorkspaceBrand; chỉ projection DTO được phép"}
- {"field": "policyId/version/status", "origin": "publishWorkspaceFeaturePolicy; chỉ projection DTO được phép"}
- {"field": "policyId/version/featureFlags", "origin": "getWorkspaceFeaturePolicy; chỉ projection DTO được phép"}
- {"field": "jobId/previewDigest/rows", "origin": "previewAdminBatch; chỉ projection DTO được phép"}
- {"field": "jobId/status", "origin": "confirmAdminBatch; chỉ projection DTO được phép"}
- {"field": "jobId/status/rows", "origin": "getAdminBatch; chỉ projection DTO được phép"}
- {"field": "schemaId/versionNo/state", "origin": "createEnvelopeMetadataSchema; chỉ projection DTO được phép"}
- {"field": "schemaId/versionNo/state", "origin": "publishEnvelopeMetadataSchema; chỉ projection DTO được phép"}
- {"field": "connectionId/status", "origin": "configureFederation; chỉ projection DTO được phép"}
- {"field": "screen state, focus, pending action, validation, filters; không thay domain state", "origin": "UI transient"}

## Browser API mapping — current S01 only
No mounted contract for this roadmap screen. Define minimal API at relevant slice; previous D04 candidates in historical snapshot.

## Interactions

- Load context + policy when permitted; P1 brand version preview artifact/logo/label then publish; metadata schema typed fields and publish immutable revision
- P2 create permission profile, assign active same tenant with fresh proof; link group, delegation explicit scope+expiry/caps, revoke affects live policy; transfer completed envelope custody explicit exact target active member and proof; admin batch preview authorized per-row selected ordinals, exact digest and proof before confirm; return status
- P3 federation approved issuer/domain/IdP, explicit configuration scope, no login callback from settings
- Never assume effective permission from role label, use backend capability

## Form validation and state guards

- Enforce grantor ceiling, last active OWNER, same tenant resource, profile published, scope bounded, no global minimum weaken; exact expected revision/proof/context where contract requires
- Branding not external unrestricted URL; safe artifact
- Admin batch rows each scope, no wildcard. Custody transfer status COMPLETED only.

## States

- **loading:** Skeleton context/policy, individual tab status
- **empty:** No profiles/delegation/brand policy; allowed create
- **error:** Stale revision/proof, denied self escalation, last active OWNER, unauthorized row generic
- **success:** Published version/confirmed change; refresh context
- **disabled:** No grant beyond effective cap; proof/pending
- **conditional:** P1 brand/schema; P2 advanced policies/batch/custody; P3 federation

## Responsive behavior

Tabs accordion; permission table scroll, grant summary card; modal/drawer for confirmation.

## Accessibility

Checkbox permissions with labels and description, before/after diff text; keyboard table; focus denied reason.

## Security surface

- No self-escalation, no implicit content ACL, no cert/key access; fresh MFA purpose-bound; all admin batch rows recheck; tenant-scoped provider config; brand assets scoped.

## Review amendments / unresolved decisions

- DB-12 OPEN: last OWNER versus ORG_ADMIN authority needs user decision; no owner removal if ambiguous.

## Acceptance criteria (proposed, NOT_RUN)

- UIAC-S37-01: Changing role beyond grantor ceiling rejected — NOT_RUN

- UIAC-S37-02: Revoked delegation causes hidden action after refresh and backend denies — NOT_RUN

- UIAC-S37-03: Admin batch confirmation bound exact digest/selected rows — NOT_RUN

- UIAC-S37-04: Custody does not change signed bytes; P3 SSO gated. — NOT_RUN

## Source basis (static, observation, proposed)

- Tài liệu chính thức DocuSign eSignature: https://www.docusign.com/products/electronic-signature/features (khảo sát tính năng, không xác nhận UI live).
- D03 screens/S37_workspace-policies-delegation/spec.md và registry API/feature; wireframe đề xuất TrustSign, chưa triển khai/test.

## OPEN / scope notes

- OPEN: no list read operations for permission profiles/groups/delegation/brand revisions identified; management tables require scoped list contracts (no fake lists). F06-07 metadata writes per envelope in S18/S19, schema here. S37 not system-wide administration.
- F01-05 → configureFederation
- F03-05 → createPermissionProfile, assignPermissionProfile, createMemberGroup, setMemberGroupLink
- F03-06 → beginStepUp, createDelegationGrant, revokeDelegationGrant
- F03-07 → beginStepUp, transferEnvelopeCustody
- F03-08 → publishWorkspaceBrand, getWorkspaceBrand
- F06-07 → createEnvelopeMetadataSchema, publishEnvelopeMetadataSchema
- F19-04 → changeMembership, createDelegationGrant, revokeDelegationGrant, publishWorkspaceFeaturePolicy, getWorkspaceFeaturePolicy
- F19-05 → previewAdminBatch, confirmAdminBatch, getAdminBatch

No claim actual UI rendered or tested, no Stitch call. D04 design tokens [canonical JSON](../../system/design-tokens.json).

## User-provided AdminView reference (visual only, NOT_EXECUTED)
[Exact TSX source and adaptation map](../S10_to-chuc-thanh-vien/admin-reference.md). Reference card/form layout cho branding/policy đã được feature cho phép, không gom account/team thành policy admin hay thêm corporate stamp, billing; source field không định nghĩa thêm quyền/metadata. P1/P2/P3 theo S09 activation.
