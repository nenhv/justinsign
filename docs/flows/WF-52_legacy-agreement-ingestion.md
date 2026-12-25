# WF-52 — Legacy agreement ingestion

> D05: business workflow retained. Future physical API/table names, if shown, are historical examples; freeze contracts only at slice activation.

**Feature links:** [F17-04](../features/F17-04_import-hop-dong-da-thuc-hien-tu-ben-ngoai-duplicate-ingestion/technical-spec.md)

**Business workflow:**

| WF-52 Legacy agreement ingestion | agreement.import owner selects file/batch | quarantine/hash/dedup scoped → original bytes store/external record → verify if appropriate → extraction optional; partial failure/retry, no internal signing claim |

For transition/state guard, trust boundary and durable consistency see [state design](../system/states.md), [architecture](../system/architecture-detail.md), [canonical business rules](../system/business-rules.md). Do not assume physical API or enum yet.

## D04 related UI (proposed)
- [S11 Kho tài liệu](../screens/S11_kho-tai-lieu/spec.md) — /w/:workspaceId/documents
- [S62 Import/party/hierarchy/sets](../screens/S62_import-party-hierarchy-sets/spec.md) — /w/:workspaceId/agreements/organization
Backend is authoritative; UI labels follow state guard; no direct key action or AI sensitive action.
