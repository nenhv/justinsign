# S43 — Advanced routing

> D05: UI pattern retained; only active S01 operation IDs in current OpenAPI are contract candidates. Future regions/endpoints are roadmap illustrations, not frozen implementation.

**Status:** D04 PROPOSED, NOT_RENDERED, not READY_FOR_IMPLEMENTATION. **Route:** /w/:workspaceId/envelopes/:envelopeId/routing. Frontend only, not API route.

**Actor:** Authorized Sender/route manager and explicitly delegated signing group administrator

**Purpose:** Inspect routing progress; administer allowed pause/resume, group and delegation decision commands; external recipient actions in signing portal.

**Phase:** - P1
- P2

**Related features:** [F09-05](../../features/F09-05_vai-tro-recipient-mo-rong-cc-can-xem-dien-dieu-phoi/technical-spec.md), [F09-06](../../features/F09-06_dieu-kien-lich-gui-delay-va-pause-resume-buoc/technical-spec.md), [F09-07](../../features/F09-07_nhom-nguoi-ky-any-one-of-group/technical-spec.md), [F09-08](../../features/F09-08_doi-nguoi-chiu-trach-nhiem-delegated-signer-co-bang-chung/technical-spec.md)

**Related workflows:** [WF-08](../../flows/WF-08_phe-duyet-m09-m10.md), [WF-32](../../flows/WF-32_correct-reissue-reassign.md), [WF-33](../../flows/WF-33_advanced-route.md), [WF-34](../../flows/WF-34_manage-delegate-permission.md)

## Permissions and access boundary

- envelope.manage or envelope.read | SENDER
- envelope.manage | SENDER
- envelope.route.manage | SENDER
- envelope.signing_group.manage | ORG_ADMIN

## Layout regions / components

AppShell > status header, lane timeline, group config tab, delegation decision drawer.

## ASCII wireframe

```text

+ Envelope / Routing [status]               [Pause/Resume]
| Stage 1 (parallel business) | Stage 2 | Completed       |
| Signer A: waiting           | Viewer  | CC notification |
| Group slot / claim status   |         |                 |
| Delegation request [Review] | Group versions [Manage]   |
+ Timeline / route progress                                 

```

## Data inventory

- {"field/DTO": "envelopeId, snapshotId, state, stateVersion, activeSteps, remainingRequiredActions, completionReady", "origin": "getEnvelopeRouteProgress documented output; query state derived client-side only"}
- {"field/DTO": "inviteId, status, expiresAt, deliveryStatus", "origin": "resendRecipientInvite documented output; query state derived client-side only"}
- {"field/DTO": "envelopeId, snapshotId, state, stateVersion, activeSteps, remainingRequiredActions, completionReady", "origin": "pauseEnvelopeRoute documented output; query state derived client-side only"}
- {"field/DTO": "envelopeId, snapshotId, state, stateVersion, activeSteps, remainingRequiredActions, completionReady", "origin": "resumeEnvelopeRoute documented output; query state derived client-side only"}
- {"field/DTO": "groupId, groupVersionId, revisionNo", "origin": "createWorkspaceSigningGroup documented output; query state derived client-side only"}
- {"field/DTO": "groupId, groupVersionId, revisionNo", "origin": "publishSigningGroupVersion documented output; query state derived client-side only"}
- {"field/DTO": "requestId, status, successorAssignmentId, originalAssignmentId", "origin": "decideRecipientDelegation documented output; query state derived client-side only"}

## Browser API mapping — current S01 only
No mounted contract for this roadmap screen. Define minimal API at relevant slice; previous D04 candidates in historical snapshot.

## Interactions

- Read route progress; distinguish signer, approver, viewer and CC; do not portray CC as signature.
- Scoped manager pauses/resumes only permitted current state; confirm effect then refresh server timeline.
- Group administrator creates/publishes a version, never mutates a pinned published route silently.
- Review scoped recipient delegation request and explicitly approve/deny; invite resend only existing permitted action.

## Form validation and state guards

- Pause/resume allowed by backend state; version/group assignments validated; no signer impersonation.
- Parallel business lanes do not imply simultaneous PDF revision commits.

## States

- **loading:** Timeline placeholders and action pending feedback.
- **empty:** No routing stages; draft route not yet sent.
- **error:** Invalid state/expired group or refusal; refresh, no local status override.
- **success:** Server-confirmed route status shown; route group version published.
- **disabled:** No controls when lacking exact capability, terminal state or P2 off.
- **conditional:** P1 view/CC progress; P2 controls guarded, recipient claim/approval separate portal.

## Responsive behavior

Desktop horizontal step timeline; tablet/mobile vertical lanes with status list; group authoring full desktop.

## Accessibility

Timeline has text alternative and accessible names; confirm dialogs trap focus correctly and restore.

## Security surface

ACL each recipient/group; PII minimal; sender cannot perform recipient consent, approve as recipient, claim slot, delegate without authorized decision.

## Review amendments / unresolved decisions

No screen-specific review override; shared D03 review/gates apply.

## Acceptance criteria (proposed, NOT_RUN)

- UIAC-S43-01: In parallel route, timeline distinguishes stages and recipients; no implied independent PDF writes. — NOT_RUN

- UIAC-S43-02: Pause confirmation only calls pauseEnvelopeRoute when enabled. — NOT_RUN

- UIAC-S43-03: Recipient action not callable through management mode. — NOT_RUN

- UIAC-S43-04: After delegation decision, read server state rather than infer recipient change. — NOT_RUN

## Source basis (static, observation, proposed)

- DocuSign official eSignature feature overview — https://www.docusign.com/products/electronic-signature/features (static product capability, not exact UI)
- DocuSign Workflow Builder static product description — https://www.docusign.com/products/platform/workflow-builder
- DocuSign developer center, static — https://developers.docusign.com/
- D01 prior pinned KMAEdu screen specification (static, not re-tested): https://github.com/tgiap04/kmaedu/blob/4132ccb9266582526f23dfe48679f6f101e0c497/docs/screens/SCR008_LoginPage/spec.md ; methodology for per-screen contract only.
- D01–D03 static registry and screen spec, no live vendor UI or acceptance test; all layout proposals are independent TrustSign design.
- D01 UXS04 static Documenso recipient status/conditional edit pattern: https://github.com/documenso/documenso/blob/1af80278910157ec04783552cfeafd2ce017fbad/apps/remix/app/components/general/document/document-page-view-recipients.tsx#L48-L231

## OPEN / scope notes

- F09-06 does not expose a dedicated routing condition/delay authoring contract in this mapping; do not implement a free-form routing editor; D03 contract review required.
- Group claims and request delegation are recipient actions, not this sender screen.

No claim actual UI rendered or tested, no Stitch call. D04 design tokens [canonical JSON](../../system/design-tokens.json).
