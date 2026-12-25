# S66 — Clause library/playbook admin

> D05: UI pattern retained; only active S01 operation IDs in current OpenAPI are contract candidates. Future regions/endpoints are roadmap illustrations, not frozen implementation.

**Status:** D04 PROPOSED, NOT_RENDERED, not READY_FOR_IMPLEMENTATION. **Route:** /w/:workspaceId/settings/playbooks. Frontend only, not API route.

**Actor:** Scoped clause/playbook curator and authorized viewer

**Purpose:** Manage versioned clauses and playbooks for controlled review, publish immutable revisions.

**Phase:** - P2

**Related features:** [F22-02](../../features/F22-02_clause-library-versioned-review-playbooks/technical-spec.md)

**Related workflows:** [WF-57](../../flows/WF-57_agreement-desk.md)

## Permissions and access boundary

- clause.manage | clause author
- clause.publish | authorized publisher
- playbook.manage | playbook author
- playbook.manage | review policy author
- playbook.publish | review policy publisher
- playbook.read | authorized reviewer

## Layout regions / components

AppShell > tabs Clauses / Playbooks; definition editor and version history; publish preview modal.

## ASCII wireframe

```text

+ Settings / Playbooks                         [Create]
| Clause definitions | Playbook definitions            |
| v2 draft           | Clause rules / severity / notes  |
| v1 published       | Version and scope               |
| Preview             | [Publish version]              |
+ Published revisions immutable                          

```

## Data inventory

- {"field/DTO": "id, state, stateVersion", "origin": "createClauseVersion documented output; query state derived client-side only"}
- {"field/DTO": "id, state", "origin": "createClauseDefinition documented output; query state derived client-side only"}
- {"field/DTO": "id, state, stateVersion", "origin": "publishClauseVersion documented output; query state derived client-side only"}
- {"field/DTO": "id, state, stateVersion", "origin": "createPlaybookDefinition documented output; query state derived client-side only"}
- {"field/DTO": "id, state, stateVersion", "origin": "createPlaybookVersion documented output; query state derived client-side only"}
- {"field/DTO": "id, state, stateVersion", "origin": "publishPlaybookVersion documented output; query state derived client-side only"}
- {"field/DTO": "items, nextCursor", "origin": "listPlaybooks documented output; query state derived client-side only"}

## Browser API mapping — current S01 only
No mounted contract for this roadmap screen. Define minimal API at relevant slice; previous D04 candidates in historical snapshot.

## Interactions

- Create clause definition/version; preview text and scope before publish; preserve immutable previous version.
- Create playbook definition/version with clause references and supported rules; publish exact prepared revision.
- List only returned playbooks; do not fabricate clause browsing contract.

## Form validation and state guards

- Version/definition ownership and expected version checked; no executable scripts in rules; valid clause refs and bounded content per DTO.

## States

- **loading:** Playbook list skeleton; publish pending.
- **empty:** No playbooks if list empty; create if granted; clause inventory unavailable if unresolved read contract.
- **error:** Missing pinned references/stale revision, permission denial; retain safe draft fields.
- **success:** New version receipt; list refresh only via actual operation.
- **disabled:** Publish disabled until validation and exact permission; published revision no inline edit.
- **conditional:** P2 only; clause editing read UI subject to missing list API.

## Responsive behavior

Desktop editor/historical panel; tablet stacked; mobile version preview only.

## Accessibility

Field labels, explicit publish confirmation, diff text with source headings.

## Security surface

No automatic legal policy application; clause content sanitized; workspace scope; curator does not acquire document read.

## Review amendments / unresolved decisions

No screen-specific review override; shared D03 review/gates apply.

## Acceptance criteria (proposed, NOT_RUN)

- UIAC-S66-01: Publishing a playbook does not mutate an existing analysis reference. — NOT_RUN

- UIAC-S66-02: Unauthorized curator cannot create/publish. — NOT_RUN

- UIAC-S66-03: Missing clause list API leads to explicit unavailable region, not invented data. — NOT_RUN

## Source basis (static, observation, proposed)

- DocuSign IAM static official product page — https://www.docusign.com/intelligent-agreement-management
- DocuSign CLM official static product description — https://www.docusign.com/products/clm
- D01 prior pinned KMAEdu screen specification (static, not re-tested): https://github.com/tgiap04/kmaedu/blob/4132ccb9266582526f23dfe48679f6f101e0c497/docs/screens/SCR008_LoginPage/spec.md ; methodology for per-screen contract only.
- D01–D03 static registry and screen spec, no live vendor UI or acceptance test; all layout proposals are independent TrustSign design.
- DOC 24 Dec 2026 official Agreement Desk product excerpt: centralized intake, redline collaboration, version history and approvals (not TrustSign-equivalent semantics). https://www.docusign.com/products/agreement-desk

## OPEN / scope notes

- No listClauseDefinitions/versions contract confirmed, so library inventory/detail blocked for implementation pending D03 operations.

No claim actual UI rendered or tested, no Stitch call. D04 design tokens [canonical JSON](../../system/design-tokens.json).
