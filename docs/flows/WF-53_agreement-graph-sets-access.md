# WF-53 — Agreement graph/sets access

> D05: business workflow retained. Future physical API/table names, if shown, are historical examples; freeze contracts only at slice activation.

**Feature links:** [F17-05](../features/F17-05_party-registry-agreement-hierarchies/technical-spec.md), [F17-06](../features/F17-06_agreement-sets-smart-filters-va-quyen-chia-se-theo-pham-vi/technical-spec.md)

**Business workflow:**

| WF-53 Agreement graph/sets access | scoped manage, user selection | relation/filter/set draft→validate nodes and permissions→publish/freeze version/share authorized; ACL revocation immediate/zero leak, no automatic effective legal interpretation |

For transition/state guard, trust boundary and durable consistency see [state design](../system/states.md), [architecture](../system/architecture-detail.md), [canonical business rules](../system/business-rules.md). Do not assume physical API or enum yet.

## D04 related UI (proposed)
- [S31 Agreement inventory/detail](../screens/S31_agreement-inventory-detail/spec.md) — /w/:workspaceId/agreements
- [S62 Import/party/hierarchy/sets](../screens/S62_import-party-hierarchy-sets/spec.md) — /w/:workspaceId/agreements/organization
Backend is authoritative; UI labels follow state guard; no direct key action or AI sensitive action.
