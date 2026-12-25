# D02 — PKI, Signature Authorization, PAdES và Independent Verification

**A02-02/04/05/06/09 | DESIGN CANDIDATE — PoC NOT_RUN.** User đã chốt không blockchain, external account + fixture identity do operator duyệt, khóa Transit riêng, AI read-only. Không tuyên bố GVHD hay pháp lý duyệt, HSM/QES/LTV hoặc kết quả chạy. Không code/deploy/download service. D03 mới chốt schema/API.

## 1. Trust model, phạm vi

P0 một PDF, hai signer A/B tuần tự, cert/key riêng, B ngoài tổ chức A. Independent verifier chỉ đọc PDF + public trust pack không App DB. PAdES-B-B candidate; TSA/LTV sau. P1/P2 multi-doc, parallel routing, templates/bulk/forms/AI và integration vẫn phải dùng cùng evidence, immutable intent và per-person key. Threats: link theft, A ký B, sender sửa sau SEND, stale digest/revision, replay, concurrency/crash, privileged misuse, CA compromise, PDF shadow modification, fake trust root, cert revoked/stale CRL. Root/OS/secret-store admin, operator/broker/gateway là trust boundary; compromise có thể lạm dụng keys. Không tuyên bố signer sole control, trustless, legal nonrepudiation.

```mermaid
flowchart LR
 U[Account and session] --> A[App Auth and Authorization]
 O[Manual PKI operator] --> E[Enrollment]
 E --> P[Provisioner]
 P --> T[OpenBao Transit per-person]
 P --> I[OpenBao PKI intermediate]
 R[Offline demo root] -. signs intermediate CSR .-> I
 I --> S[Public trust chain and CRL]
 A --> G[Signing gateway]
 G --> J[Scoped capability broker]
 J --> T
 G --> W[PDF CMS worker]
 W --> C[(Private staged candidates)]
 C --> V[Independent verifier]
 S --> V
 V --> A
 C --> D[(Immutable revision store)]
 A --> D
 Q[AI read-only] --> A
 H[Public verifier uploaded PDF] --> V
```

| Actor/service | Phạm vi | Deny |
|---|---|---|
| Signer | account session; assigned recipient read/fill/confirm; request own cert | Transit tokens, generic key/hash, ký hộ |
| Sender/ORG_ADMIN | draft/route/status/cancel đúng trạng thái | issue/sign thay, auto identity approval |
| PKI_OPERATOR | duyệt fixture, revoke request, reason/audit | self-approve, sign, mặc định đọc tenant docs |
| Provisioner | approved enrollment, create/read key, CSR/version, sign CSR by constrained role | generic sign/export/backup/root or arbitrary CA issue |
| Revocation worker | approved serial revoke, public status/CRL | issue/sign |
| Security config operator | offline root/intermediate ceremony + restricted role/policy | root credential cho runtime |
| Auth | principal/session/MFA/assignment, record exact intent | trực tiếp Transit sign |
| Capability broker | scoped key token only consumed intent | edit policy/mint arbitrary role |
| Signing gateway/W | exact prepared input, constrained single key op, staged output | generic public signing API, batch input, export/import/rotate |
| Verifier/AI/notification | public trust/scoped input read only; no signing creds | issue/grant/route mutation/sign |
| System admin | ops health/disable account authorized | default raw doc access/sign |

G và W share one isolated signing process for P0; capability broker is a small internal restricted-credential unit, not a separate service required today. Provision/revoke are scoped lifecycle jobs, not mandatory microservices or separate deployment orchestration; preserve distinct credentials/roles. Core exclusively owns canonical PostgreSQL workflow/authorization/commit commands and provides narrow job/blob access to signing worker; no shared DB credential or direct writes from worker. V process độc lập App DB/issuer và signing creds, private candidate scoped per job, public V chỉ PDF người dùng upload không lookup staged doc. Service identity separate, TLS/private network, root token/unseal shares không trong env DB/app/logs. Seal/unavailable => block issue/sign; verification có thể trả unknown nếu trust pack thiếu/freshness bất hợp lệ.

## 2. A02-04 — Account, identity và certificate

Sender gán recipient email, invite random >=256-bit opaque CSPRNG, chỉ lưu digest, expiry/revoke, GET email scanner không consume; POST authenticated redemption + CSRF, đúng verified email account. Bind immutable recipient ID + principal + session/scope assignment. B không thành A membership; read assigned snapshot nếu hợp lệ trước cert, không ký. Wrong-account POST rejects without consuming token. Consumed action invite cannot later grant final file; at completion a fresh authenticated terminal readonly receipt may be issued only if exact assigned item remains permitted, with expiry and live revoke checks, never new signing permission. Resend invalidate old token. No log URL token/referrer leaks, reject wrong caller/expired/replay/out-of-order. User mới tạo account riêng, verify email, request identity fixture minimal. PKI_OPERATOR độc lập duyệt synthetic fixtures, approve/reject reason, actor, timestamp/policy version; không auto-issue khi email OTP, không self-approve, không CCCD/PII thật. Fresh account reauth+TOTP candidate at signing (challenge one-use bound intent) khác email verification và identity proof, không reset/recovery bypass.

