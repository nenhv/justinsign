# S31 — Agreement inventory/detail

> D05: UI pattern retained; only active S01 operation IDs in current OpenAPI are contract candidates. Future regions/endpoints are roadmap illustrations, not frozen implementation.

**Status:** D04 PROPOSED, NOT_RENDERED, not READY_FOR_IMPLEMENTATION. **Route:** /w/:workspaceId/agreements. Frontend only, not API route.

**Actor:** Workspace repository user / agreement manager with record ACL

**Purpose:** Kho hợp đồng: record, safe metadata, obligations and relations; cannot change signed PDF.

**Phase:** - P1
- P2

**Related features:** [F17-01](../../features/F17-01_kho-hop-dong-hoan-tat-va-metadata/technical-spec.md), [F17-02](../../features/F17-02_theo-doi-nghia-vu-da-xac-nhan/technical-spec.md), [F17-03](../../features/F17-03_theo-doi-ngay-het-han-gia-han/technical-spec.md), [F17-05](../../features/F17-05_party-registry-agreement-hierarchies/technical-spec.md), [F17-06](../../features/F17-06_agreement-sets-smart-filters-va-quyen-chia-se-theo-pham-vi/technical-spec.md), [F17-09](../../features/F17-09_calendar-milestone-view-va-reminder-subscriptions/technical-spec.md)

**Related workflows:** [WF-21](../../flows/WF-21_q-a-kho-m16-m17.md), [WF-22](../../flows/WF-22_nghia-vu-thoi-han-m15-m17-m18.md), [WF-28](../../flows/WF-28_dashboard-quyen-truy-cap-va-tim-kiem-m03-m04-m05-m17.md), [WF-53](../../flows/WF-53_agreement-graph-sets-access.md)

## Permissions and access boundary

