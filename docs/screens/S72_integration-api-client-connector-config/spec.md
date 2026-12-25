# S72 — Integration/API client & connector config

> D05: UI pattern retained; only active S01 operation IDs in current OpenAPI are contract candidates. Future regions/endpoints are roadmap illustrations, not frozen implementation.

**Status:** D04 PROPOSED, NOT_RENDERED, not READY_FOR_IMPLEMENTATION. **Route:** /w/:workspaceId/settings/integrations. Frontend only, not API route.

**Actor:** Explicit connector configuration administrator and scoped developer-client manager

**Purpose:** Manage scoped connectors, verified mappings, webhook subscriptions and developer client registration/revocation; P3 experimental and disabled by default.

**Phase:** - P3

**Related features:** [F20-02](../../features/F20-02_tu-dong-hoa-hau-ky-tich-hop-webhook/technical-spec.md), [F22-05](../../features/F22-05_connector-connected-fields-extension-adapter-source-data-snaps/technical-spec.md), [F22-06](../../features/F22-06_scoped-agreement-apis-mcp-compatible-read-proposal-adapter/technical-spec.md)

**Related workflows:** [WF-27](../../flows/WF-27_automation-tuong-lai-m20.md), [WF-60](../../flows/WF-60_connector-api-invocation.md)

## Permissions and access boundary

- connector.client.manage | integration administrator
- connector.client.manage | integration administrator / owner
- connector.export | records/export operator
- connector.manage | integration administrator
- connector.mapping.manage | connector manager
- connector.mapping.publish | connector manager
- connector.read | authorized connector operator
- connector.use | member connector operator
- connector.webhook.manage | automation administrator
- connector.webhook.manage | automation/integration administrator

## Layout regions / components

AppShell > tablist Connectors, Mappings, Runs, Webhooks, API clients; state card and confirmation modal.

## ASCII wireframe

```text

+ Settings / Integrations                    [Register]
| Connectors | Mappings | Runs | Webhooks | Clients     |
| Config / status  | Scope / endpoint class             |
| Verify/activate  | Last safe run status               |
| Mapping version  | Explicit import/export             |
| Client scopes    | [Revoke] [Confirm]                 |
+ Secrets not shown; external data transfer warning       

```

## Data inventory

- {"field/DTO": "id, state", "origin": "registerConnectorConfig documented output; query state derived client-side only"}
- {"field/DTO": "id, state, stateVersion", "origin": "verifyConnectorConfig documented output; query state derived client-side only"}
- {"field/DTO": "id, state, stateVersion", "origin": "activateConnectorConfig documented output; query state derived client-side only"}
- {"field/DTO": "id, state, stateVersion", "origin": "revokeConnectorConfig documented output; query state derived client-side only"}
- {"field/DTO": "id, state, stateVersion", "origin": "createConnectorMapping documented output; query state derived client-side only"}
- {"field/DTO": "id, state, stateVersion", "origin": "publishConnectorMapping documented output; query state derived client-side only"}
- {"field/DTO": "runId, state", "origin": "requestConnectorImport documented output; query state derived client-side only"}
- {"field/DTO": "runId, state", "origin": "requestConnectorExport documented output; query state derived client-side only"}
- {"field/DTO": "id, state, operationKind, resultSnapshotId, errorCode", "origin": "getConnectorRun documented output; query state derived client-side only"}
- {"field/DTO": "id, state, stateVersion", "origin": "createWebhookSubscription documented output; query state derived client-side only"}
- {"field/DTO": "id, state, stateVersion", "origin": "disableWebhookSubscription documented output; query state derived client-side only"}
- {"field/DTO": "clientId, grantId, state", "origin": "registerScopedDeveloperClient documented output; query state derived client-side only"}
- {"field/DTO": "id, state, stateVersion", "origin": "revokeScopedDeveloperClient documented output; query state derived client-side only"}

## Browser API mapping — current S01 only
No mounted contract for this roadmap screen. Define minimal API at relevant slice; previous D04 candidates in historical snapshot.

## Interactions

- Register config via allowed provider type/settings and opaque secret reference if contract supports; verify then activate separate actions.
- Create mapping version and publish exact version; request scoped import/export only after explicit action and egress review; observe run status.
- Register/disable webhook subscription only supported events and config; no browser provider receipt/callback processing.
- Register scoped developer client with least privilege, revoke explicitly; no browser invocation of external machine client manifest/resource/proposal endpoints.

## Form validation and state guards

- P3 feature enabled + exact delegation and scope; permit only known config/mapping settings, no arbitrary network target.
- Secrets never logged/persisted/rendered except explicitly short-lived one-time credential contract if present; no invented rotate endpoint.

## States

- **loading:** Tabs skeleton and verification/run pending.
- **empty:** No known config/client selected; registration only if explicitly enabled/granted; no fabricated inventory.
- **error:** Verification failed/unsafe destination, denied scope, safe bounded error; no raw secret/provider body.
- **success:** Verified/active/revoked receipt or run result; not proof of real vendor certification.
- **disabled:** Disabled by default; activate disabled before verification; export requires explicit action; revoked config inaccessible.
- **conditional:** P3 all regions; machine APIs outside browser controls.

## Responsive behavior

Desktop tabbed settings and forms; mobile readonly scope/status, sensitive registration desktop or secure modal.

## Accessibility

Clear keyboard tab order and focus; scope badges text; confirmation explains effect and target.

## Security surface

Egress allowlist, scoped delegation, secret references, webhook authenticity server-side, no arbitrary SSRF, no callback UI, no grant of key/signing capabilities.

## Review amendments / unresolved decisions

- API-07 OPEN: separate OIDC callback, client/delegated auth and webhook signature realm; adapter disabled pending approval. UI-REV-05 connector/client inventory list absent; no invented listing.

## Acceptance criteria (proposed, NOT_RUN)

- UIAC-S72-01: Unverified config cannot activate. — NOT_RUN

- UIAC-S72-02: Revoked client cannot access resources and stale UI clears; no secret leakage. — NOT_RUN

- UIAC-S72-03: No provider callback or external machine manifest operation available as user browser action. — NOT_RUN

## Source basis (static, observation, proposed)

- DocuSign developer center, static — https://developers.docusign.com/
- DocuSign Workflow Builder static product description — https://www.docusign.com/products/platform/workflow-builder
- DocuSign IAM static official product page — https://www.docusign.com/intelligent-agreement-management
- D01 prior pinned KMAEdu screen specification (static, not re-tested): https://github.com/tgiap04/kmaedu/blob/4132ccb9266582526f23dfe48679f6f101e0c497/docs/screens/SCR008_LoginPage/spec.md ; methodology for per-screen contract only.
- D01–D03 static registry and screen spec, no live vendor UI or acceptance test; all layout proposals are independent TrustSign design.
- DOC 24 Dec 2026 verified official Workflow Builder product excerpt: no-code intake, routing, document generation, management and integration. Vendor agent autonomy is explicitly not copied. https://www.docusign.com/products/platform/workflow-builder

## OPEN / scope notes

- No list connector/client inventory operations confirmed; known IDs only until contract added. Provider integration feasibility untested, no vendor service claim.

No claim actual UI rendered or tested, no Stitch call. D04 design tokens [canonical JSON](../../system/design-tokens.json).
