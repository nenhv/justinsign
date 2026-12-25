# S62 — Import/party/hierarchy/sets

> D05: UI pattern retained; only active S01 operation IDs in current OpenAPI are contract candidates. Future regions/endpoints are roadmap illustrations, not frozen implementation.

**Status:** D04 PROPOSED, NOT_RENDERED, not READY_FOR_IMPLEMENTATION. **Route:** /w/:workspaceId/agreements/organization. Frontend only, not API route.

**Actor:** Member/Sender with authorized agreement ingest/party/relation/set capabilities; scoped viewers

**Purpose:** Ingest existing agreement metadata, model parties and hierarchy, and share versioned agreement sets subject to ACL.

**Phase:** - P1
- P2

**Related features:** [F17-04](../../features/F17-04_import-hop-dong-da-thuc-hien-tu-ben-ngoai-duplicate-ingestion/technical-spec.md), [F17-05](../../features/F17-05_party-registry-agreement-hierarchies/technical-spec.md), [F17-06](../../features/F17-06_agreement-sets-smart-filters-va-quyen-chia-se-theo-pham-vi/technical-spec.md)

**Related workflows:** [WF-28](../../flows/WF-28_dashboard-quyen-truy-cap-va-tim-kiem-m03-m04-m05-m17.md), [WF-52](../../flows/WF-52_legacy-agreement-ingestion.md), [WF-53](../../flows/WF-53_agreement-graph-sets-access.md)

## Permissions and access boundary

- agreement.import + doc.write and read; batch capability separate | Active MEMBER/SENDER granted explicit operation; ORG_ADMIN not implicit content read
- agreement.import + owner or delegated job manage | Active MEMBER/SENDER granted explicit operation; ORG_ADMIN not implicit content read
- agreement.import + source ACL | Active MEMBER/SENDER granted explicit operation; ORG_ADMIN not implicit content read
- agreement.import + source doc.write/read | Active MEMBER/SENDER granted explicit operation; ORG_ADMIN not implicit content read
- agreement.manage + ACL both nodes | Active MEMBER/SENDER granted explicit operation; ORG_ADMIN not implicit content read
- agreement.manage + ACL both records | Active MEMBER/SENDER granted explicit operation; ORG_ADMIN not implicit content read
- agreement.manage on both endpoints | Active MEMBER/SENDER granted explicit operation; ORG_ADMIN not implicit content read
- agreement.manage | Active MEMBER/SENDER granted explicit operation; ORG_ADMIN not implicit content read
- agreement.read + source doc.read | Active MEMBER/SENDER granted explicit operation; ORG_ADMIN not implicit content read
- agreement.read and party.read scope | Active MEMBER/SENDER granted explicit operation; ORG_ADMIN not implicit content read
- agreement.read on source and all traversed records | Active MEMBER/SENDER granted explicit operation; ORG_ADMIN not implicit content read
- agreement.set.create/manage and read all chosen records | Active MEMBER/SENDER granted explicit operation; ORG_ADMIN not implicit content read
- agreement.set.manage and share authority | Active MEMBER/SENDER granted explicit operation; ORG_ADMIN not implicit content read
- agreement.set.manage | Active MEMBER/SENDER granted explicit operation; ORG_ADMIN not implicit content read
- agreement.set.read + agreement.read on records | Active MEMBER/SENDER granted explicit operation; ORG_ADMIN not implicit content read

## Layout regions / components

AppShell > tabs Import, Parties, Relations, Sets; tree/list with selection, grant detail; import review modal.

## ASCII wireframe

```text

+ Agreements / Organize         [Import external]
| Import | Parties | Relations | Sets             |
| Agreement A       | Parties / relationship type |
|  ↳ Amendment B    | Selected record detail      |
| Set version       | Allowed grants               |
| Preview impact    | [Confirm import] [Grant]    |

```

## Data inventory

