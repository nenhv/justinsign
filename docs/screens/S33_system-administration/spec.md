# S33 — System administration

> D05: UI pattern retained; only active S01 operation IDs in current OpenAPI are contract candidates. Future regions/endpoints are roadmap illustrations, not frozen implementation.

**Status:** D04 PROPOSED, NOT_RENDERED, not READY_FOR_IMPLEMENTATION. **Route:** /admin/accounts. Frontend only, not API route.

**Actor:** Platform administrator with account-state capability (not org admin)

**Purpose:** Quản trị trạng thái tài khoản toàn hệ thống; không duyệt hồ sơ PKI hoặc đọc nội dung tenant mặc định.

**Phase:** - P1
- P2

**Related features:** [F19-01](../../features/F19-01_quan-tri-trang-thai-tai-khoan/technical-spec.md), [F19-05](../../features/F19-05_quan-ly-nhieu-workspace-account-duoc-uy-quyen-va-thao-tac-quan/technical-spec.md)

**Related workflows:** [WF-25](../../flows/WF-25_quan-tri-toi-thieu-m19.md), [WF-34](../../flows/WF-34_manage-delegate-permission.md)

## Permissions and access boundary

- {"operation": "listPlatformAccounts", "capability": "system.account.state.read", "scope": "Explicit global admin capability; return minimum metadata for account status/support; no credentials, documents, tenant-private data."}
- {"operation": "setPlatformAccountState", "capability": "system.account.state.manage", "scope": "SYSTEM_ADMIN explicit platform capability with fresh purpose-bound step-up for mutations, no blanket doc access; actual actor audited. approved action bound target and reason, no self escalation."}
- {"operation": "beginStepUp", "capability": "self.stepUp", "scope": "Authenticated ACTIVE account; subject derived from live nonrevoked session, same auth_version/expiry; CSRF on mutation; no cross-user IDs. active TOTP; contextId resolved according to purpose, for SIGN_REVIEW verify own active recipient consent review + state/digest via env; admin purpose requires authorized target, no wildcard. For recovery-code rotation contextId=self user ID with active MFA; target consumes proof."}
- {"operation": "verifyStepUp", "capability": "self.stepUp", "scope": "Authenticated ACTIVE account; subject derived from live nonrevoked session, same auth_version/expiry; CSRF on mutation; no cross-user IDs. challenge bound live session, source actor/context and explicit purpose; active TOTP not consumed before; no proof for stale review state."}
- {"operation": "previewAdminBatch", "capability": "workspace.admin.batch.prepare", "scope": "Check explicit authorized tenant for every item, bounded list, no wildcard. Target identities returned only permitted, unauthorized tenant row generic denied."}
- {"operation": "confirmAdminBatch", "capability": "workspace.admin.batch.confirm", "scope": "Job owner, exact digest and selected allowed ordinals, live per-row authorization, fresh step-up exact job. Last admin guard each affected tenant."}
- {"operation": "getAdminBatch", "capability": "workspace.admin.batch.read", "scope": "Job owner and recomputed per-item scope; unauthorized target data suppressed."}

## Layout regions / components

- Admin shell
- Account metadata DataTable
- Status actions with reason
- P2 Batch preview drawer
- Audit visible result

## ASCII wireframe

```text

[Platform Accounts] [Search]
ID label 
 account status 
 action
[Disable / enable] [Reason]
[P2 batch: preview → confirm]

```

## Data inventory

- {"field": "items/nextCursor", "origin": "listPlatformAccounts"}
- {"field": "userId/status", "origin": "setPlatformAccountState"}
- {"field": "challengeId/expiresAt/status", "origin": "beginStepUp"}
- {"field": "proofId/purpose/contextId/expiresAt", "origin": "verifyStepUp"}
- {"field": "jobId/previewDigest/rows", "origin": "previewAdminBatch"}
- {"field": "jobId/status", "origin": "confirmAdminBatch"}
- {"field": "jobId/status/rows", "origin": "getAdminBatch"}

## Browser API mapping — current S01 only
No mounted contract for this roadmap screen. Define minimal API at relevant slice; previous D04 candidates in historical snapshot.

## Interactions

- List metadata only
- select own authorized target
- disable/enable dialog reason plus fresh contextual step-up
- show effect on sessions and access, not cert history
- P2 batch preview exact target set and impact, confirm once, per-row result
- refresh list after action

## Form validation and state guards

- Authorized sysadmin, reason/current state proof according to contract
-  expected state/version
-  batch digest/confirmation
-  never org admin access

## States

- **loading:** Loading account list
- **empty:** No matching authorized account
- **error:** Denied/stale or partial batch error
- **success:** State changed per authoritative response
- **disabled:** No action without capability/fresh proof
- **conditional:** P2 batch only when approved

## Responsive behavior

Mobile list cards with restricted actions, large desktop table

## Accessibility

Keyboard row action, target repeated in confirmation, focus and error status

## Security surface

- No document/private key access, sensitive metadata minimized
-  least privilege
-  no self bypass
-  session invalidation server
-  batch not silent

## Review amendments / unresolved decisions

No screen-specific review override; shared D03 review/gates apply.

## Acceptance criteria (proposed, NOT_RUN)

- UIAC-S33-01: Org admin denied endpoint — NOT_RUN

- UIAC-S33-02:  account state change cannot alter historical evidence — NOT_RUN

- UIAC-S33-03:  stale batch preview rejected — NOT_RUN

- UIAC-S33-04:  no optimistic status update — NOT_RUN

## Source basis (static, observation, proposed)

- DOC: D01 DS-IDENT-03/04 official admin product reference
- PROPOSED TrustSign platform admin separation
- PROPOSED: screens/S33_system-administration/spec.md + D03 operation registry, no live test

## OPEN / scope notes

- P0 admin UI not needed for core signing; P1 account control and P2 batch; review D03 exact admin capabilities before release.

No claim actual UI rendered or tested, no Stitch call. D04 design tokens [canonical JSON](../../system/design-tokens.json).
