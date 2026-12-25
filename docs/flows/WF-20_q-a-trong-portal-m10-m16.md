# WF-20 — Q&A trong portal / M10,M16

> D05: business workflow retained. Future physical API/table names, if shown, are historical examples; freeze contracts only at slice activation.

**Feature links:** [F15-03](../features/F15-03_tom-tat-phan-loai-trich-xuat-co-xac-nhan/technical-spec.md), [F16-02](../features/F16-02_ai-trong-signing-portal/technical-spec.md)

## Business workflow — S08 assigned signing preview (P0)
**Trigger:** authenticated RECIPIENT account, own active invite grant/session, eligible assignment/item/route, recipient AI policy enabled. Invitation link alone or anonymous GUEST never suffices.
1. Core resolves exact portal display source: assigned committed revision head OR own active READY prepared preview explicitly rendered, matching current authoritative base head. Check expected whole SHA-256 (not signing ByteRange digest); worker/model cannot generate a preview or read arbitrary document IDs.
2. If unsaved field overlay differs from displayed bytes then disable AI even if file hash unchanged. Resolve a new current scope only after legitimate display bytes are committed/authorized.
3. Run same bounded local parse/rank/model pipeline as WF-19 using assigned source only. Separate ephemeral Q&A; no repo/source owner conversation, no metadata review rights. Hosted real content unavailable; no silent fallback.
4. Buffer full candidate output and validate citations against exact allowed source, recheck session/assignment/route/policy/hash before returning and each citation/data access. No partial content streaming, only progress.
5. On any assignment/revision/field overlay/session change, disable and clear prior answer/context/cites; stale banner contains no old text. Discard late outputs. Revoked grants cannot fetch result or citation.
6. User signs separately via normal consent, fresh step-up and authorization flow. “Sign for me” in question is data only; no signing/mail/ACL action from AI. AI down remains non-blocking.
**Outcome:** scoped read-only answer or safe insufficient/stale/unavailable; no state writes outside AI derivatives. No persistent recipient conversation. Reviewer/CC privileges not implicitly granted.
**Evidence:** P08 PG-AI-04/06/07/14 and AI-N03/04/06/08/09/15/19; verify wrong item, invitation-only denial, out-of-turn denial, signer swap/overlay change, same version/different actual preview and independent valid sign.

For transition/state guard, trust boundary and durable consistency see [state design](../system/states.md), [architecture](../system/architecture-detail.md), [canonical business rules](../system/business-rules.md). Do not assume physical API or enum yet.

## D04 related UI (proposed)
- [S12 Chi tiết Document](../screens/S12_chi-tiet-document/spec.md) — /w/:workspaceId/documents/:documentId
- [S23 Signing/approval portal](../screens/S23_signing-approval-portal/spec.md) — /sign/:assignmentId/review
- [S30 AI assistant](../screens/S30_ai-assistant/spec.md) — /w/:workspaceId/ai
Backend is authoritative; UI labels follow state guard; no direct key action or AI sensitive action.
