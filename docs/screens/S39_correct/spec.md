# S39 — Correct

> D05: UI pattern retained; only active S01 operation IDs in current OpenAPI are contract candidates. Future regions/endpoints are roadmap illustrations, not frozen implementation.

**Status:** D04 PROPOSED, NOT_RENDERED, not READY_FOR_IMPLEMENTATION. **Route:** /w/:workspaceId/envelopes/:envelopeId/correct. Frontend only, not API route.

**Actor:** Sender with correction/delegation rights and valid lease

**Purpose:** Sửa request có kiểm soát, snapshot immutable; không sửa signed revision trực tiếp.

**Phase:** - P2

**Related features:** [F06-08](../../features/F06-08_correct-reissue-ho-so-dang-gui-theo-revision-an-toan/technical-spec.md), [F06-10](../../features/F06-10_khoa-chinh-sua-va-kiem-soat-cong-tac/technical-spec.md), [F07-10](../../features/F07-10_field-document-markup-co-kiem-soat-va-phe-duyet-sua/technical-spec.md), [F09-08](../../features/F09-08_doi-nguoi-chiu-trach-nhiem-delegated-signer-co-bang-chung/technical-spec.md)

**Related workflows:** [WF-07](../../flows/WF-07_recipient-field-m06-m07.md), [WF-09](../../flows/WF-09_ky-mot-nguoi-m09m12.md), [WF-32](../../flows/WF-32_correct-reissue-reassign.md), [WF-34](../../flows/WF-34_manage-delegate-permission.md)

## Permissions and access boundary

- {"operation": "getEnvelopeRouteProgress", "capability": "envelope.manage or envelope.read", "scope": "Authenticated account with active membership; server derives workspace, confirms envelope ACL and current snapshot, capability and current state; no editable sent snapshot."}
- {"operation": "acquireEnvelopeEditLease", "capability": "envelope.edit or envelope.correct", "scope": "Active member in workspace + envelope ownership/delegated capability, scope each item/recipient/version; state/revision guard on backend; recipient sessions denied admin endpoints. DRAFT or eligible SENT/IN_PROGRESS correction with explicit pause new grants; reconcile already in-flight operation before correction commit; no lease bypass ACL"}
- {"operation": "proposeEnvelopeCorrection", "capability": "envelope.correct", "scope": "Active member in workspace + envelope ownership/delegated capability, scope each item/recipient/version; state/revision guard on backend; recipient sessions denied admin endpoints. authorized sender or delegate, eligible nonterminal state and exact current snapshot/lease fence; validate structured changes same tenant; no in-flight commit unknown accepted."}
- {"operation": "confirmEnvelopeCorrection", "capability": "envelope.correct", "scope": "Active member in workspace + envelope ownership/delegated capability, scope each item/recipient/version; state/revision guard on backend; recipient sessions denied admin endpoints. proposal exact hash, active lease/fence, expected state version; M09/M12 reconcile pending operation and epoch CAS; if committed sig present use reissue, cannot use SUCCESSOR_BEFORE_SIGN. New intents/grants only."}
- {"operation": "releaseEnvelopeEditLease", "capability": "envelope.edit or envelope.correct", "scope": "Active member in workspace + envelope ownership/delegated capability, scope each item/recipient/version; state/revision guard on backend; recipient sessions denied admin endpoints. holder or explicit policy revoke; stale fence cannot edit"}
- {"operation": "createFieldMarkupProposal", "capability": "envelope.edit", "scope": "Active member in workspace + envelope ownership/delegated capability, scope each item/recipient/version; state/revision guard on backend; recipient sessions denied admin endpoints. DRAFT exact revision, authorized reviewer/sender; markup sanitized, geometry within page, proposals not actual field values"}
- {"operation": "reviewFieldMarkupProposal", "capability": "envelope.edit", "scope": "Active member in workspace + envelope ownership/delegated capability, scope each item/recipient/version; state/revision guard on backend; recipient sessions denied admin endpoints. same draft and expected revision/artifact unchanged, actual reviewer permissions; new doc version validation on accept; no post-send mutation"}
- {"operation": "decideRecipientDelegation", "capability": "envelope.manage", "scope": "Authenticated account with active membership; server derives workspace, confirms envelope ACL and current snapshot, capability and current state; no editable sent snapshot. Opt-in policy, pending request matches current assignment/version, eligible target, fresh bound step-up."}

