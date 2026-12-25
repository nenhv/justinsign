# S34 — System health & policy

> D05: UI pattern retained; only active S01 operation IDs in current OpenAPI are contract candidates. Future regions/endpoints are roadmap illustrations, not frozen implementation.

**Status:** D04 PROPOSED, NOT_RENDERED, not READY_FOR_IMPLEMENTATION. **Route:** /admin/ops. Frontend only, not API route.

**Actor:** System operations, PKI reviewer, security policy admin by explicit separate capabilities; workspace policy managed in its own scope

**Purpose:** Health, recovery, policy versions, PKI review status without exposing secrets; precise capability separation.

**Phase:** - P0
- P1
- P2
- P3

**Related features:** [F11-02](../../features/F11-02_sinh-khoa-va-cap-chung-thu/technical-spec.md), [F11-03](../../features/F11-03_trang-thai-thu-hoi-va-gia-han/technical-spec.md), [F11-04](../../features/F11-04_trust-anchors-va-public-metadata/technical-spec.md), [F11-05](../../features/F11-05_hang-doi-enrollment-renewal-va-duyet-danh-tinh-noi-bo/technical-spec.md), [F12-04](../../features/F12-04_timestamp-chuan-va-nang-cap-bang-chung-dai-han-conditional/technical-spec.md), [F14-03](../../features/F14-03_doi-soat-integrity-retention-va-dieu-tra/technical-spec.md), [F14-05](../../features/F14-05_retention-purge-hold-noi-bo-va-export-truoc-xoa/technical-spec.md), [F18-04](../../features/F18-04_theo-doi-delivery-bounce-va-xu-ly-gui-lai-an-toan/technical-spec.md), [F18-06](../../features/F18-06_luu-tru-email-co-kiem-soat/technical-spec.md), [F19-02](../../features/F19-02_theo-doi-van-hanh-va-xu-ly-su-co-toi-thieu/technical-spec.md), [F19-03](../../features/F19-03_thiet-lap-chinh-sach-an-toan-toan-he-thong/technical-spec.md), [F19-04](../../features/F19-04_phan-cap-quan-tri-va-feature-access-policy/technical-spec.md), [F19-06](../../features/F19-06_trang-trang-thai-cong-khai-va-thong-bao-su-co/technical-spec.md)

**Related workflows:** [WF-04](../../flows/WF-04_sinh-khoa-cap-cert-m11.md), [WF-16](../../flows/WF-16_hoan-tat-envelope-m09-m12-m14-m18.md), [WF-17](../../flows/WF-17_xac-minh-pdf-m13.md), [WF-18](../../flows/WF-18_thu-hoi-cert-m11-m13.md), [WF-25](../../flows/WF-25_quan-tri-toi-thieu-m19.md), [WF-26](../../flows/WF-26_notification-nhac-m18.md), [WF-32](../../flows/WF-32_correct-reissue-reassign.md), [WF-34](../../flows/WF-34_manage-delegate-permission.md), [WF-35](../../flows/WF-35_report-export-archive-retention.md), [WF-36](../../flows/WF-36_external-adapter.md)

## Permissions and access boundary