- {"operation": "listAgreementRepository", "capability": "agreement.read + source doc.read", "scope": "Active membership and agreement capability + current doc/artifact ACL for every record touched; count/filter/export before read/render. Source immutable and result cannot imply legal effect; no hidden record identifiers."}
- {"operation": "getAgreementRecord", "capability": "agreement.read + source doc.read", "scope": "Active membership and agreement capability + current doc/artifact ACL for every record touched; count/filter/export before read/render. Source immutable and result cannot imply legal effect; no hidden record identifiers."}
- {"operation": "appendAgreementMetadataFact", "capability": "agreement.manage + ai.metadata.review if AI sourced", "scope": "Active membership and agreement capability + current doc/artifact ACL for every record touched; count/filter/export before read/render. Source immutable and result cannot imply legal effect; no hidden record identifiers.Exact review decision/source scope/reviewed value and artifact binding; explicit manual override reason."}
- {"operation": "listAgreementObligations", "capability": "agreement.read or assigned task read, with source ACL", "scope": "Active membership and agreement capability + current doc/artifact ACL for every record touched; count/filter/export before read/render. Source immutable and result cannot imply legal effect; no hidden record identifiers."}
- {"operation": "createAgreementObligation", "capability": "agreement.manage + assignment capability", "scope": "Active membership and agreement capability + current doc/artifact ACL for every record touched; count/filter/export before read/render. Source immutable and result cannot imply legal effect; no hidden record identifiers.Owner active same-workspace membership; source fact confirmed same record, manual source reason; AI draft not allowed."}
- {"operation": "transitionAgreementObligation", "capability": "agreement.obligation.transition", "scope": "Active membership and agreement capability + current doc/artifact ACL for every record touched; count/filter/export before read/render. Source immutable and result cannot imply legal effect; no hidden record identifiers.Check exact owner/membership or manager and expected row revision."}
- {"operation": "createAgreementMilestoneRevision", "capability": "agreement.manage", "scope": "Active membership and agreement capability + current doc/artifact ACL for every record touched; count/filter/export before read/render. Source immutable and result cannot imply legal effect; no hidden record identifiers.Source fact or manual reason; no convert notice interval into expiry without start/end date; if conflicted keep UNKNOWN."}
- {"operation": "confirmAgreementMilestone", "capability": "agreement.manage", "scope": "Active membership and agreement capability + current doc/artifact ACL for every record touched; count/filter/export before read/render. Source immutable and result cannot imply legal effect; no hidden record identifiers.Current draft, source/review valid, complete local date timezone, no unresolved conflict."}
- {"operation": "listAgreementCalendar", "capability": "agreement.read and source ACL", "scope": "Active membership and agreement capability + current doc/artifact ACL for every record touched; count/filter/export before read/render. Source immutable and result cannot imply legal effect; no hidden record identifiers.Only confirmed latest dates for current ACL; UNKNOWN is separate record view, not scheduled calendar."}
- {"operation": "subscribeAgreementMilestone", "capability": "subscription.manage self + agreement.read", "scope": "Active membership and agreement capability + current doc/artifact ACL for every record touched; count/filter/export before read/render. Source immutable and result cannot imply legal effect; no hidden record identifiers.Confirmed current milestone only; active membership; validate timezone and bounded lead time; no counterparty notification."}
- {"operation": "cancelAgreementSubscription", "capability": "subscription.manage self", "scope": "Authenticated subscription owner, workspace/resource scope checked; even revoke should permit cancellation self via bounded id; no new document visibility."}
- {"operation": "listAgreementParties", "capability": "agreement.read and party.read scope", "scope": "Active membership plus party explicit scope or at least one currently authorized related record; filter before count/snippets, no implicit tenant directory; never query other tenants."}
- {"operation": "createAgreementParty", "capability": "agreement.manage", "scope": "Membership and explicit party manage scope; no cross-tenant lookup or global identity merge."}
- {"operation": "linkAgreementParty", "capability": "agreement.manage + ACL both nodes", "scope": "Active membership and agreement capability + current doc/artifact ACL for every record touched; count/filter/export before read/render. Source immutable and result cannot imply legal effect; no hidden record identifiers."}
- {"operation": "listAgreementRelations", "capability": "agreement.read on source and all traversed records", "scope": "Active membership and agreement capability + current doc/artifact ACL for every record touched; count/filter/export before read/render. Source immutable and result cannot imply legal effect; no hidden record identifiers."}
- {"operation": "createAgreementRelation", "capability": "agreement.manage + ACL both records", "scope": "Active membership and agreement capability + current doc/artifact ACL for every record touched; count/filter/export before read/render. Source immutable and result cannot imply legal effect; no hidden record identifiers.Lock non-cyclic parent hierarchy mutation within workspace."}
- {"operation": "revokeAgreementRelation", "capability": "agreement.manage on both endpoints", "scope": "Active membership and agreement capability + current doc/artifact ACL for every record touched; count/filter/export before read/render. Source immutable and result cannot imply legal effect; no hidden record identifiers."}
- {"operation": "previewAgreementSet", "capability": "agreement.set.read + agreement.read on records", "scope": "Active membership and agreement capability + current doc/artifact ACL for every record touched; count/filter/export before read/render. Source immutable and result cannot imply legal effect; no hidden record identifiers.Check set owner or explicit set-view grant; no set grant expands resource ACL."}
- {"operation": "grantAgreementSetView", "capability": "agreement.set.manage and share authority", "scope": "Same workspace, active grantee, set manager; underlying document permissions remain unchanged."}
- {"operation": "revokeAgreementSetView", "capability": "agreement.set.manage", "scope": "Scope set and exact grant in workspace, not implicit higher rights."}

## Layout regions / components

- AppShell
- Search/filter DataTable
- Agreement details drawer with source version, facts, obligations
- Party and relation panels
- Calendar milestone actions

## ASCII wireframe

```text

[Agreements] [Search filter]
Title 
 parties 
 expiry 
 status
[Selected record] [Original PDF]
[Metadata confirmed/unreviewed]
[Obligations] [Parties] [Milestones]

```

## Data inventory