## Layout regions / components

- Envelope focused editor
- Lease banner with timer
- Current/proposed side-by-side diff
- Eligible recipients/items panel
- Preview correction and confirm
- Conflict/locked reason

## ASCII wireframe

```text

[Correct envelope] [Lease active]
[Current] 
 [Proposed diff]
[Protected signed items 🔒]
[Validate correction] [Mode: new snapshot / replacement]
[Confirm] [Release lease]

```

## Data inventory

- {"field": "envelopeId/snapshotId/state/stateVersion/activeSteps/remainingRequiredActions/completionReady", "origin": "getEnvelopeRouteProgress"}
- {"field": "leaseId/fenceNo/expiresAt", "origin": "acquireEnvelopeEditLease"}
- {"field": "correctionId/state/mode/proposalSha256", "origin": "proposeEnvelopeCorrection"}
- {"field": "correctionId/result/newSnapshotId/newEnvelopeId/envelopeEpoch", "origin": "confirmEnvelopeCorrection"}
- {"field": "leaseId/released", "origin": "releaseEnvelopeEditLease"}
- {"field": "proposalId/state", "origin": "createFieldMarkupProposal"}
- {"field": "proposalId/state/newDocumentVersionId/draftRevision", "origin": "reviewFieldMarkupProposal"}
- {"field": "requestId/status/successorAssignmentId/originalAssignmentId", "origin": "decideRecipientDelegation"}

## Browser API mapping — current S01 only
No mounted contract for this roadmap screen. Define minimal API at relevant slice; previous D04 candidates in historical snapshot.

## Interactions

- Load live routing and eligible changes
- acquire edit lease and fence
- display prior signed revisions locked
- propose changes with expected state/snapshot and lease, render server mode and impact
- explicit confirm exact proposal hash, fence and state
- new snapshot or replacement envelope from response, never rewrite signed bytes
- lease expiry or conflict discard candidate and refresh
- delegate only decision action separate
- release on exit best effort

## Form validation and state guards

- Lease fence current
-  expected snapshot/state version, exact proposal hash
-  no correction signed revisions
-  reasons and explicit confirmation
-  affected invitations/authorizations invalidated server

## States

- **loading:** Checking state/acquiring lease
- **empty:** No eligible correction
- **error:** Lease lost or stale changes, do not retry confirm blindly
- **success:** Correction confirmed and new identifiers shown
- **disabled:** Signed protected or no lease; no confirm stale
- **conditional:** P2 only; markup draft mode separate; delegation separately approved

## Responsive behavior

Desktop side-by-side diff; mobile review diff-only, confirm with accessible summary

## Accessibility

Diff text before/after, locked reason, keyboard actions, confirm focuses impact; timer accessible

## Security surface

- No signed bytes overwrite
-  no stale lease
-  no unauthorized fields or recipient transfer
-  do not reassign sign permission by editing email
-  authorization epoch changes reflected

## Review amendments / unresolved decisions

No screen-specific review override; shared D03 review/gates apply.

## Acceptance criteria (proposed, NOT_RUN)

- UIAC-S39-01: Concurrent stale lease denied — NOT_RUN

- UIAC-S39-02:  signed item lock remains — NOT_RUN

- UIAC-S39-03:  confirmation uses exact hash — NOT_RUN

- UIAC-S39-04:  change requiring replacement opens returned new envelope — NOT_RUN

- UIAC-S39-05:  no prior recipient grant usable after revocation — NOT_RUN

## Source basis (static, observation, proposed)

- DOC: D01 DM-03 pinned Documenso send/update static concept
- PROPOSED TrustSign stricter correction contract
- PROPOSED: screens/S39_correct/spec.md + D03 operation registry, no live test

## OPEN / scope notes

- P2 only; explicit correction mode policy per backend, no generic saveDraftFields on sent snapshot.

No claim actual UI rendered or tested, no Stitch call. D04 design tokens [canonical JSON](../../system/design-tokens.json).
