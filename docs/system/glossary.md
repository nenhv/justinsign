# Glossary — TrustSign
| Term | Exact meaning / distinction |
|---|---|
| User / account | Account-global principal; verified email indicates mailbox control, not identity or signing intent. |
| Workspace / membership | Resource tenancy; personal owner atomically bootstrapped after proof; organization role separately granted. |
| ACL / assignment | Resource ACL via membership for workspace; external recipient assignment narrowly permits exact item/version, not library or org membership. |
| Document | Logical library record, mutable head pointer only. |
| DocumentVersion | Immutable source bytes and digest; never rewritten by envelope. |
| Envelope | Business request, draft editable until SEND; terminal never resurrected. |
| EnvelopeSnapshot / Item | Frozen manifest including pinned source, fields/roles/routing, independent R0. |
| R0 / PDFRevision | Envelope-specific as-sent PDF and immutable incremental append chain; prepared artifact is not committed revision. |
| Consent / authorization | Affirmative review of exact prepared artifact plus fresh step-up; distinct one-use cryptographic authorization grant. |
| SignJob / candidate | Fenced external operation and privately staged output; not public signature/revision until verified commit. |
| Certificate / key ref | Account-global internal CA cert matching exact nonexportable OpenBao key version; not implicit legal identity claim. |
| Verify report | File + independently curated trust pack; math, allowed revisions, current trust/status and historical trusted time separate. |
| Evidence manifest | Digest-bound immutable provenance at verified completion, distinct from transport/audit logs. |
| Outbox / delivery intent / attempt | Durable event fact, typed dispatch queue, fenced provider attempt. SMTP accepted ≠ delivered or signed. |
| AnalysisArtifact / citation | Exact authorized source + parser/policy binding; server validates evidence/page/span; no AI write/privilege. |
| ReviewDecision | Human confirmation attached to immutable M15 candidate; model output not a business fact. |
| Phase P0–P3 / slice S01–S09 | Roadmap priority vs implementation order; not implemented state. |
| AC / PoC | Stable requirement test vs isolated proof for risky contract. Neither means PASS without runtime observation. |