CA internal demo root offline ký issuing intermediate CSR một lần; root key không runtime, intermediate giữ private CA key trong OpenBao PKI internal. RSA3072 SHA256 root/intermediate candidate, root 5y, issuer 1y; leaf RSA2048 SHA256, TTL=90d/max90d cap by issuer; short TTL for tests. Root CA=true pathLen1, intermediate CA=true pathLen0, leaf CA=false, KU DigitalSignature+ContentCommitment, no CA/TLS defaults/KeyEncipherment, EKU absent candidate, policy-specific document trust; actual KU/EKU/profile test before deployment. Subject approved fixture ID/display minimal. No CSR/SAN values from client. Separately distribute/pin root SHA256 fingerprint via trusted channel, don't auto-trust embedded root.

Candidate OpenBao **v2.7.4** [release](https://github.com/openbao/openbao/releases/tag/v2.7.4) observed latest includes policy/path/parameter security fixes; current official [Transit API 2.7.x](https://openbao.org/docs/api/secret/transit/) and [PKI API 2.7.x](https://openbao.org/docs/api/secret/pki/) verified endpoints; historical 2.5.x not deployment pin. Actual image digest/version/advisories require PoC.

```mermaid
sequenceDiagram
 participant U as Outside B
 participant A as Enrollment App
 participant O as PKI_OPERATOR
 participant P as Provisioner
 participant T as Transit
 participant I as PKI issuer
 U->>A: Verified account + invite redemption
 U->>A: Request fixture identity review
 O->>A: Approve fixture subject
 A->>P: Approved enrollment request id
 P->>T: Create non-exportable per-person key / read public version
 P->>T: CSR exact key version
 P->>I: Sign CSR against pinned role
 I-->>P: Cert/serial/public chain
 P->>P: Check CSR signature & SPKI equality, profile & chain
 P-->>A: Bind immutable cert/key mapping, ACTIVE
 A-->>U: Show demo cert status, not private key
```

| Internal provider operation | Candidate invariant |
|---|---|
| POST /transit/keys/:name | type rsa-2048; derived=false, exportable=false, allow_plaintext_backup=false, auto_rotate disabled; server-generated opaque keyRef per person + generation. Readback profile. No user arbitrary key import/config/export/backup. |
| GET /transit/keys/:name | read exact public version and hash DER SPKI SHA256; never implicitly latest |
| POST /transit/keys/:name/csr | explicit version; empty CSR if trusted CN applied by PKI role or controlled template service; verify CSR signature and SPKI same key. |
| POST /pki/sign/:role | role pins issuer; CSR PEM + trusted approved subject, TTL. **Never /pki/issue** (creates different private key); deny root/intermediate sign, sign-verbatim and path-override. Candidate use_csr_common_name=false/use_csr_sans=false; constrained subject, no arbitrary SAN; KU DigitalSignature/ContentCommitment (PoC spelling/profile) and no_store=false for serial revoke. Check actual leaf chain, issuer, validity, subject/SPKI equality and KU/BC. |
| Public metadata | persist immutable cert DER+chain, issuer+serial, fingerprint+SPKI hash, keyRef/version, subject/policy and status. Optional /transit/keys/:name/set-certificate overwrites version chain; app immutable history retained instead. No private key stored in DB. |
| POST /pki/revoke | privileged exact mapped serial only after approved request; check CA result and fresh issuer signed CRL; docs state successful revoke rotates CRL, verify actual before confirm. Local block immediately at request, CA pending until confirmed; no revoke-with-private-key. |

Provisioning idempotency: allocate enrollment request ID/keyRef before side effect, read existing exact key on uncertain create. CA sign lost response could yield multiple certs, not exactly once; record attempt, quarantine unknown, reconcile CA records/revoke redundant known certs and choose one verified; no automatic reissue blindly. Lifecycle ENROLL_REQUESTED→IDENTITY_APPROVED/REJECTED→PROVISION_PENDING→ACTIVE/QUARANTINED; ACTIVE→BLOCKED→REVOCATION_PENDING→REVOKED, or EXPIRED/SUPERSEDED. New generation/version needs new cert and mapping, invalidate previous intents; preserve archived metadata; local disabled status and X.509 actual status distinct. No auto rotation with old cert. Fail closed sealed/status unavailable. No root/unseal export via App DB; root account strictly separation of duties, privileged compromise residual.

## 3. A02-05 — Signature Authorization (F10-03, F12-01)

Server-side immutable review/consent facts + separately one-use SignatureAuthorization (the sign intent), distinct durable signing job/attempt and output evidence. These are semantic lifecycles, not a decision to create one table per word; keep authorization, job and evidence separations until proof. browser receives opaque interaction ID not raw provider token, never supply arbitrary hash/key. Fields conceptual D03:
- intentId/attemptId, challengeId, nonce >=128b CSPRNG, issuedAt/expiresAt (candidate 120s fresh consent), consumedAt/state, policyVersion, correlation.
- actor account/session ID+epoch, actual fresh TOTP challenge + one-use marker and timestamp, workspace/recipient/assignment, route/epoch, action=SIGN, envelope/snapshot version/item/base revision ID and expected base SHA256.
- immutable prepared PDF blob ID + whole prepared digest, ByteRange vector/digest, exact DER signed attributes bytes or immutable digest/pointer, canonical assigned field IDs/values/layout digest, cert fingerprint/issuer/serial and exact keyRef/version/SPKI. View/rendered staged revision hash and acknowledgement consent version. Client no choice of key/version/hash/DER/requested policy.
- Check live principal/session/assignment/route/epoch/identity/cert/status/snapshot and grant expiry before grant, dispatch and commit; any change invalidates grant and triggers fresh review/consent/MFA.

Before SEND validate PDF/safe limits/reject scripts, XFA, pre-signed/encrypted/malformed P0 (not strip silently). Convert/sanitize draft before frozen snapshot. R0 is an immutable envelope-item-specific as-sent PDF (original source DocumentVersion remains immutable separately) with pre-created assigned AcroForm sig/text fields. The frozen item pins sourceVersion ID/hash and independent R0 artifact ID/hash; separate envelopes from one source never share a mutable revision head. Recipient fill only assigned fields, server validates. Prepare from latest committed base, apply permitted field changes and appearance, reserve fixed CMS /Contents placeholder and ByteRange, size dry-run using actual cert/algorithm with **no real cryptographic call**. Freeze prepared PDF /Contents empty and DER attrs. PREPARE has zero Transit calls and occurs before consent or SignatureAuthorization. Render this exact prepared version to signer incl filled content, cert and limitations. Confirm explicitly and fresh MFA challenge bound same bytes/cert/interaction. If changes field, re-render, stage hash, base, cert, route, expiry or placeholder overflow → invalidate and repeat review. AI panel no control, not mandatory; stale rendered hash disables/reindexes AI under D02 AI design.

### Narrow capability and replay barrier
Core CAS ISSUED→CONSUMED (irreversible logical claim) and binds one job/fence **before** any remote key operation. No state reopening on failure/expiry/unknown; job carries execution and output states separately. Core records KEY_CALL_STARTED durably before dispatch; if crash after marker may or may not have called, classify unknown and never retry same grant. Same request id/hash returns prior status; different body mismatch deny. Role-bound capability token candidate: security config operator creates per-key role allowing only exact path transit/sign/<trusted-key>/sha2-256 with update; required and allowed parameters fix key_version/mode/prehashed and require bounded input (no batch_input, no wildcard extra parameters), no default or inherited broad identity policy, no generic sign endpoint. Static per-key/version role cannot fix a different exact DER input value on every request. Gateway must derive immutable input from authorized review and compare exact DER bytes/hash before calling. Provider one-use + scoped path policy limits key/mode/use, does **not** prove exact document consent; no falsely claimed provider-side arbitrary-digest prevention. Broker calls only preconfigured approved per-key/version role auth/token/create/<role>, one-use service token candidate (one use, nonrenew, non-orphan, explicit max TTL <=30s); verify effective returned TTL/uses/role constraints out of band with separate operator/test credential, never introspect with one-use token. P0 two synthetic accounts permit fixed operator-configured mappings; no runtime arbitrary policy/role creation. New-key policy lifecycle remains P05 design/PoC decision, not general key API. Token memory gateway only, status/read credential separate (lookup may consume one use); no policy-edit permission broker/worker, deny wildcard sign/export/backup/config and CA path. Parameter constraints and canonicalization/role/token-use (including inherited permissions, client attempts to override use/TTL/policy, extra or missing params, retries) must be PoC tested with actual pinned release; if unsupported, block release and validate stricter broker per-op alternatives, never fall back to blanket sign. [OpenBao token API](https://openbao.org/docs/api/auth/token/) and [policy parameter constraints](https://openbao.org/docs/concepts/policies/) document mechanics; root cause of operator compromise remains. Transit does not understand document/actor/consent, app intent check mandatory; broker/gateway privileged residual risk.

```mermaid
sequenceDiagram
 participant U as Recipient
 participant A as App Auth/workflow
 participant W as PDF prep and gateway
 participant S as DB and immutable stage
 participant B as Capability broker
 participant T as Transit
 participant V as Verifier
 U->>A: Fill assigned fields, review
 A->>W: Prepare on current base plus cert
 W-->>A: Staged bytes, ByteRange and attrs
 A-->>U: Exact render plus explicit consent and fresh MFA
 U->>A: Confirm bound interaction
 A->>S: Store ISSUED authorization + audit
 W->>A: Claim exact job/epoch
 A->>S: CAS consume authorization, fence, KEY_CALL_STARTED before dispatch
 A-->>W: Scoped exact prepared input/job handle
 W->>B: Request exact consumed intent capability
 B-->>W: Per-key short-lived one-use token
 W->>T: Sign exact DER attrs and chosen key version
 T-->>W: Raw signature or unknown
 W->>A: Submit durable response/private signed candidate digest
 A->>S: Confirm stage readback/digest for exact job
 A->>V: Verify candidate bytes + frozen expected input/signer/base/diff
 V-->>A: Authenticated independent report bound to candidate and context hash
 A->>S: CAS commit revision/evidence/recipient, recheck epochs
 S-->>A: Committed or conflict/unknown
 A-->>U: Signed or recovery status
```

## 4. A02-05 — CMS/PAdES + revision consistency (F12-02/03)

Candidate RSA2048 SHA256 RSASSA-PKCS1-v1_5 for P0 compatibility, RSA3072/PSS with explicit parameters or ECDSA-P256 future after interoperability tests; deny SHA1/MD5/none. Transit defaults PSS, specify chosen mode/version/hash explicitly. [pyHanko v0.37.0 signing guide](https://docs.pyhanko.eu/en/v0.37.0/lib-guide/signing.html) describes incremental writer, remote/interrupted and ExternalSigner approach: use library to prepare/canonically serialize attrs/assemble CMS, no handwritten PDF/CMS or visual signature seal. Pin actual tag/locked dependencies/image after PoC. Candidate ETSI PAdES B-B [EN 319 142-1 V1.3.1 §6.3/table 1](https://www.etsi.org/deliver/etsi_en/319100_319199/31914201/01.03.01_60/en_31914201v010301p.pdf) approval signatures, detached CMS /SubFilter ETSI.CAdES.detached, embed signer/intermediate certs, cert protection ESS signing-certificate-v2, content-type/message-digest, claimed time per profile; validate mandatory/conditional properties before claim. B-T trusted TSA, B-LT validation material, B-LTA archive timestamps only after separate PoC; not QES/LTV P0.

Compute SHA256 over PDF ByteRange covering this revision except fixed /Contents placeholder; this is **messageDigest in signed attrs**, not direct RSA input. Per [RFC5652 §§5.4–5.6](https://www.rfc-editor.org/rfc/rfc5652#section-5.4), sign exact DER SET OF attrs (not IMPLICIT container tag), including content-type, messageDigest and cert binding. Use library DER output bytes frozen. POST /transit/sign/<key>/sha2-256, key_version explicit, signature_algorithm=pkcs1v15, prehashed=false, input base64 raw DER attrs. If prehashed adapter chosen, use base64 binary SHA256(DER attrs) and prehashed=true, **never** PDF hash or hex, never double hash. Decode returned vault:vN:<base64>, verify N exact version and expected RSA length and independent signature check against cert/SPKI and attrs. CMS algorithm identifiers align mode. Embed in existing placeholder, no alteration beyond it. On bad attrs/digest/mismatch/overflow quarantine; new preparation requires consent again. Distinct hashes: sourceVersionSHA256 / baseRevisionSHA256 immutable version; preparedFileSHA256 whole stage+placeholder; pdfByteRangeSHA256 in CMS; attrsDER_SHA256; finalRevisionSHA256 whole signed file+CMS for distribution. No signature image effect on crypto.

P0 R0 frozen source+field assignment; stage C(A,R0) only A fields and placeholder, verify then commit R1. B views R1, immutable prefix preserved; stage C(B,R1) only allowed B fields/AP+signature dict+required PDF bookkeeping, verify both old and new signature/coverage/diff, commit R2. A mathematically verifies on R1; R2 diff must confirm allowed append. No flatten/reseal/change old values/pages/content streams, annotation only if policy tested. Predeclare fields, approval signatures and FieldMDP lock candidate (no certification lock that would prevent B). [pyHanko diff analysis](https://docs.pyhanko.eu/en/v0.37.0/lib-guide/validation/diff-analysis.html) reject-by-default but warns limitations; [signature fields](https://docs.pyhanko.eu/en/v0.37.0/lib-guide/sig-fields.html). Never skip diff; check business-specific allowed assignments in app, unknown/suspicious rejects commit and flagged by public V. Public verifier can assess standard/general diff, not prove per-recipient permissions or app consent from PDF alone without authentic extra evidence.

Advanced parity:
- Multiple documents independent revision chains, explicit bundle consent enumerates all prepared hashes/assigned PDFs/cert; parent interaction and one-use child intent per item, no generic batch Transit. Partial statuses and retry remaining only after fresh review; completion only required actions/items committed, preserve signed outputs, distribute ZIP/references, no merging after signature.
- Parallel routing allowed same order group, but same-file append serialized with fencing/CAS. Concurrent B base R0 after A R1 stale, reload and fresh consent/MFA, no silent rebase or lost signature. Different item locks independent.
- Correction/delegation/reassignment before next signature changes authorized assignment epoch and invalidates grants. After signature, changing actual content/field map = new envelope/version with linked immutable older signed PDF; don't overwrite. New signer identity/cert/consent, no sign-as-original. Templates/bulk/Web Forms/automation generate drafts and obey same grants. Approval/view/AI suggestion not cryptographic signing. eID/public CA/HSM adapters and certification/LTV deferred validation.

## 5. A02-05/A02-07 — Durable state and unknown-result semantics

```mermaid
stateDiagram-v2
 [*] --> QUEUED
 QUEUED --> CLAIMED: Core consumes one-use authorization and fences job
 CLAIMED --> KEY_CALL_STARTED: durable before provider request
 KEY_CALL_STARTED --> CANDIDATE_STAGED: durable response and exact candidate
 KEY_CALL_STARTED --> UNKNOWN: timeout/crash
 CANDIDATE_STAGED --> VERIFYING
 VERIFYING --> VERIFIED
 VERIFYING --> QUARANTINED: mismatch or tamper
 VERIFIED --> COMMITTED: Core revision and evidence CAS
 VERIFIED --> QUARANTINED: cancel/fence/base/status changed
 UNKNOWN --> CANDIDATE_STAGED: exact durable response found
 UNKNOWN --> QUARANTINED: retire old fence
```

Job-state diagram only, not authorization state. Separate immutable PREPARED review may be rejected/invalidated; authorization ISSUED may expire/revoke before claim, or become irreversibly CONSUMED at claim whether job later succeeds or fails. Exact enums chosen S06. DB canonical envelope/item/revision pointer and assignment state; private immutable object stage. CAS expected revision+epoch+fence, unique intent/action, idempotency key+request hash, transactional outbox for notification; no DB lock across external KMS operation. At-most-one **committed logical signature** per action, NOT exactly-once provider crypto. Durable reserve + consumed grant before dispatch, persist attempt. If response known+durable, resume embedding/verify/commit only under original unexpired bound context and current fence/epochs (never call key again); otherwise quarantine. A proven pre-call failure before KEY_CALL_STARTED may resume same single fenced job under the original context; if already past marker, never send on same authorization again; crash before response persisted unknown, cannot reconstruct from provider success alone. No blind retry; mark UNKNOWN (unknown provider result), quarantine/reconcile attempt and artifacts/redacted audit; close old fence/revoke or expire one-use token then explicit new user review/consent/MFA against latest revision if no durable result. Old unknown remote signature may have happened but never published, no false “never signed”. If result late with stale fence discard/quarantine. 

Core must obtain independent verifier result directly from authenticated V channel (or independently authenticated result), never accept a worker-provided boolean. Validate job/context ID, frozen expected prepared hash/base/DER digest/cert fingerprint/ByteRange and allowed field-diff policy; verify candidate differs from reviewed prepared bytes only inside reserved Contents, and report is bound to exact candidate full digest. Store and reread candidate digest/length before final Core CAS; verifier has no Core DB or broad artifact lookup. Verify report current enough for policy, recheck local epochs. CAS commits revision pointer+signature row+recipient SIGNED+evidence/event+outbox atomically with rechecks active route/account/intent/revocation. Stale/expired/canceled/commit conflict quarantine; no publication before commit, no COMPLETED if artifact/evidence missing. Complete only all required assignments/items committed and final verifier pass; mail failures retry separately. Duplicate request returns assigned job/state.
Cancellation/expiry/revoke: bump envelope/credential epoch and local deny immediately; block new grant/dispatch/commit; remote already in progress may still yield candidate, if termination wins CAS quarantine. If signature commit wins first, retain it and cancel remaining actions, no erasing old crypto; completed envelope not silently canceled/re-written. Expiry from server UTC, compare claim and commit. CA revoke local block before CA response; verify fresh status before external op and commit. If prior A cert becomes revoked/expired/unknown under required current internal policy before B signs, fail closed on B preparation or final commit; A’s existing committed revision persists. P0 no trusted timestamp to establish prior historical good; cancellation/reissue is explicit, no rewrite. This does not disable B’s unrelated own cert or other envelopes. Later revoke of A after COMPLETED never rolls back the already committed envelope; new verification reports reflect new status/time. Out-of-band CA/operator revoke cannot atomic with DB; disclose residual window in threat model, require fresh status and conservative fail closed, record last checked UTC and epoch. Later revoke does not make prior PDF bytes cryptographically invalid.

## 6. A02-06 — Independent verification, trust pack and audit (F11-04, F13/F14)

V process no business DB/signer/issuer creds, input PDF caller supplies and independently pinned root pack with policy version; sandbox/parser limits, no arbitrary embedded URL fetch (SSRF; allowlisted public CA endpoint only if configured, default offline). Embedded signer cert/intermediates chain candidates, never root auto trusted. [pyHanko validation context](https://docs.pyhanko.eu/en/v0.37.0/lib-guide/validation/general-api.html) and [signature status](https://docs.pyhanko.eu/en/v0.37.0/lib-guide/validation/status.html); explicitly trust root(s) and supplied CRLs/certs, no OS TLS trust fallback, no skip_diff. Parse safe, inspect ByteRange/Contents/CMS/attrs/signatures, supported algorithms, trusted chain/KU/profile, coverage/diff and revocation/time separately.
| Axis | Values/reasons |
|---|---|
| Parse/profile | PRESENT/UNSIGNED/MALFORMED/UNSUPPORTED; candidate profile separately checked |
| Crypto integrity | VALID/INVALID/UNKNOWN ByteRange digest, CMS attrs and raw signature; issuer/serial+cert SPKI |
| Revision/diff | ENTIRE_FILE or ENTIRE_REVISION coverage; allowed form-fill/sign, unexpected, indeterminate; no blanket green incremental |
| Trusted chain | TRUSTED/UNTRUSTED/INDETERMINATE under explicit root policy |
| Status and time | GOOD_AT_CHECK/REVOKED/EXPIRED/UNKNOWN; CLAIMED/UNAVAILABLE/TRUSTED time basis, no P0 trusted TSA |
| App manifest | MATCH/MISMATCH/NOT_SUPPLIED/MATCH_UNAUTHENTICATED; informational if unsigned |
| Overall current policy | VALID_AT_CHECK_TIME only when required crypto, profile/diff, explicit chain and status at checkedAt pass; INVALID_BY_POLICY for known current policy failure; INDETERMINATE for missing required current evidence; UNSIGNED/UNSUPPORTED/MALFORMED distinct outcomes. No unqualified valid/legal/QES verdict. |
| Historical signing-time evidence | TRUSTED only with separately validated evidence under applicable historical policy; otherwise UNKNOWN/ABSENT (P0 no TSA), even when current verdict is VALID_AT_CHECK_TIME. |

Verify signed CRL issuer/signature/scope and thisUpdate/nextUpdate; candidate 24h CRL validity, require latest issuer status fetched/check <=60s before new signing and at commit plus current local deny state (candidate operational freshness window, actual measurement after PoC). Signed CRL validity/freshness and retrieval checkedAt are distinct; fetching stale CRL now does not make it current. Public offline policy GOOD_AT_CHECK is only under explicit accepted CRL evidence window/thisUpdate/nextUpdate, not proof no revoke occurred since CRL publication. Expose status evidence time and historical UNKNOWN. Root/intermediate status using appropriate parent policy/evidence; explicit trust anchor handling. [RFC5280](https://www.rfc-editor.org/rfc/rfc5280) for path and CRL. PDF claimed signing time /M or server audit time not trusted historical evidence; cert revoked/expired now doesn't imply original signature math invalid nor prove earlier good. B-T TSA [RFC3161](https://www.rfc-editor.org/rfc/rfc3161), B-LT/LTA historic evidence separate future PoC. 
A signature covers its signed revision, not automatically all final bytes; evaluate later diff and B coverage. Public verifier can verify crypto and standard diff, not app actor/intent from PDF alone. Commit V receives frozen Core-provided expected context separately from candidate and verifies exact prepared-byte equivalence outside Contents, CMS ByteRange/DER attrs and expected cert fingerprint plus prior signature and allowed field diff; reports candidate/context digest over authenticated channel. The public V endpoint has no trusted app context and cannot assert these business predicates. No unrelated DB. Separate process with same library is independence from app DB/signing service, not independent implementation of crypto; PoC cross-check alternate local PDF/CMS validator where available (report differences and what wasn't supported). Entire provider-outage claim requires verification on local process with file+trusted pack and adequate fresh revocation evidence; historical uncertainty remains. 
Trust pack version: pinned root SHA256 communicated through separate trusted channel, public chain/intermediates, signed CRLs with issuer and time, policy version/publication time. Verify trust root out-of-band, not embedded self-proclaimed file. Archive old packs during rotation, do not trust supplied root automatically. 
Completion manifest P0 service metadata links final PDF per item SHA256 (whole file), signed revision lineage, cert fingerprint/serial/key version, envelope snapshot, scoped fixture actor and events/intent correlation hashes, policy/time, trust public inputs and verifier report. Only permitted export scope, incomplete label for partial. No raw grant/OTP/secret or leaked unrelated data. **Unsigned manifest informational only**; hash inside same ZIP doesn't authenticate origin. Compare independently stored trusted reference. Future service-signed manifest/checkpoint uses **separate platform seal** not signer key, may authenticate receipt assertion, not prove underlying consent or tamper resistance to total operator compromise. Audit account/actor/target/version/action/outcome/correlation UTC, append guard, correction new event no normal delete/update, durable with state CAS; hash chain detects changes relative independently retained trusted anchor, not immutable if admin rewrites everything. Audit failure before authorization fail closed, after crypto reconcile no false commit. Retention/export policy DEC-11 remains open.

## 7. ADR decisions and alternatives

| Candidate | Rationale / alternative | Gate |
|---|---|---|
| ADR-PKI-01 Internal offline root + OpenBao intermediate, per-person key + manual fixture approval | Single self-signed CA simpler but weak lifecycle. Public CA/eID/HSM future adapters. If native CSR fails, remote same-key CSR adapter candidate, never export or use /issue/key mismatch shortcut. | POC-01/07/08 |
| ADR-PKI-02 OpenBao v2.7.4 candidate; RSA2048 SHA256 PKCS1v15 | Old 2.5.x docs verified but patched release candidate; exact digest pin after PoC; RSA3072/PSS/ECDSA interoperability future. | POC-01/02/04 |
| ADR-PKI-03 Exact prepared revision consent + fresh MFA + single-use per-key capability | Not OTP-only, login-only, shared platform seal or generic remote hash-sign API. Broker trusted residual. | POC-04/05/08 |
| ADR-PKI-04 pyHanko v0.37.0 candidate CMS/PAdES B-B approval and incremental | Alternatives LibPDF/engine only when invariant tested; TSA/LT/LTA optional later. | POC-02/03/06 |
| ADR-PKI-05 per-item serialized revision fence/CAS staged result and outbox | Avoid parallel conflicting append, blind retry, exactly-once remote claim. | POC-03/05 |
| ADR-PKI-06 Independent file+trust pack, explicit axes | No blockchain, no historical proof from claimed time; B-B current demo policy only. | POC-06/07 |
| ADR-PKI-07 Basic audit/manifest, checkpoint optional | Service receipt assertion not proof true intent or legal assurance. | POC-05/06/D08 |

DEC-02 key/CSR/cert, DEC-04 profile/time/revocation, DEC-09 prepared preview/allowed modification, DEC-10 cancel/expiry, DEC-16 trust/manifest independence **OPEN until PoC**; DEC-11 retention open; DEC-15 no legal assertion. User approved high-level direction, not these technical parameters or test outcomes.

## 8. A02-09 — Isolated PoC acceptance matrix (NOT_RUN)

Cloud check by parent found Docker/bao/pyHanko absent. No download/deploy or test attempted in design task. Use synthetic fixture: A workspace sender/first signer A, account B outside A approved via invite, outsider C denied, independent fixture operator O, AI stub no signing capability. Root R + intermediate I, wrong root RW, KA/KB exact v1 and CSR/leaf A/B serial distinct, revoked B and short-lifetime expiry fixture. One two-page native VN PDF no existing signatures, precreated sig_A/sig_B plus simple text field, R0→R1 A→R2 B, V1 30days/V2 45days. These are test inputs to be generated in authorized spike, not actual artifacts. Record OpenBao image digest/tag, actual Python/pyHanko locked version, independent validator version/trust config, test profile/policy, hardware/clock/CRL, SHA digests and no secret values. Stub auth vs real proof explicitly labeled.

| Gate / test | Expected pass/failure (unobserved) | Required execution evidence |
|---|---|---|
| POC-01a KA/KB create, CSR exact versions, CA sign role | A cert SPKI=CSR A=KA1, analogous B, A!=B; chain/profile/validity correct; no signer private key in response; optional challenge signing isolated PoC through restricted test gateway only, not arbitrary production sign endpoint | key config redacted, SPKI/cert hashes, leaf issuer/serial, CSR validity |
| POC-01b wrong CSR, swapped key/cert/version, wrong subject/CA and /issue,/export,/backup,/config | refuse non-matching or unapproved certificate, no ACTIVE, signer/provision scope denied inappropriate endpoints | actual provider denial/profile and audit actor |
| POC-02a prepare PDF, exact attrs, RSA SHA256 pkcs1v15 explicit version, independent raw verify then embed | ByteRange digest = CMS messageDigest, attrs canonical, signature and chain valid, R0 unchanged, profile check | prepared/ByteRange/attrs/final hashes, mechanism OID, coverage and raw verify result |
| POC-02b wrong hash/input (PDF not attrs, hex vs binary, double hash), signature mode/version/cert, altered attrs/extra ByteRange gap, placeholder overflow | reject/quarantine; no commit; reprepare forces fresh consent | negative verdict + no publication |
| POC-03a A→B incremental append | R1 exact prefix; both separate certs/signatures valid per coverage, allowed diff only | revision file hash and per-signature coverage/diff report |
| POC-03b edit signed text, append unexpected page/object/field, flatten/reseal | invalid or unexpected/suspicious diff even if earlier revision math valid; not green | tamper case digests, verify axis verdict |
| POC-04a wrong role/route/account/key/digest, old grant, MFA reset/replay/stale, AI/sender caller | deny and no unauthorized key op, one consumed intent | actual runtime authorization/ACL + redacted key call count |
| POC-04b scope token A to key B/wrong version/mode/path/batch_input/missing parameter or repeat/expiry/default/root/PKI paths; try override TTL/use/policy on token creation | deny forbidden path/mode/shape, role overrides and replay; gateway rejects substituted DER before key call (static provider path policy not proof of exact per-document digest); confirm actual policy behavior | redacted OpenBao policy+role, runtime HTTP allow/deny cases |
| POC-05 duplicate same request/fence concurrency, crash between dispatch/storage/commit, cancel/expiry/revoke during signing | at-most-one committed logical action, unknown crypto result no blind retry; stage private; cancel CAS race handled; immutable previous and no false completion; mail retry independent | failure injection timing, audit/state/revision pointers, remote call and published artifact count |
| POC-06 file+trust pack no App DB; wrong root/stale CRL/unsigned/malformed/tampered | separate crypto/trust/revocation/time/diff; missing required current axis not green, historical UNKNOWN remains explicit; reject candidate/report or expected-context substitution and any bytes changed outside prepared Contents; no business DB dependency | external process/tool proof, policy/root fingerprint, CRL freshness, report and optional second tool |
| POC-07 revoke/expire/rotate with old cert; unavailable/invalid CRL | no new signing after local block/confirmed revoke; unknown historical validity if no trusted time; version mismatch blocked | CA result+CRL/status times, app deny, historical report axis |
| POC-08 B verified account invite pending fixture; C hijack/replay/out-of-order; operator self-approve/sender tries cert/sign; MFA reset | assignment access only, no org membership; email not identity; fixture approval separate; fresh MFA and intent; no unauthorized key use | enrollment/assignment/session decisions and grant/audit outcomes |

Stage gates: P05 first isolates POC-01/07 plus minimum operator identity/issuer negative proof; P06 POC-02/03/04/05/06 requires actual crypto/security/fault evidence before S06 production signing; POC-08 integrated external identity/assignment proof spans P04/P05/P06. S06 application release requires end-to-end runtime tests beyond isolated PoCs. S01 unrelated IAM is not blocked by these future proofs. Runtime unavailable proof means NOT_RUN, affected technical decisions OPEN; no downgrade to common seal/export key/fake two signers. Alternative engine/CSR proposal if invariant fails and user approves.

## 9. Traceability baseline

| D02 scope | D01 feature/SEC/BR | WF/S/gate |
|---|---|---|
| Enrollment/identity/invite | F10-01/02,F11-01; SEC-01/02/11/15, BR-01/02/07/09/11, BR10-01/02/11-01 | WF-04/09/12; S22/23/26; POC-08 |
| Cert/key/profile/status | F11-02/03/04; SEC-06/14/15, BR-11/16/22/26/27, BR11-02/03/04 | WF-04/17/18; S26/34/28; POC-01/07 |
| Intent, fresh MFA, digest | F10-03/F12-01; SEC-04/05/06/15, BR-02/10/11/28, BR10-03/12-01/03 | WF-09/10; S24; POC-02/04/05 |
| CMS/PAdES incremental and verify/commit | F12-02/03; SEC-03/04/07/08, BR-12/13/14/15/17/28, BR12-02/03/09-03 | WF-09/10/11/14/16; S24/25/19; POC-02/03/05 |
| Independent verification | F13-01/02/03,F11-04; SEC-09/14, BR-16/22/27, BR13-01/02/03 | WF-17/18; S27/28; POC-06/07 |
| Complete/evidence/audit | F09-01/03/04,F10-04,F14-01/02/03; SEC-08/10/13, BR-14/15/17/18/25/26, BR09-03/04, BR10-04, BR14-01/02/03 | WF-09/14/16/25; S19/25/29/34; POC-05/06 |
| AI read-only exact revision | F15-01,F16-01/02; SEC-12/15, BR-19/20/21/28 | WF-19/20; S12/23/30 phases; POC-09/10 AI design |

Canonical trust protocol: this file; product decisions in [decisions](decisions.md), gates in [quality-gates](quality-gates.md), actual evidence in implementation status/journals. Technical candidate parameters remain unverified. New advanced features reference invariants/acceptance, no alternate path to Transit. F12-01 background service not UI/public route. Official docs links near corresponding design above; source reading only, no runtime conformance or deploy.

## Red-team additions to P04/P05/P06 proofs (NOT_RUN)
- **Meaning-preserving admitted PDF profile:** whole-file hash/valid CMS and cite byte offsets do not prove identical human-visible meaning. P0 supports bounded native single PDF with only validated rendering constructs. Explicitly deny or mark unsupported known ambiguous/hidden contradictory text, obscured clauses, optional content/layer or other unsupported visual semantics; do not attempt a universal sanitizer or claim all PDFs interpreters identical. Exact recorded prepared-review artifact must render without client-only content that differs from signed input. P04/P06 test positive synthetic native PDF and synthetic hidden/overlaid/layered contradictory clauses with actual app and independent renderer, fail safe if meaning cannot be established; unsupported signing has no provider key call/commit. P08 independently abstains or marks unsupported if source visibility cannot be established, never presents hidden clause as authoritative visible contract.
- **Internal fixture identity uniqueness:** authoritative synthetic fixture list or operator-authorized fixture ID separate from user-supplied display strings, at most one approved account per fixture at a time. Approve under lock; conflicts from two accounts/operators pending/denied for adjudication, not duplicate active binding. Renew/reissue only same bound account unless separate reviewed recovery/rebind policy. P05 concurrent duplicate ID from distinct verified accounts/independent operators; at most one approved association, no key/cert for conflicting second account. P05 A/B two distinct fixture IDs and per-person cert/key; no legal identity claim. Physical uniqueness/lock design selected only S05.