- {"operation": "getOpsHealth", "capability": "system.ops.health.read", "scope": "Explicit platform operator capability, redacted no tenant metadata, secrets or file download; stale timestamps => unknown."}
- {"operation": "requestOpsRecovery", "capability": "system.ops.reconcile.request", "scope": "SYSTEM_ADMIN explicit platform capability with fresh purpose-bound step-up for mutations, no blanket doc access; actual actor audited. allowlisted safe job kind; domain owner validates state/idempotency; cannot execute sign or raw provider retry."}
- {"operation": "listPKIEnrollmentQueue", "capability": "identity.review.queue", "scope": "Authenticated independently appointed PKI_OPERATOR, fresh step-up, scope review assignment and fixture synthetic policy; not applicant; workspace admin has no implicit authority."}
- {"operation": "reviewIdentityEnrollment", "capability": "identity.review", "scope": "Authenticated independently appointed PKI_OPERATOR, fresh step-up, scope review assignment and fixture synthetic policy; not applicant; workspace admin has no implicit authority. expected revision/state, reason code allowlist, consume exact review step-up proof"}
- {"operation": "reviewCertificateRevocation", "capability": "cert.revoke.operator", "scope": "Authenticated independently appointed PKI_OPERATOR, fresh step-up, scope review assignment and fixture synthetic policy; not applicant; workspace admin has no implicit authority. exact cert/request mapping; no self approve, explicit reason."}
- {"operation": "publishCuratedTrustPack", "capability": "trust.manage", "scope": "Authenticated independently appointed PKI_OPERATOR, fresh step-up, scope review assignment and fixture synthetic policy; not applicant; workspace admin has no implicit authority. role restricted trust management, authenticated root selection external fingerprint pin, validated issuer/status references, no arbitrary CA import."}
- {"operation": "getPublicTrustPack", "capability": "trust.read.public", "scope": "Serve only published pack via independent trust distribution; freshness and root fingerprint external pin explicit, no leaf enumeration."}
- {"operation": "getSystemSecurityPolicy", "capability": "system.policy.read", "scope": "Explicit platform policy read capability; no secret vault references returned."}
- {"operation": "publishSystemSecurityPolicy", "capability": "system.policy.manage", "scope": "SYSTEM_ADMIN explicit platform capability with fresh purpose-bound step-up for mutations, no blanket doc access; actual actor audited. typed range guard, cannot disable mandatory ACL/intent/MFA; fresh scope target."}
- {"operation": "getWorkspaceFeaturePolicy", "capability": "workspace.policy.read", "scope": "ACTIVE actor membership for workspaceId or scope-specific valid delegation; recompute effective permission & resource ACL, never trust client tenant; unavailable cross tenant generic NOT_FOUND. policy scope only; no private doc/account data."}
- {"operation": "publishWorkspaceFeaturePolicy", "capability": "workspace.policy.manage", "scope": "ACTIVE actor membership for workspaceId or scope-specific valid delegation; recompute effective permission & resource ACL, never trust client tenant; unavailable cross tenant generic NOT_FOUND. grantor ceiling; step-up, cannot weaken global minimum, disabled feature denied at backend not only UI."}
- {"operation": "getPublicServiceStatus", "capability": "public.status.read", "scope": "No tenant, secrets or raw health metrics; staleness converted to UNKNOWN."}
- {"operation": "publishPublicIncident", "capability": "system.status.publish", "scope": "SYSTEM_ADMIN explicit platform capability with fresh purpose-bound step-up for mutations, no blanket doc access; actual actor audited. scrubbed bounded incident text and allowlisted component."}
- {"operation": "getEvidenceIntegrityCheck", "capability": "audit.reconcile.read", "scope": "Active account with workspace membership + access to specific envelope/artifact and capability; infer scope server-side; unauthorized ids indistinguishable from missing. No blanket ORG_ADMIN content access. exact check envelope access and allowlisted findings."}
- {"operation": "getConnectorRun", "capability": "connector.read", "scope": "Server derives workspace and active membership or explicit resource grant; check current actor capability, resource ACL, expected version/state; deny otherwise. actor underlying resource read."}
- {"operation": "beginStepUp", "capability": "self.stepUp", "scope": "Authenticated ACTIVE account; subject derived from live nonrevoked session, same auth_version/expiry; CSRF on mutation; no cross-user IDs. active TOTP; contextId resolved according to purpose, for SIGN_REVIEW verify own active recipient consent review + state/digest via env; admin purpose requires authorized target, no wildcard. For recovery-code rotation contextId=self user ID with active MFA; target consumes proof."}
- {"operation": "verifyStepUp", "capability": "self.stepUp", "scope": "Authenticated ACTIVE account; subject derived from live nonrevoked session, same auth_version/expiry; CSRF on mutation; no cross-user IDs. challenge bound live session, source actor/context and explicit purpose; active TOTP not consumed before; no proof for stale review state."}

## Layout regions / components

- Admin shell
- Health cards service/status/check time
- Queue status
- PKI reviewer tab
- Security policy version diff
- Recovery confirmation and audit link

## ASCII wireframe

```text

[Ops health] [PKI queue] [Policy]
Service 
 Status 
 Checked time
[Recovery request] [Impact + reason]
[PKI enrollment status / decision]
[Policy version diff] [Publish]

```

## Data inventory

