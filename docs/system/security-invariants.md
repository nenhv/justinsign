# D01.13 — Security Product Requirements

D01 defines product-level controls and negative acceptance cases. D02 will specify trust boundaries, threat-model diagrams, cryptographic parameters, certificate profile, authz protocol, token design, deployment and proof-of-concept. No tests have been executed against an application.

## 1. Trust boundaries
- Browser/recipient invitation vs backend: untrusted input, session and assignment.
- Workspace A vs B: every query/export/search/download/AI retrieval requires scoped authorization.
- Application orchestration vs signing gateway vs OpenBao: service identities with narrow privileges, authz per request, no default access to signer secrets.
- Verification service vs signing: public trust/certificates only; verifier cannot sign or change documents.
- AI worker and possible external provider: untrusted text, scoped data and no privileged tools or access to keys; explicit data policy.
- Storage vs DB metadata and job progress: immutable content and verified digest; partial failure and recovery.

## 2. Requirements and misuse cases
| ID | Requirement / Rule | Acceptance negative test |
|---|---|---|
| SEC-01 | Account/session lifecycle, safe reset, OTP/MFA rate limits and protected session management (BR-01,BR-02). | OTP replay, wrong registration nonce, preseeded attacker credentials, session revoke and invalid MFA do not authorize. No password credential before verified registration proof. |
| SEC-02 | Deny by default, backend tenant/ACL/resource and recipient scope checks (BR-03,BR-04,BR-09). | Direct URL, guessed ID, other tenant evidence, signed links or repository query cannot expose unauthorized files. |
| SEC-03 | Validate file safety/size, sandbox PDF rendering/parsing/OCR, no executable embedded payload (BR-05). | Unsupported/malformed PDF denied/quarantined; safe error only. |
| SEC-04 | Snapshot version binding before signing; immutable sent content and digest/revision consistency (BR-06,BR-28). | Modify source file after SEND: sent reviewer sees original. Stale digest not signed. |
| SEC-05 | Explicit intent + fresh authentication + narrow operation authorization; single-use and time bound (BR-10). | Try signing another person's digest, replay/expired authorization, invalid routing: reject. |
| SEC-06 | Key lifecycle with key reference only in app; private key isolated and non-export through app, no blanket Transit signing. Cert public key matches signer key; least privilege (BR-11,BR-26). | App DB export, AI service, unauthorized admin cannot obtain key or perform signature. |
| SEC-07 | CMS/PAdES verification of actual signed bytes and appropriate incremental changes; serialize revision append when concurrent (BR-12,BR-13). | Editing content invalidates expected signature; parallel requests do not drop previous valid signature or duplicate operation. |
| SEC-08 | Durable transaction semantics for signature/evidence/state; fault injection reconciliation (BR-14,BR-15). | Crash after sign before persist, repeated request, cancel during pending: never report false completion or unauthorized repeat. |
| SEC-09 | Verification independent from main DB and signing key; per-signature dimensions of trust, integrity, status and time (BR-16,BR-22,BR-27). | Untrusted cert not reported trusted; unknown revocation/timestamp clearly marked; valid cryptographic check not automatically legal validity. |
| SEC-10 | Audit with actor/time/context/status/source digest and correlation, protected access and retention; no secrets (BR-17,BR-25). | Non-admin cannot tamper audit; ordinary admin cannot silently alter evidence via product. Redaction test OTP/key/token. |
| SEC-11 | Notifications deliver scoped link to correct recipient, no secret in URL logs/no content attachment by default (BR-18). | Duplicate send idempotency; expired link cannot get content. |
| SEC-12 | AI permission and provenance across parsing, index, retrieval and answer; untrusted prompt/document, output not trusted as action (BR-19–BR-21). | Cross-tenant injection or document instructions cannot call tools, read disallowed chunks or induce signature; ACL revocation invalidates cached answer. |
| SEC-13 | Privacy/data retention and provider choice explicit, encryption in transit/storage as appropriate, upload deletion scope and backup defined (BR-25). | Provider data policy recorded; no data in unauthorized logs; deleted index inaccessible, restore preserves digest. |
| SEC-14 | Certificate revoke/renew UX distinguishes current status from historical; clock/timestamp uncertainty explicit (BR-11,BR-27). | Revoked or expired cert cannot create new signature; older cryptographic signatures evaluated against evidence and trust basis. |
| SEC-15 | Separation of duties, integration credentials scoped, service secrets stored outside code (BR-26). | AI credential cannot call signer; verifier cannot use key; leaked email link alone cannot sign. |

## 3. Decisions and falsifiable design chốt ở D02
- OpenBao Transit and PKI selected. Interoperability remains NOT_RUN. Need PoC matching Transit public key to certificate via CSR/cert issuing process; distinguish certificate issuance from generating a different key inside PKI. Test canonical CMS signed attributes/digest, Transit signing mode (prehashed or not), algorithm constraints and PAdES embedding with independent verifier. Avoid double hashing or using a different public key.
- Decide identity proofing appropriate for academic demo, signer's explicit intent, MFA freshness, external signer enrollment and recovery without pretending it is a regulated KYC/qualified signature.
- Decide time policy: local time is audit context, not trusted timestamp. TSA/profile/revocation status historical evidence are separate. Unknown is valid report outcome, not proof of legal signing time.
- Decide which fields are allowed modifications between signed revisions and when a new document version invalidates consent; verify earlier signatures after each append.
- Decide tamper-evident audit mechanism and threat model. A centralized audit log cannot guarantee independently verifiable immutable history if entire operator is malicious; distinguish evidence PDF vs audit history.
- Choose internal CA root distribution, trust policy and public verification data/availability. Independence means verifying cryptographic evidence with provided trust inputs, not trustlessness or guaranteed continued service after all dependencies disappear.

## 4. Threat to demo / evaluation
Tests should include wrong role/tenant, forged invite, authorization replay, cert mismatch/expired/revoked, PDF altered after signing, duplicate/concurrent signature requests, crash/restart between steps, prompt injection in selected PDF, access removal during AI retrieval, wrong-document version. Report explicit expected and observed verdict when D08 runs; this D01 only specifies requirements. See D01.07/08/09/14.


**D05 AI data profile clarification:** demo and evaluation synthetic; local authorized upload capability under server-controlled data/security release + workspace opt-in; actual sensitive uploads not activated by this definition. Hosted strict approved synthetic fixture/question only, never real data. See [DEC-07](decisions.md#server-controlled-data-profiles).
