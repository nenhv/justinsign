# S45 — Service status

> D05: UI pattern retained; only active S01 operation IDs in current OpenAPI are contract candidates. Future regions/endpoints are roadmap illustrations, not frozen implementation.

**Status:** D04 PROPOSED, NOT_RENDERED, not READY_FOR_IMPLEMENTATION. **Route:** /status. Frontend only, not API route.

**Actor:** Public visitor; separate authorized publication path for incident administrator

**Purpose:** Provide curated service status and published incidents without infrastructure disclosure or warranty.

**Phase:** - P2

**Related features:** [F19-06](../../features/F19-06_trang-trang-thai-cong-khai-va-thong-bao-su-co/technical-spec.md)

**Related workflows:** [WF-25](../../flows/WF-25_quan-tri-toi-thieu-m19.md), [WF-26](../../flows/WF-26_notification-nhac-m18.md)

## Permissions and access boundary

- public.status.read | Visitor

## Layout regions / components

Public app shell > status summary, component list, as-of timestamp, incident history; no tenant sidebar.

## ASCII wireframe

```text

+ TrustSign / Service status               [Refresh]
| As of: [timestamp] | Summary not an SLA             |
| Component A       | UP / DEGRADED / DOWN / UNKNOWN  |
| Component B       | status + observation time       |
| Published incidents | status + summary              |
+ Help / Return to sign in                             

```

## Data inventory

- {"field/DTO": "asOf, components, incidents", "origin": "getPublicServiceStatus documented output; query state derived client-side only"}

## Browser API mapping — current S01 only
No mounted contract for this roadmap screen. Define minimal API at relevant slice; previous D04 candidates in historical snapshot.

## Interactions

- Load curated status; calculate display summary only from returned components; refresh safely.
- Display incidents with returned status, title and summary; show unknown for stale or unavailable report; no private service details.

## Form validation and state guards

- Only documented status enum; no synthetic uptime/SLA; timestamp meaningful and stale is not green.

## States

- **loading:** Status skeleton, no reassuring green until response.
- **empty:** No incidents published; do not infer absence of outages.
- **error:** Unavailable or rate-limited; display UNKNOWN + retry guidance.
- **success:** Curated status and asOf rendered.
- **disabled:** Refresh briefly disabled while request pending/rate-limited.
- **conditional:** Public P2 availability; incident publication restricted to separate administrator route.

## Responsive behavior

Mobile first vertical cards and labels; desktop component table.

## Accessibility

Text and icon accompany color; timestamp readable; status changes announced politely, no constant flashing.

## Security surface

No tenant identifiers, raw metrics, stack traces, secrets or internal health endpoints.

## Review amendments / unresolved decisions

No screen-specific review override; shared D03 review/gates apply.

## Acceptance criteria (proposed, NOT_RUN)

- UIAC-S45-01: Unknown component rendered gray/text unknown not green. — NOT_RUN

- UIAC-S45-02: Public screen never exposes publishing controls. — NOT_RUN

- UIAC-S45-03: Unavailable response cannot show stale all-up without explicit stale warning. — NOT_RUN

## Source basis (static, observation, proposed)

- Public service status is a TrustSign proposal grounded in D03 contract, not vendor appearance.
- D01 prior pinned KMAEdu screen specification (static, not re-tested): https://github.com/tgiap04/kmaedu/blob/4132ccb9266582526f23dfe48679f6f101e0c497/docs/screens/SCR008_LoginPage/spec.md ; methodology for per-screen contract only.
- D01–D03 static registry and screen spec, no live vendor UI or acceptance test; all layout proposals are independent TrustSign design.

## OPEN / scope notes

- publishPublicIncident belongs to authorized admin UI; no direct browser public mutation.

No claim actual UI rendered or tested, no Stitch call. D04 design tokens [canonical JSON](../../system/design-tokens.json).