- {"field": "components/correlationId", "origin": "getOpsHealth"}
- {"field": "status/requestId", "origin": "requestOpsRecovery"}
- {"field": "items/nextCursor", "origin": "listPKIEnrollmentQueue"}
- {"field": "enrollmentId/state/assuranceLabel/reviewRevision/createdAt/updatedAt", "origin": "reviewIdentityEnrollment"}
- {"field": "requestId/state/certificateState", "origin": "reviewCertificateRevocation"}
- {"field": "packVersion/manifestSha256/policyVersion/publishedAt/validUntil/entries", "origin": "publishCuratedTrustPack"}
- {"field": "packVersion/manifestSha256/policyVersion/publishedAt/validUntil/entries", "origin": "getPublicTrustPack"}
- {"field": "policyId/version/sessionTtlMinutes/challengeTtlSeconds/maxAttempts/requireSignerMfa", "origin": "getSystemSecurityPolicy"}
- {"field": "policyId/version/status", "origin": "publishSystemSecurityPolicy"}
- {"field": "policyId/version/featureFlags", "origin": "getWorkspaceFeaturePolicy"}
- {"field": "policyId/version/status", "origin": "publishWorkspaceFeaturePolicy"}
- {"field": "asOf/components/incidents", "origin": "getPublicServiceStatus"}
- {"field": "incidentId/revision/publishedAt", "origin": "publishPublicIncident"}
- {"field": "checkId/state/verdict/completedAt", "origin": "getEvidenceIntegrityCheck"}
- {"field": "id/state/operationKind/resultSnapshotId/errorCode", "origin": "getConnectorRun"}
- {"field": "challengeId/expiresAt/status", "origin": "beginStepUp"}
- {"field": "proofId/purpose/contextId/expiresAt", "origin": "verifyStepUp"}

## Browser API mapping — current S01 only
No mounted contract for this roadmap screen. Define minimal API at relevant slice; previous D04 candidates in historical snapshot.

## Interactions

- Load capability-specific tabs, health metadata no logs/secrets
- review fixture enrollment as separate reviewer with reason, fresh proof and expected revision
- review revocation request separate
- publish trust pack curated issuer set/policy ref, not arbitrary uploaded root
- recovery request bounded operation with reason and status
- policy diff exact prior version + explicit publish
- workspace policy only scoped role in workspace context not all tenants
- public incident manually publish sanitized text
- status data separate from approval

## Form validation and state guards

- Fresh contextual proof and reason on critical action
-  issuer/policy validated
-  no arbitrary shell command
-  enrollment self-review prohibited
-  no cross-tenant policy admin

## States

- **loading:** Loading safe health and queues
- **empty:** No requests, no data means UNKNOWN not healthy
- **error:** Service degraded or stale; recovery error not bypass
- **success:** Server accepted recovery/review/publication, status until confirmed
- **disabled:** No actions if unavailable/missing capability; gated policy choices
- **conditional:** P0 reviewer decision from known authorized enrollment; P1 queue/health; P2 policy/status; P3 connector status

## Responsive behavior

Desktop admin; mobile cards read + explicit dialogs; no multi-column log console

## Accessibility

Status text, exact check time, keyboard tabs, policy diff labels and accessible reason fields

## Security surface

- No root/key/session secrets or full payload logs
-  separate reviewer and operator
-  admin cannot sign
-  no bypass on provider failure
-  recovery not arbitrary command
-  retention and archive only authorized scopes

## Review amendments / unresolved decisions

- API-05 and SEC-REV-07/08 OPEN: P0 operator queue, policy/root curation authority, issuer callback digest persistence; no broad admin bypass.

## Acceptance criteria (proposed, NOT_RUN)

- UIAC-S34-01: Health unavailable shown unknown — NOT_RUN

- UIAC-S34-02:  self-approved enrollment refused — NOT_RUN

- UIAC-S34-03:  revoked cert cannot be reactivated via recovery — NOT_RUN

- UIAC-S34-04:  uncurated trust anchor denied — NOT_RUN

- UIAC-S34-05:  policy publish cannot force sign — NOT_RUN

## Source basis (static, observation, proposed)

- DOC: D01 DS-IDENT-03/04, product permission concept
- PROPOSED D03 trust/ops/security policy separation
- PROPOSED: screens/S34_system-health-policy/spec.md + D03 operation registry, no live test

## OPEN / scope notes

- P0 listPKIEnrollmentQueue P1; known enrollment/revocation ID handoff to reviewer requires approved P0 mechanism, not fake list. F11-02 issuance, F12-04 timestamp and F14-05 retention handled S26/S29; F18-04/06 admin monitoring no raw provider receipt.
- OPEN UI scope/contract: F11-02 — Sinh khóa và cấp chứng thư; backend-only, related screen or later-phase read-only until exact UI contract approved.
- OPEN UI scope/contract: F12-04 — Timestamp chuẩn và nâng cấp bằng chứng dài hạn (conditional); backend-only, related screen or later-phase read-only until exact UI contract approved.
- OPEN UI scope/contract: F14-05 — Retention/purge, hold nội bộ và export trước xóa; backend-only, related screen or later-phase read-only until exact UI contract approved.
- OPEN UI scope/contract: F18-04 — Theo dõi delivery, bounce và xử lý gửi lại an toàn; backend-only, related screen or later-phase read-only until exact UI contract approved.

No claim actual UI rendered or tested, no Stitch call. D04 design tokens [canonical JSON](../../system/design-tokens.json).