- {"field/DTO": "record, metadata, verificationSummary", "origin": "getAgreementRecord documented output; query state derived client-side only"}
- {"field/DTO": "ingestionJobId, state, items", "origin": "createAgreementIngestion documented output; query state derived client-side only"}
- {"field/DTO": "jobId, state, items", "origin": "getAgreementIngestion documented output; query state derived client-side only"}
- {"field/DTO": "jobId, state", "origin": "cancelAgreementIngestion documented output; query state derived client-side only"}
- {"field/DTO": "recordId, origin, recordState, documentVersionId, artifactId, envelopeId, pdfRevisionId, sha256, sourceLabel, ingestedAt", "origin": "confirmExternalAgreementImport documented output; query state derived client-side only"}
- {"field/DTO": "partyId, displayName, state", "origin": "createAgreementParty documented output; query state derived client-side only"}
- {"field/DTO": "items, nextCursor", "origin": "listAgreementParties documented output; query state derived client-side only"}
- {"field/DTO": "linkId, recordId, partyId, role", "origin": "linkAgreementParty documented output; query state derived client-side only"}
- {"field/DTO": "relationId, fromRecordId, toRecordId, kind", "origin": "createAgreementRelation documented output; query state derived client-side only"}
- {"field/DTO": "items, nextCursor", "origin": "listAgreementRelations documented output; query state derived client-side only"}
- {"field/DTO": "(no JSON response defined; render documented status only)", "origin": "revokeAgreementRelation documented output; query state derived client-side only"}
- {"field/DTO": "setVersionId, setKey, revision, status", "origin": "createAgreementSetVersion documented output; query state derived client-side only"}
- {"field/DTO": "items, nextCursor", "origin": "previewAgreementSet documented output; query state derived client-side only"}
- {"field/DTO": "grantId, scope", "origin": "grantAgreementSetView documented output; query state derived client-side only"}
- {"field/DTO": "(no JSON response defined; render documented status only)", "origin": "revokeAgreementSetView documented output; query state derived client-side only"}

## Browser API mapping — current S01 only
No mounted contract for this roadmap screen. Define minimal API at relevant slice; previous D04 candidates in historical snapshot.

## Interactions

- Start ingestion, monitor status; preview extracted metadata; confirmation explicitly identifies external import, not platform-created signing certificate.
- Add/select authorized party and explicit links; show relationship/hierarchy and revoke only authorized link.
- Build pinned set version, preview contents under ACL; grant/revoke view separately, no blanket workspace access.

## Form validation and state guards

- Imported record is provenance-labeled; avoid duplicate/invalid relationships and cycles as server rules permit.
- Set version and actual actor permissions confirmed; relation change cannot transfer trust or signature validity.

## States

- **loading:** Ingestion progress, list skeleton.
- **empty:** No agreement records/parties/sets; offer explicit import for eligible actor.
- **error:** Import failure or prohibited link shows safe error; duplicate/conflict refresh.
- **success:** Imported record/relationship/set grant receipt shown only when confirmed.
- **disabled:** Grant/confirm disabled without exact ACL/source state; P2 regions hidden if off.
- **conditional:** P1 import; P2 party relations and sets.

## Responsive behavior

Desktop tree plus table, tablet drawer; mobile accessible nested list; import preview stacked.

## Accessibility

Tree alternative flat list with depth labels; status text for external vs platform-signed; keyboard grant controls.

## Security surface

Per-record, version, relationship and set ACL; cannot infer inaccessible child count or party; external file provenance untrusted until verification.

## Review amendments / unresolved decisions

No screen-specific review override; shared D03 review/gates apply.

## Acceptance criteria (proposed, NOT_RUN)

- UIAC-S62-01: Imported agreement shows external provenance, not valid signature by default. — NOT_RUN

- UIAC-S62-02: Set preview cannot expose denied agreement data. — NOT_RUN

- UIAC-S62-03: Unauthorized relations/grants cannot be inferred from hidden item names. — NOT_RUN

## Source basis (static, observation, proposed)

- DocuSign Agreement Manager static product description — https://www.docusign.com/products/platform/agreement-manager
- DocuSign IAM static official product page — https://www.docusign.com/intelligent-agreement-management
- DocuSign CLM official static product description — https://www.docusign.com/products/clm
- D01 prior pinned KMAEdu screen specification (static, not re-tested): https://github.com/tgiap04/kmaedu/blob/4132ccb9266582526f23dfe48679f6f101e0c497/docs/screens/SCR008_LoginPage/spec.md ; methodology for per-screen contract only.
- D01–D03 static registry and screen spec, no live vendor UI or acceptance test; all layout proposals are independent TrustSign design.
- DOC 24 Dec 2026 verified official Agreement Manager excerpt: repository search by party/type/date, extracted obligations and due dates, dashboard; TrustSign record relationship/ACL semantics are proposed. https://www.docusign.com/products/platform/agreement-manager

## OPEN / scope notes

- No contract expiry or legal status inferred from relation.

No claim actual UI rendered or tested, no Stitch call. D04 design tokens [canonical JSON](../../system/design-tokens.json).
