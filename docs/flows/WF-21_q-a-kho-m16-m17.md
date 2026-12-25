# WF-21 — Q&A kho / M16,M17

> D05: business workflow retained. Future physical API/table names, if shown, are historical examples; freeze contracts only at slice activation.

**Feature links:** [F16-03](../features/F16-03_tim-kiem-ngu-nghia-tren-kho-duoc-phep/technical-spec.md), [F16-04](../features/F16-04_hoi-dap-nhieu-tai-lieu/technical-spec.md), [F17-01](../features/F17-01_kho-hop-dong-hoan-tat-va-metadata/technical-spec.md)

## Business workflow — P2 repository search and multi-document Q&A (S09)
**Trigger:** authorized active member has live read on every selected M05 document/version (and Agreement record ACL if accessed via M17), operation-specific AI capability and approved local policy. ai.search for discovery, ai.ask for explicitly selected multi-doc Q&A; no M17 or semantic search prerequisite for explicit finite M05 selection. Recipient-only grant does not grant repository access.
1. Core resolves finite authorized set of exact document/version/final artifact refs according to chosen scope; materialize ACL set before ranking, never global ANN and filter afterward. Denied selection reveals no title, hit count, snippet or source.
2. Build/reuse only allowed exact-scope indexes, independently verify immutable source identity and current provenance. Constrain retrieval to allowed set and budget; semantic/hybrid optional only after measured need, with keyword fallback clearly labelled (semantic acceptance requires actual semantic behavior, not just keyword hits).
3. Search branch returns scoped ranked results/snippets only (no LLM required). Q&A branch generates locally with source IDs, per-claim citations; conflicts cite all relevant passages, unknown abstains. Model not source of authority for workflow status or agreement facts.
4. Validate complete response and all citations; recheck each source ACL/policy/version before render. If any source lost, reject entire answer without identifying unauthorized source; rerun reduced scope only explicitly, never silently use stale cache.
5. Return authorized results/filters/cite links; read/click repeats ACL. No model-driven reminder, ACL, signature or email. No shared cross-tenant cache.
**Outcome:** read-only search/Q&A with provenance. P2, not needed to deliver one-document S08. Test tenant isolation with equal-looking documents, revoke during generation and hidden counts/citations.

For transition/state guard, trust boundary and durable consistency see [state design](../system/states.md), [architecture](../system/architecture-detail.md), [canonical business rules](../system/business-rules.md). Do not assume physical API or enum yet.

## D04 related UI (proposed)
- [S11 Kho tài liệu](../screens/S11_kho-tai-lieu/spec.md) — /w/:workspaceId/documents
- [S30 AI assistant](../screens/S30_ai-assistant/spec.md) — /w/:workspaceId/ai
- [S31 Agreement inventory/detail](../screens/S31_agreement-inventory-detail/spec.md) — /w/:workspaceId/agreements
Backend is authoritative; UI labels follow state guard; no direct key action or AI sensitive action.