- {"field": "items/nextCursor", "origin": "listAgreementRepository"}
- {"field": "record/metadata/verificationSummary", "origin": "getAgreementRecord"}
- {"field": "factId/fieldKey/revision/status/typedValue/provenance", "origin": "appendAgreementMetadataFact"}
- {"field": "items/nextCursor", "origin": "listAgreementObligations"}
- {"field": "obligationId/state/rowRevision/dueDate", "origin": "createAgreementObligation"}
- {"field": "obligationId/state/rowRevision", "origin": "transitionAgreementObligation"}
- {"field": "milestoneVersionId/milestoneKey/revision/status", "origin": "createAgreementMilestoneRevision"}
- {"field": "milestoneVersionId/status", "origin": "confirmAgreementMilestone"}
- {"field": "items/nextCursor", "origin": "listAgreementCalendar"}
- {"field": "subscriptionId/state", "origin": "subscribeAgreementMilestone"}
- {"field": "Stream/contract response (không tự suy diễn payload)", "origin": "cancelAgreementSubscription"}
- {"field": "items/nextCursor", "origin": "listAgreementParties"}
- {"field": "partyId/displayName/state", "origin": "createAgreementParty"}
- {"field": "linkId/recordId/partyId/role", "origin": "linkAgreementParty"}
- {"field": "items/nextCursor", "origin": "listAgreementRelations"}
- {"field": "relationId/fromRecordId/toRecordId/kind", "origin": "createAgreementRelation"}
- {"field": "Stream/contract response (không tự suy diễn payload)", "origin": "revokeAgreementRelation"}
- {"field": "items/nextCursor", "origin": "previewAgreementSet"}
- {"field": "grantId/scope", "origin": "grantAgreementSetView"}
- {"field": "Stream/contract response (không tự suy diễn payload)", "origin": "revokeAgreementSetView"}

## Browser API mapping — current S01 only
No mounted contract for this roadmap screen. Define minimal API at relevant slice; previous D04 candidates in historical snapshot.

## Interactions

- List and filter server scoped
- select record, display original artifact provenance and fact revision
- accept reviewed extracted fact or manual reason via explicit human action
- P2 create obligation and milestone with source citation/version
- confirm milestone separate then subscribe
- relations and sets access checks on both endpoints
- no direct PDF modification

## Form validation and state guards

- Record ACL
-  fact expected previous revision and provenance
-  no candidate as confirmed without decision
-  related agreement visibility separately

## States

- **loading:** Loading list
- **empty:** No accessible agreements
- **error:** Filter or conflict errors, denied record no title
- **success:** Confirmed facts and milestones with provenance
- **disabled:** No edit without capability; AI candidate labels
- **conditional:** P2 obligations, hierarchy, set and renewal calendar

## Responsive behavior

Cards on mobile, detail full page drawer, calendar agenda list

## Accessibility

Table semantic labels, filter controls, readable confirmed/unreviewed badges, accessible date controls

## Security surface

- Tenant ACL at list/link/set
-  no hidden record count leakage
-  metadata separate from signed bytes
-  no automatic renewal based on AI

## Review amendments / unresolved decisions

No screen-specific review override; shared D03 review/gates apply.

## Acceptance criteria (proposed, NOT_RUN)

- UIAC-S31-01: Unreviewed extraction not shown as authoritative — NOT_RUN

- UIAC-S31-02:  relation to inaccessible record blocked — NOT_RUN

- UIAC-S31-03:  date revision history preserved — NOT_RUN

- UIAC-S31-04:  update metadata leaves signed PDF unchanged — NOT_RUN

## Source basis (static, observation, proposed)

- DOC: https://www.docusign.com/products/platform/agreement-manager
- DOC: D01 IAM expansion, static not live
- PROPOSED: screens/S31_agreement-inventory-detail/spec.md + D03 operation registry, no live test

## OPEN / scope notes

- P1 repository only; P2 obligation/hierarchy/calendar; legal effect never inferred.

No claim actual UI rendered or tested, no Stitch call. D04 design tokens [canonical JSON](../../system/design-tokens.json).
