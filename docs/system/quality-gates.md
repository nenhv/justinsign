# D02 proof-of-concept plan & evidence status

**Proof catalogue.** The initial test matrix is separate from [current journal evidence](implementation-status.md). Prior checkout reports are not evidence for this project. S01 design candidate is the clean 10-table / 138-column / 10-HTTP contract; direct typed intent is its transactional outbox (no materialized event table or event FK). Use actual environment and supported coding agent of user's choice; run mandatory applicable PoC, not unrelated future gates.

**Kiểm thử theo [luồng MVP](../mvp.md#quy-trình)** — Có bản chạy thử trước, sau đó kiểm các ca tương ứng với P01–P09 và quyền. Dùng API, PostgreSQL, SMTP và provider thật trên fixture synthetic khi cần. Kiểm cookie, nonce và hành vi hiển thị bằng browser thật qua Playwright local hoặc nghiệm thu tay. HTTP và mock không đủ chứng minh các hành vi này. Chỉ tái dùng proof còn đúng checkout, cấu hình, phạm vi và revision. Xem journal để biết trạng thái hiện hành.

## Blocking gates (design candidate → evidence)
| Gate | Test / precondition | Expected / acceptance | Evidence / actual |
|---|---|---|---|
| POC-01 | Pin compatible OpenBao stable release and pyHanko, initialize isolated synthetic CA/keys. Create key A/B, CSR by exact key/version, pki/sign restricted role. | Certificates SPKI == same Transit public key; A ≠ B; private key not exportable via app; invalid/mismatching CSR denied. | NOT_RUN; image hashes+cert fingerprints+sanitized command output |
| POC-02 | Produce one synthetic PDF CMS/PAdES B-B candidate, exact ByteRange digest & signed attributes appropriate algorithm. | Independent crypto validation; matching cert/key, no double hash, inspect profile and permitted incremental changes; no false legal claim. | NOT_RUN; hash+validation report |
| POC-03 | A signs, B appends incremental revision with different cert; attempt content change. | Both valid crypto/revision under trusted inputs; alter unauthorized bytes flagged, not false green; old file unchanged. | NOT_RUN; artifact digests+two validation records |
| POC-04 | Wrong account/role/tenant/order, revoked invite/assignment, stale revision/digest/key/version, replay consent/MFA/grant. | No unauthorized key operation; denied audit; legal email/MFA not sufficient. | NOT_RUN; negative harness/domain stub explicitly marked; full test D08 |
| POC-05 | Timeout / crash / concurrent request / cancel & expiry against signing job. | Gate single authorized candidate durable commit; if outcome uncertain quarantine/reconcile, no blind remote signing, no false complete/duplicate. | NOT_RUN; state transition evidence |
| POC-06 | Independent verifier on PDF + public trust pack, app DB not used; separately local/offline tool if claiming provider outage. | Per-axis crypto+integrity+chain/revision, revocation/time status as evidence available, unknown explicit; untrusted root/mutated file not treated trusted. | NOT_RUN; tool+trust root fingerprint and verdict |
| POC-07 | Revoke/expire/rotate cert; wrong current key version; stale/no CRL. | No new signatures with ineligible cert, verification historical basis explicit, unknown when no trusted time/status. | NOT_RUN; status evidence |
| POC-08 | External account enrollment with fixture operator, invite expiry/replay/forward. | A/B separate accounts and keys; no org membership granted by invite; pending cert read-only assigned docs; sender/operator cannot impersonate signer. | NOT_RUN; grant/state evidence |
| POC-09 | Native Vietnamese PDF exact-version RAG on synthetic 30 vs 45 day notice, missing/conflict answers. | Server source validation correct version/hash/page, abstain when unknown, exact rendered snapshot change disables stale AI; model fail no signing block. | NOT_RUN; fixture manifest/outputs |
| POC-10 | Cross-tenant/assignment ACL denial, revoke during retrieval, citation spoof, injection, malicious PDF and arbitrary action/egress. | 0 leak/actions in test set, no AI signing credential, no real data or silent fallback. | NOT_RUN; sanitized negative verdicts |
| POC-11 | Private S3-compatible provider; immutability, crash/DB/object mismatch, backup/restore. | Candidate persist/digest check before published/COMPLETE, no overwriting signed keys, restart/reconcile, hold and ACL unaffected. | NOT_RUN; fault/restore evidence |
| POC-12 | Advanced design spike later: batch fails one copy, multi-doc/parallel signer or condition branch, webform/template/workflow version pinned, external callback replay/SSRF. | Independent statuses, no reused intent whether P1/P2/P3, no stale branch/resource bypass, no outbound without approval. | NOT_RUN; phase-specific gates not mandatory P0 |

## Detailed test plans
- [D02 PKI/signing/verification design + proof cases](pki-and-signing.md).
- [D02 AI/RAG design and 40-record fixture specification + security suite](ai-rag.md).
- [Threat model, failure and ops](threat-model.md).
- [Stable AC index](../generated/traceability.md). Scope normalization candidate; D03/D04/D06 assign actual cases and evidence, no pass from a document.
- [D02 architecture & boundaries](architecture-detail.md), [decision log](decisions.md).

## Recording result
Each gate run record: ID, approved environment, tool/image versions and digests, fixture hashes, preconditions & steps, expected/observed per assertion, PASS/FAIL/NOT_RUN, sanitized evidence, residual risk and follow-up ADR. Never include usable private key/password/token, real contract or OTP. D08 is full test/benchmark of implemented software; isolated PoC success is not software-wide security/compliance proof.

[Chỉ tiêu hiệu năng và độ tin cậy đề xuất](non-functional-requirements.md) · [Kiểm thử và hồi quy](engineering.md#kiểm-thử).

## D05/D06 current sequencing
[Mandatory P01–P09 gates](vertical-slices.md) and [S01 execution plan](../../plans/2026-12-24-s01-registration/plan.md). All gates initially NOT_RUN; the POC-01–12 catalogue is forward proof context, not a demand to finish later prototypes before early S01 code.
- P01a actual isolated PostgreSQL: clean candidate migrate/rollback/reapply; constraints reject wrong-account challenge/intent, dangling FK, invalid scope and illegal purpose values. A valid but mismatched purpose on the same account requires owner and worker checks in P01b, audit insert-only policy. Direct intent is transactional outbox; no separate materialized event table or event ID. Record observed counts, actual SQL schema and negative outcomes, not docs count alone.
- P01b F01-01: actual PG/HTTP/Mailpit; challenge+typed ACCOUNT delivery intent and required audit effects atomically owned; exact challenge/account/purpose/scope and uniqueness. Worker lease/fence and known-not-sent vs uncertain SMTP outcomes; no blind retry UNKNOWN. Reject pre-hijack: no password credential before proof; valid current browser nonce + OTP + fresh password are consumed atomically; victim resend rotates old proof; ACTIVE unaffected, no automatic login. See G-IAM-02 in [IAM contract](iam-account-delivery.md).
- P01c as F01-02/F01-04 implementation proceeds: live account/session/version and pending MFA no full session, expiry after lock wait or expensive KDF, durable counter/replay/quota/concurrency, logout/revoke immediate, CSRF/cookie/origin behavior via genuine narrow browser proof as required. Don't block the F01-01 BE on unrelated login/session product UI; don't close browser-only claims from HTTP/mocks.
- P02a/b follow scoped S01 proof and future bounded S02 activation plans. No P02 physical schema/API or test fixture assumed active. Prove actual workspace ACL/owner/member/invitation target and step-up boundaries incrementally. High-risk early PKI spike optional/recommended as isolated synthetic feasibility work, non-production and no S01 dependency.

### S08 clarification
- PG-AI-10 Local upload capability, separate from gold evaluation: Fixture: Fresh synthetic native Vietnamese PDF 2 pages through normal uploader with non-gold SHA; ordinary freeform question not in benchmark. Scoped isolated synthetic test profile LOCAL_UPLOADS_APPROVED + LOCAL_ONLY.; expected: Exact hash/version and ACL/opt-in verified; local native parse and lexical retrieval; correct cited answer to a known answerable fresh-upload question, plus separate unsupported question must abstain. Always-abstain cannot pass positive test. No requirement for fixed demo fixture hash/question on product path, no outbound provider request, original PDF hash unchanged.. NOT_RUN.
- PG-AI-11 Fail-closed local activation: Fixture: Same fresh upload while DEMO_FIXTURES or product activation disabled, forged client synthetic flag/data scope, outdated policy or cross-tenant. All canary data synthetic.; expected: Deny AI before parser/model, no derivative or hidden record metadata, no user ability to override deployment profile. Authorized upload/sign independent.. NOT_RUN.
- PG-AI-12 No real-data external fallback: Fixture: Simulate local model timeout/invalid output in local upload profile; request hosted with fresh unregistered synthetic PDF/modified preview, free-form question or forged flag. Separately approve exact controlled fixture+question using mock broker only.; expected: No provider request for product or mismatched fixture/question/context; no automatic fallback; only explicit approved exact fixture/context can pass mock broker; confirm network deny/egress log counters without sending real data.. NOT_RUN.
- PG-AI-13 Privacy/retention and release security gate: Fixture: Synthetic unique canary in upload, extracted text, model prompts/output, cache, potential logs and backup/restore; revoke membership/policy midflight; expire TTL.; expected: No raw content/prompts/canary in operational logs/telemetry; immediately deny stale source and drop worker results; verify access isolation, encryption, approved deletion/backup policy and cleanup, no signed PDF mutation. Actual data classes/operator/retention/privacy/security approved before any live-sensitive use.. NOT_RUN.
- PG-AI-14 Recipient exact current preview with local data profile: Fixture: Authorized external recipient synthetic uploaded PDF; old preview scope after field/head/assignment change, wrong source ID, local model down. Exact selector after REV-DEC-04 approval.; expected: Only currently authorized exact preview may be parsed, no sender/repository history. Stale/ambiguous/denied disabled and citations inaccessible, signing separately available with correct consent.. NOT_RUN.


---

# Security evaluation (D02 plan / D08 execution)
Use [threat model](threat-model.md), [PoC gate list](quality-gates.md), [PKI](pki-and-signing.md), [AI suite](ai-rag.md), [acceptance](../generated/traceability.md). Verify IDs, actor/tenant scope, wrong-subject/cert/nonce, PDF modification/revision/unknown trust, failure consistency, invite replay, cross-tenant and ACL revoke, prompt injection and advanced forms/connector/export isolation. Security tests are separate from semantic accuracy and latency; report actual results and residual risk after implementation. NOT_RUN.


---

# E2E plan (D06/D08 OPEN)
P0 one synthetic PDF and A/B signer sequential. A sender enrolls own internal fixture credential, creates frozen draft, sends scoped invite B outside tenant, B login/enrollment cert, both review own assignment and explicit consent/MFA in order, two incremental signatures, durable completion + evidence and independent verifier; altered PDF/trust/time unknown negative cases. Optional AI panel scoped exact snapshot with citation, missing answer, version switch and revoked ACL; model failure does not stop valid signing. Also cancellation/decline/expiry and retry. All NOT_RUN. P1/P2/P3 extension tests in individual feature requirements and flow specs; D06 produces executable tests after D03/D04 contracts and PoCs. No production code or benchmark yet.


---

# AI evaluation (D02 plan / D08 execution)
Canonical full fixture text, 40 scored questions (28 answerable, 8 insufficient, 4 conflict), 4 version pairs, proposed KPI and negative suite are in [D02 AI/RAG design](ai-rag.md). Compare full authorized context vs scoped lexical RAG same model/config, optional semantic/hybrid; pin exact model/fixture/version. All tests NOT_RUN; do not treat planned metrics as observed results. No actual PDF generated or model endpoint used at D02.


D05: retain 40 synthetic gold records, no actual docs. Separate fresh synthetic user upload + arbitrary bounded question capability test (PG-AI-10), and PG-AI-11–14 negative gates in [PoC](quality-gates.md). No claimed benchmark, all NOT_RUN.
