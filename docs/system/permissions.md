# D02 capability + resource access (proposed)
Backend computes subject/session and exact realm: account self, workspace live membership + ACL, recipient purpose-bound assignment (no sender membership required), verifier supplied file + public trust inputs, worker scoped service identity. Operation, version and state/time checked; server deny by default. Role visibility does not authorize operations. 

| Principal | Scoped allow | Explicit deny |
|---|---|---|
| Guest | login/signup, verification of file supplied, invitation gate | private library, sign without own enrolled account |
| MEMBER/SENDER | own/delegated accessible versions/envelope draft/send | other tenant, field or key of another actor, frozen edit |
| RECIPIENT | own account + invite-scoped assignment + eligible turn; read assigned version and validated field, sign only with separate cert/intent | workspace membership by invite, global search, read history of sender, arbitrary key signing |
| APPROVER/CC/VIEWER | assigned review/view/receipt as eligible | cryptographic use or broad membership from business role |
| OWNER | scoped owner/member management and explicit transfer (future approval/activation), own ACL like other roles | personal owner mutation, demote last active owner, key/content outside grant |
| ORG_ADMIN | scoped membership/roles/settings, resource grant if authorized; not substitute OWNER | default contract read, self-cert or key use, impersonation |
| PKI_OPERATOR | independent fixture identity approval / permitted revoke | self-approve/signer key usage, business action on behalf |
| SYSTEM_ADMIN | audited operational account/policy/status, redacted logs | default content or key access |
| VERIFIER | provided PDF + public trust inputs | private lookup by hash, key actions |
| Sign gateway | one authorized scoped op with signer/key/cert/version/digest and current turn | generic key use, export, arbitrary key name |
| Provisioning service | restricted key create/CSR/issuer sign and status lifecycle | app-visible private key, arbitrary signing, business role elevation |
| Verify service | provided PDF/public inputs | app signing credential |
| AI worker | bounded read-only authorized artifact and validated output | key/OTP/signing, ACL write, mail/send, arbitrary tools/egress |
| Background | narrowly scoped job/event and provider config | wildcard resource scope, duplicate action/state bypass |
| Advanced role | form publisher, bulk sender, contract reviewer, policy/connector managers by explicit capability + ACL | AI self-action, delegation to sign under another identity, export outside scope |

Recheck permission at sensitive action and throughout AI retrieve/egress/render/citation/history; expire links/grants; do not rely on cached client state. Proof and negative tests in [threat model](threat-model.md); D03 maps exact API capabilities. No final entitlement matrix inferred from product references.

## Predicate matrix (normative logical capability semantics, not future mounted API)
| Realm | Action | Required resource guard | Deny |
|---|---|---|---|
| Public IAM S01 | register, resend, proof, password login | exact trusted origin, strict DTO, uniform independent quotas, proof or credentials when required | enumeration, stale nonce, OTP replay |
| Preauth | verify LOGIN_MFA | password-proven current nonce, live account/auth_version, active TOTP and quota, atomic counter | session before MFA, replay or other factor |
| Account | sessions / revoke / logout / MFA enroll | live self session; mutation exact CSRF & Origin; targeted owned current state, fresh current password for enroll | other user's sessions, stale auth_version, expired or revoked session |
| Organization S02 | member invite/redeem, switch, role update | live role capability + workspace state; invite entry uses verified account + exact invitation proof BEFORE membership | last active OWNER removed/demoted; auto elevation, external signer membership |
| Document S03 | upload/view/share | membership + ACL, exact authorized dataset; F03-04 canonical ACL; first upload owner scoped | guessed ID, broad admin access |
| Assignment S04+ | read/fill/review | verified account + current live assignment grant & version/current turn; terminal readonly separate from action | anonymous invite, sender workspace listing, field of other actor |
| PKI S05 | enroll/issue/revoke | self applicant or isolated authorized non-self reviewer; exact identity/key/cert/status | org role implicitly CA operator |
| Signing S06 | prepare/sign/commit | eligible + current base and cert + separate consent/fresh MFA + one-use grant/fence; validation | replay, different key/DER/bytes, late stale publication |
| Verify S06 | supplied PDF/current trust report | no Core DB for verifier; report receipt scoped; public trust data | arbitrary repository lookup, legal claim from math |
| AI S08 | ask/analyze/review | exact version read AND appropriate AI capability, policy/opt-in; review M15 owner only, recipient ask read-only | stale version, anonymous, revoked in-flight, external egress |
| Projection M04 | dashboard, summary | live scope and per-resource list/read policy before aggregation | counts, snippets or deep links from another tenant |
| Envelope M06–08 | author, send, instantiate | draft permission plus rights to each version, template, assignment and current revision | stale edit, unapproved template, copying grants into a new draft |
| Routing M09 | advance, terminate | owner checks next eligible action, sender capability or trusted expiry with server time | late completion after termination, advancing on SMTP ACK |
| Evidence M14 | append, read, export | service append in owner transaction, separate live object and evidence access for readers | broad admin access, public hash lookup, secrets |
| Agreements M17 | read, record, remind | effective source and record access, confirmed fact and current subscription | AI-only deadline, inherited access from relation |
| Delivery M18 | claim, send, reconcile | purpose, scope, expiry, current intent and attempt fence | obsolete recipient or generation, blind resend on UNKNOWN |
| Operations M19 | status, retry | scoped operation permission and safe known outcome | data access via health, sign retry from dashboard |
| Automation M20 | author, run, review | approved version, scoped trigger, check owner permission at each effect | unreviewed AI mutation or arbitrary task |
| Forms M21 | publish, submit, generate | publication permission, instance scope, active version and allowed bindings | hidden input injection, stale definition, overwrite evidence |
| Desk M22 | review, approve, integrate | request participation, exact revision and audience, live grant intersected with ACL | review as signing consent, connector escalation |

Exact S01 operations and permissions names are in [operation registry](operation-registry.json) and [API map](../generated/api-map.md). Other capability spellings are business labels, not API auth constants until slice activation. Avoid aliases becoming additional privilege paths.
