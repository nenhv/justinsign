# D03 primary source register & OPEN questions

> Historical/cross-slice reference; current S01 schema/API and D06 gates override physical assumptions. No future migration or endpoint authorized.
- https://www.postgresql.org/docs/current/ddl-rowsecurity.html — RLS default deny when enabled and no policy; owner/BYPASSRLS caveat. Use dedicated non-owner least-priv role and FORCE RLS where appropriate, not solely RLS for resource/assignment authorization. (iam)
- https://www.postgresql.org/docs/current/ddl-constraints.html — unique/composite FK and check limitations; cross-table last-owner/actor bounds are durable locked application or triggered invariant, not cross-table CHECK. PostgreSQL current docs reviewed; deployment release pin PoC remains OPEN. (iam)
- https://cheatsheetseries.owasp.org/cheatsheets/Authentication_Cheat_Sheet.html — Generic login errors, rate limits, credential protection and reauthentication for sensitive operations. (iam)
- https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html — Deny-by-default, per-request resource permission validation beyond role. (iam)
- https://cheatsheetseries.owasp.org/cheatsheets/Session_Management_Cheat_Sheet.html — Opaque session identifier protection, Secure/HttpOnly/SameSite cookie attributes, rotation, expiry; application must invalidate server side. (iam)
- https://cheatsheetseries.owasp.org/cheatsheets/Forgot_Password_Cheat_Sheet.html — Uniform reset response, token single-use/expiration/secure generation, invalidate session after reset; no auto-login. (iam)
- https://www.postgresql.org/docs/current/ddl-constraints.html — PostgreSQL constraint/FK/unique semantics. Composite scope keys; CHECK cannot safely enforce arbitrary cross-row/table conditions; Core transaction guards for those (D03 no DDL runtime). (document)
- https://www.postgresql.org/docs/current/indexes-partial.html — Partial indexes for active grants or live draft rows; predicates must match query. Pin actual SQL/version during D05. (document)
- https://www.postgresql.org/docs/current/transaction-iso.html — Transactions and isolation concurrency; explicit compare-and-set/locked aggregates and retry serialization rules not external exactly-once proof. (document)
- https://cheatsheetseries.owasp.org/cheatsheets/File_Upload_Cheat_Sheet.html — Allowlist, content/magic not trusted header, size limits, isolated store/validation; implementation PoC NOT_RUN. (document)
- https://developers.docusign.com/docs/esign-rest-api/esign101/concepts/envelopes/bulk-send/ — Separate envelopes per row vs multi-recipient; TrustSign independently designed batch behavior, not claimed vendor parity. (document)
- https://support.docusign.com/s/document-item?_LANG=ptbr&bundleId=oeq1643226594604&language=en_US&topicId=xsv1578456332922.html — Vendor correction feature reference; TrustSign deliberately avoids mutable signed snapshots; no claim all vendor behaviors reproduced. (document)
- https://www.postgresql.org/docs/current/ddl-constraints.html — FK/unique/check, composite same-tenant scope patterns. (workflow)
- https://www.postgresql.org/docs/current/transaction-iso.html — DB transaction isolation and CAS; no remote crypto blind retry. (workflow)
- https://pages.nist.gov/800-63-4/sp800-63b.html — Authentication/session binding concept, not claim compliance. (workflow)
- https://cheatsheetseries.owasp.org/cheatsheets/Transaction_Authorization_Cheat_Sheet.html — Transaction-specific authorization and server-side short-lived unique proof. (workflow)
- https://cheatsheetseries.owasp.org/cheatsheets/Session_Management_Cheat_Sheet.html — Session identifier expiry/revocation and no credentials in URLs. (workflow)
- https://cheatsheetseries.owasp.org/cheatsheets/File_Upload_Cheat_Sheet.html — Private quarantine, format/limits, scan and not trusting supplied metadata. (workflow)
- https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Content-Security-Policy/frame-ancestors — Embedded portal origin policy, conditional P3. (workflow)
- https://openbao.org/docs/api/secret/transit/ — OpenBao Transit API 2.7.x, key creation/exportable configuration, versioned public key, CSR and sign parameters; exact version and policy candidate, PoC NOT_RUN. (trust)
- https://openbao.org/docs/api/secret/pki/ — PKI CSR signing/revocation/CRL; issue CSR against existing Transit key, not create separate leaf private key. Provider role/parameters tested later. (trust)
- https://openbao.org/docs/api/auth/token/ — Role-scoped token creation/limits; one-use constrained broker candidate needs PoC. (trust)
- https://openbao.org/docs/concepts/policies/ — Allowed and required parameter and path policy mechanics; app remains authority for user intent. (trust)
- https://www.rfc-editor.org/rfc/rfc5652 — CMS SignedData §5.4–5.6, distinguish message digest and DER signed attributes. (trust)
- https://www.rfc-editor.org/rfc/rfc5280 — X.509 PKIX validation, issuer chains, CRLs/time and certificate usage axes. (trust)
- https://www.rfc-editor.org/rfc/rfc3161 — Timestamp request imprint/nonce and response validation; P2 conditional candidate. (trust)
- https://www.etsi.org/deliver/etsi_en/319100_319199/31914201/01.03.01_60/en_31914201v010301p.pdf — PAdES-B-B/B-T/B-LT/B-LTA profile terminology, not achieved compliance. (trust)
- https://docs.pyhanko.eu/en/v0.37.0/lib-guide/signing.html — Candidate library design remote/interrupted/incremental signing. (trust)
- https://docs.pyhanko.eu/en/v0.37.0/lib-guide/validation/diff-analysis.html — Difference analysis candidate and limitations; independently validate permitted modifications. (trust)
- https://www.postgresql.org/docs/current/ddl-constraints.html — Composite foreign keys/unique constraints and referential integrity design; no schema execution. (trust)
- https://www.postgresql.org/docs/current/transaction-iso.html — Transaction isolation and concurrency; row lock/CAS required, remote side effects outside DB transaction. (trust)
- https://www.postgresql.org/docs/current/ddl-rowsecurity.html — RLS table owners/BYPASSRLS, defense in depth runtime non-owner; application-level ACL, anti-enumeration still required. (intel)
- https://www.postgresql.org/docs/current/ddl-constraints.html — Composite tenant-scoped foreign keys and unique constraints; NULLS NOT DISTINCT support current PG; verify actual target version. (intel)
- https://github.com/pgvector/pgvector — Optional vector columns/indexes; ANN filtered candidate under-return documented, authorized set before retrieval and benchmark. (intel)
- https://pypdf.readthedocs.io/en/stable/user/extract-text.html — Native PDF text order has extraction limitations, OCR separate. No unsupported fabricated source. (intel)
- https://tesseract-ocr.github.io/tessdoc/Data-Files-in-different-versions.html — Local OCR language pack candidate and versions pin/open. (intel)
- https://genai.owasp.org/llmrisk/llm01-prompt-injection/ — Untrusted document content, model cannot be sole invariant; no tools, schema+server citation validation and human review. (intel)
- https://genai.owasp.org/llmrisk/llm08-vector-and-embedding-weaknesses/ — Embedding sensitive derived data, tenant separation and authorization before ranking. (intel)
- https://docs.ollama.com/faq — Local-only candidate runtime; disable cloud and enforce own egress policy; no provider call/benchmark at D03. (intel)
- https://docs.ollama.com/capabilities/structured-outputs — Typed JSON Schema constrained output candidate, backend must validate cite IDs/source and abstain. (intel)
- https://arxiv.org/abs/2402.05672 — Multilingual E5 technical report; candidate local embeddings not validated on Vietnamese contract data yet. (intel)
- https://www.postgresql.org/docs/current/sql-select.html — SKIP LOCKED disjoint queue claim, not exactly-once transport guarantee. (automation)
- https://www.postgresql.org/docs/current/ddl-constraints.html — Unique constraints / NULLS NOT DISTINCT and composite FK; transaction guards for cross-row state. (automation)
- https://www.rfc-editor.org/rfc/rfc9421 — HTTP message signatures canonicalization and integrity; proposed external delivery profile requires nonce/timestamp/replay checks. (automation)
- https://cheatsheetseries.owasp.org/cheatsheets/Server_Side_Request_Forgery_Prevention_Cheat_Sheet.html — Explicit endpoint allowlist, no redirects, validate DNS/IP/every connection; block internal targets. (automation)

## Open design / provider questions
- iam: SSO provider configuration, issuer metadata/trust, supported OIDC vs SAML, and approval cost conditional P3; no integration verified.
- iam: Identity proof, certificate eligibility and key ownership trust remain separate D02 PoC gates; account state invalidates future sign but does not assert past legal validity.
- iam: Password policy candidate: >=15 chars for new registrations/resets, max>=64 (draft supports 128), avoid arbitrary composition or periodic resets, denied breached/common values, rate limiting and memory-hard hash parameters benchmark; MFA enrolment/required gate distinct. Policy subject to approval.
- iam: Data retention schedules for expired challenges, accounts, contacts, archived records and security event minimization require approval; no destructive migration.
- iam: OTP/reset invitation mail uses restricted transient secret delivery with digest in DB and outbox only references; D02 notification worker strategy must prove recovery without persistent plaintext token storage. If worker lost material generate fresh token and revoke old; do not log or persist raw token.
- iam: Cross-workspace effective access and RLS policy role binding/session transaction variables test under implementation; no code-ready until negative auth tests, schema/API review and relevant PoC gates.
- iam: Provider callback secret handoff and report scheduling adapter, public incident subscriber policy conditional; no service claims.
- iam: Step-up proof context SIGN_REVIEW references env.consent_reviews as agreed, but actual current context and exact digest lock/consumption implemented by workflow/trust; no generic sign from a proof.
- document: D02 PKI/remote signing/independent verifier and object-store PoC NOT_RUN; D03 contract proposals do not establish interoperability.
- document: D02 stable storage provider/version, checksum and readback atomic publish/reconcile/purge proof; PDF parser geometry/CropBox transform and AcroForm/XFA limits need tests.
- document: P0 native PDF exact upload/preview limits and content validator gate; DOCX/images normalized in P1 sandbox after D02/D03 license and compatibility review; P3 connector provider and approved credentials explicit.
- document: Typed route assignment semantics M09/M10, item revisions sole pointer trust.item_revision_heads, exact allowed post-sign PDF changes and cryptographic digest mapping M12 remain proof gates.
- document: Advanced retention/hold/quota and workflow policy, bulk caps, export and grant expiry policy review; no legal/commercial claims.
- document: OpenAPI byte stream route uses raw application/pdf schema contentType; generator must not wrap binary upload in JSON; alternative signed scoped upload handle requires short expiry/finalize digest/readback and revocation acknowledgment.
- document: Composite FK across same workspace, envelope/snapshot/item/recipient scope enforceable via exact multi-column key or transaction guard; D03 schema design not executed migrations.
- workflow: D03 proposed only; DEC-02 OpenBao/pyHanko, DEC-04 profile/time/revocation, DEC-09 exact preview, DEC-10 cancel/fence, DEC-11 retention, DEC-16 independent verifier PoCs NOT_RUN.
- workflow: Core document env.envelopes state_version + envelope_epoch; route authority env.route_assignments state plus recipient_actions, envelope recipient status derived projection same transaction. Trust sole trust.item_revision_heads pointer, no duplicate item head. Composite tenant keys and exact snapshot/envelope matching validate in combined model.
- workflow: Signature prep trust.signing_preparations.id, env.consent_reviews exact binding and access grant; trust.signature_authorizations consent_review_id, step_up_proof_id; cycle nullable or deferred reference migration design review. Consume proof+review CAS+authorization/outbox within same DB Core transaction; no KMS operation while lock held. IAM other stepup purposes (delegation, policy publish, code configuration) require allowlist design; no generic reusable proof.
- workflow: Invite/bootstrap tokens opaque high entropy, persist hashes only; secure ephemeral delivery approved path; if raw token lost revoke+reissue with audit, no blind re-exposure. P3 provider/origins conditional.
- workflow: Group live member eligibility/opt-in delegation policy specifics after P0; no assumption external user is workspace member. Cannot release slot if unknown crypto result.
- workflow: Recipient attachment upload separate assignment/item scoped doc.upload_sessions purpose ATTACHMENT; raw binary request and PDF stream response content types explicit. No document_version for attachment; scanner proof PoC needed; linked hashes not signature coverage.
- workflow: D04 UI/a11y/optional offline local draft after P0; no offline signing. P2 render/drawing/conditional rules gated; all AC NOT_RUN; D05 validate contracts, D06 tasks/tests.
- trust: D02 proof NOT_RUN: confirm pinned OpenBao image release/version/API role parameter spelling, one-use token constraints, candidate pyHanko/CMS/PAdES profile interoperability and permitted append diff validation. Do not code-ready until approval and proof.
- trust: D03 schema/API design explicit but not runtime/migration; D06 test suite must close trust issuance, current issuer status and exact cert/CSR SPKI checking, signed attribute integrity, concurrent append and uncertain remote operation recovery.
- trust: Per-document CV+fence CAS ownership Core transaction requires document/workflow table contract reconciliation; ensure env.route_assignments, env.consent_reviews, env.recipient_access_grants, iam.step_up_proofs names/keys align. Time/status policy DEC-04/09/10/16 pending review; no blanket expiry bypass.
- trust: Local signing block vs CA status; fresh status proof required per policy, fail closed for new signature, historical unknown allowed. Offline independent verifier status unknown if stale/missing. Public verifier transient result/scratch store may be separate schema/service (no App DB identity/workflow dependency).
- trust: P1/P2 multiple items bundle/policy parent consent and distinct one-use child intent per item still needs explicit PoC/protocol gate; never reuse arbitrary step-up proof or generic batch signing. DEC-11 retention + protected evidence/backup scope must resolve before any actual purge.
- trust: Human approval and exact expected intent binding for TSA/long-term evidence and external issuer adapter; not claim QES/HSM/LTV/legal compliance. P3 real provider/KYC/payment/identifier upload requires new authorization.
- intel: D02 PoC not run, pinned actual parser/chunker/model/embedding/index digests and extraction geometry, Gold 40 case and 22 negative tests before implementation.
- intel: D03 optional pgvector vector(384) requires extension/model compatibility benchmark and RLS/authorized filtering proof, exact lexical P0 independent.
- intel: DEC-11 retention/cleanup/legal data policy: ephemeral questions, persisted derivative only under explicit human analyze, synthetic/demo policy only; no provider terms/budget or actual contract use approved.
- intel: D04 exact recipient preview UI for reviewId/item selection and stale indicator, source highlights optional page-only when mapping unreliable. Trust and workflow current head resolver must prove exact immutable rendered bytes.
- intel: Atomic typed composite FK and constraints review against owning doc/env/trust/flow tables and PostgreSQL target version; constraints prose require implementation verification, not DDL.
- intel: External ingestion provider/cost/license not assumed; D03 uses local doc ingestion safe pipeline; M22 negotiation apply and M18 scheduling commands separate contracts.
- automation: PostgreSQL exact release and constraints syntax migration review; NULLS NOT DISTINCT needs supported version and implementation tests.
- automation: Named common status/error definitions and internal event schemas must reconcile with D03 trust/workflow/document domain owners; no code-ready until D02 POC gates pass.
- automation: Retention/SLA/cooldown, timezone/DST slot policy and account security notice policy exact values D02/ops review.
- automation: Notification provider mock/SMTP API and receipt signature profile/idempotency capabilities NOT_RUN; no exactly-once claim; SMS/WhatsApp opt-in/provider approval P3.
- automation: ops.reminder_schedules.external_fact_id resolves via agreement confirmed fact service contract; exact obligation FK after cross-domain review.
- automation: Flow evaluator bounded typed DSL and graph lint, max rows/steps, docgen supported safe template format/renderer versions and deterministic checks PoC pending.
- automation: Form token exchange secure cookie/path scopes and public intake CAPTCHA/rate policy D02/D03 security review; no broad tenant access.
- automation: Advanced collaborative negotiation plugin and all external adapters P3 conditional; no external account/credential, deployment, consent to send, or provider integration confirmed.
- automation: Provider callback exact authenticity scheme/AUD/nonce/replay domain/test, vault operator credential and revocation lifecycle, SSRF/egress test P3 required; external API/MCP capability manifest not claim protocol parity.
- automation: P0 only outbox+idempotency and email delivery minimal; advanced tables/ops design for later phase, not implemented or deployed.


---

# D01.18 — Research Sources
Khảo sát tĩnh ngày 24/12/2026. Dẫn link trực tiếp, SHA cố định. OBS = ảnh trực tiếp từ Library; DOC = nguồn đọc/excerpt hoặc source tĩnh. Các PROPOSED requirements không được coi là feature đã có sẵn. Không ghi lại OTP/email/nội dung nhạy cảm trong screenshot.

## Product sources đã mở
- [DocuSign eSignature Features](https://www.docusign.com/products/electronic-signature/features): template, web forms, product feature catalog.
- [IAM](https://www.docusign.com/intelligent-agreement-management): phạm vi vòng đời.
- [Workflow Builder](https://www.docusign.com/products/platform/workflow-builder): workflow và routing trước/sau ký.
- [Agreement Manager](https://www.docusign.com/products/platform/agreement-manager): repository/AI metadata.
- [Developer Center](https://developers.docusign.com/): tài liệu kỹ thuật sản phẩm.

## Authentication / organization
**DocuSign – xác minh trực tiếp từ tài liệu hỗ trợ chính thức (search excerpt hiển thị; chưa kiểm thử UI live, gói dịch vụ khác nhau):**
- DS-IDENT-01 [Locate your Docusign account activation email](https://support.docusign.com/s/articles/Why-didn-t-I-receive-an-Account-Activation-Email?language=en_US): tài khoản đăng ký hoặc do admin mời cần email activation; có hướng gửi lại/khắc phục email. Không suy ra OTP 6 chữ số từ trang này; OTP là đề xuất theo ảnh người dùng.
- DS-IDENT-02 [Two-Step Verification](https://support.docusign.com/s/document-item?_LANG=enus&bundleId=jux1643235969954&language=en_US&topicId=txt1578456659215.html) và [Set Up Two-Step Verification](https://support.docusign.com/s/document-item?bundleId=jux1643235969954&language=en_US&topicId=qhx1578456656946.html): nhiều phương thức 2-step, thông tin bảo mật đã verify; chọn TOTP + recovery đơn giản cho đồ án.
- DS-IDENT-03 [Organization administrators](https://support.docusign.com/s/document-item?_LANG=enus&bundleId=sis1606344652148&language=en_US&topicId=god1583359152535.html), [Permission Profiles](https://support.docusign.com/s/document-item?_LANG=enus&bundleId=pik1583277475390&language=en_US&topicId=pof1583277362435.html): phân quyền admin/toàn bộ hoặc phạm vi giới hạn; profiles gắn quyền cho user và phụ thuộc plan. Không sao chép granular enterprise levels.
- DS-IDENT-04 [Add an Organization Administrator](https://support.docusign.com/s/document-item?bundleId=rrf1583359212854&language=en_US&topicId=cvy1583359150599.html), [User Management](https://support.docusign.com/s/document-item?_LANG=enus&bundleId=rrf1583359212854&language=en_US&topicId=gig1583359180061.html): mời admin qua email and activate membership, quản lý membership/profile theo phạm vi.
- DS-IDENT-05 [Share Access with Other Users](https://support.docusign.com/s/document-item?_LANG=esxm&bundleId=pik1583277475390&language=en_US&topicId=ddd1660785625415.html): chia sẻ quản lý/gửi envelope thay cho user có quyền; đồ án chọn grant ACL tài liệu, không implement gửi thay hoặc ký thay. Không khẳng định cùng model với DocuSign.
- DS-IDENT-06 [Why am I being asked to verify my identity when logging in from a new device?](https://support.docusign.com/s/articles/Why-am-I-being-asked-to-verify-my-identity-when-logging-in-from-a-new-device?language=en_US): xác minh đăng nhập thiết bị mới là kiểm soát account, không đồng nghĩa proofing cho CA.

**Documenso – đọc file source bằng GitHub connector tại commit [1af80278910157ec04783552cfeafd2ce017fbad](https://github.com/documenso/documenso/commit/1af80278910157ec04783552cfeafd2ce017fbad) (22/12/2026).** 
1. [packages/auth/server/routes/email-password.ts](https://github.com/documenso/documenso/blob/1af80278910157ec04783552cfeafd2ce017fbad/packages/auth/server/routes/email-password.ts): route authorize/signup, so sánh password, CSRF/captcha/rate-limit, TOTP/backup code và email verification trước authorize; enqueue email. Kết luận hướng F01-01..03; không sao chép ngưỡng cụ thể.
2. [packages/lib/server-only/user/verify-email.ts](https://github.com/documenso/documenso/blob/1af80278910157ec04783552cfeafd2ce017fbad/packages/lib/server-only/user/verify-email.ts): token kiểm expired/completed, update emailVerified, hoàn thành verification tokens cùng transaction. Source dùng verification token/link, không khẳng định OTP.
3. [apps/remix/app/routes/_unauthenticated+/verify-email.$token.tsx](https://github.com/documenso/documenso/blob/1af80278910157ec04783552cfeafd2ce017fbad/apps/remix/app/routes/_unauthenticated%2B/verify-email.$token.tsx): UI xử lý loading, not found, expired, verified, already verified, error toast; áp dụng trạng thái xác minh email S02.
4. [packages/prisma/schema.prisma](https://github.com/documenso/documenso/blob/1af80278910157ec04783552cfeafd2ce017fbad/packages/prisma/schema.prisma#L39-L65): User tách account/session/passwordResetTokens; [VerificationToken](https://github.com/documenso/documenso/blob/1af80278910157ec04783552cfeafd2ce017fbad/packages/prisma/schema.prisma#L158-L169), [Session](https://github.com/documenso/documenso/blob/1af80278910157ec04783552cfeafd2ce017fbad/packages/prisma/schema.prisma#L382-L397), [Organisation/Member](https://github.com/documenso/documenso/blob/1af80278910157ec04783552cfeafd2ce017fbad/packages/prisma/schema.prisma#L885-L985), [Team](https://github.com/documenso/documenso/blob/1af80278910157ec04783552cfeafd2ce017fbad/packages/prisma/schema.prisma#L1119-L1142): schema chứng minh tách user, org/group, member, team, token; không copy schema vật lý.
5. [packages/lib/server-only/user/create-user.ts](https://github.com/documenso/documenso/blob/1af80278910157ec04783552cfeafd2ce017fbad/packages/lib/server-only/user/create-user.ts): lower-case email, password hash, hook tạo personal organisation; đề xuất unique normalized + idempotent provisioning tránh orphan.
6. [packages/lib/server-only/organisation/create-organisation.ts](https://github.com/documenso/documenso/blob/1af80278910157ec04783552cfeafd2ce017fbad/packages/lib/server-only/organisation/create-organisation.ts): transaction khởi tạo org/settings/groups và membership role ADMIN, hàm tạo personal org + team. Đồ án gộp workspace, bỏ billing, team hierarchy.
7. [packages/lib/server-only/organisation/accept-organisation-invitation.ts](https://github.com/documenso/documenso/blob/1af80278910157ec04783552cfeafd2ce017fbad/packages/lib/server-only/organisation/accept-organisation-invitation.ts): token + status, tìm user theo invited email, tạo membership/group và đánh accepted; có billing constraint. Không kết luận có đủ security check vì chưa audit toàn chuỗi. TrustSign bổ sung verified-session/email binding, expiry, atomic, replay.
8. [packages/trpc/server/organisation-router/accept-organisation-member-invite.ts](https://github.com/documenso/documenso/blob/1af80278910157ec04783552cfeafd2ce017fbad/packages/trpc/server/organisation-router/accept-organisation-member-invite.ts): router gọi accept invitation; không khẳng định invitation flow hoàn toàn secure.
9. [packages/trpc/server/organisation-router/find-organisation-members.ts](https://github.com/documenso/documenso/blob/1af80278910157ec04783552cfeafd2ce017fbad/packages/trpc/server/organisation-router/find-organisation-members.ts): authenticated list, scoped organisation query, pagination/filter/search, derive role from groups.
10. [packages/trpc/server/admin-router/get-admin-team.ts](https://github.com/documenso/documenso/blob/1af80278910157ec04783552cfeafd2ce017fbad/packages/trpc/server/admin-router/get-admin-team.ts): adminProcedure, team query, scoped members and pending invites. Không suy ra mọi admin data access phù hợp; TrustSign tối thiểu metadata.
11. [packages/lib/server-only/team/create-team-email-verification.ts](https://github.com/documenso/documenso/blob/1af80278910157ec04783552cfeafd2ce017fbad/packages/lib/server-only/team/create-team-email-verification.ts): kiểm quyền manage team, token verify email team, expiry, transaction và gửi mail ngoài transaction; nguồn tham khảo tách email identity.
**Coverage:** 11 unique source paths fetched theo pinned SHA; quan sát tĩnh các phần nêu trên, chưa chạy ứng dụng, chưa chạy test, chưa audit security/dependencies toàn repo, chưa xác minh UI dashboard trực tiếp và chưa đọc toàn bộ repo. Tài liệu hỗ trợ chính thức trên được xem qua excerpts. Screens và yêu cầu dashboard/admin của TrustSign ở đây là thiết kế đề xuất. Ảnh DocuSign hai bước theo mô tả user trước đó, không mở ảnh gốc trong nhánh nghiên cứu này.

## Document / template / source files
### A1. Documenso — nguồn mã thực tế
Snapshot GitHub connector: main, commit [1af80278910157ec04783552cfeafd2ce017fbad](https://github.com/documenso/documenso/commit/1af80278910157ec04783552cfeafd2ce017fbad), commit 2026-12-22. Tìm code theo tên envelope editor, updateEnvelope, sau đó fetch file với ref chính xác. Đọc các file dưới, không chạy hệ thống.

- DM-01: [packages/prisma/schema.prisma, L461–549](https://github.com/documenso/documenso/blob/1af80278910157ec04783552cfeafd2ce017fbad/packages/prisma/schema.prisma#L461-L549) khai báo Envelope type DOCUMENT/TEMPLATE, liên kết EnvelopeItem[] (order, DocumentData), recipients, fields, team và folder. L570–623 có DocumentData, metadata subject/message, PARALLEL/SEQUENTIAL, expiry/reminder. [L659–749](https://github.com/documenso/documenso/blob/1af80278910157ec04783552cfeafd2ce017fbad/packages/prisma/schema.prisma#L659-L749) có role SIGNER, VIEWER, APPROVER, CC, ASSISTANT, recipient status/order và Field gắn envelope item, recipient, page, geometry. L787–799 lưu typedSignature/signatureImageAsBase64 trong Signature; **không được suy từ model đó rằng mỗi người có khóa PKI riêng hoặc đã tạo chữ ký mật mã**.
- DM-02: [create-envelope.ts L224–279](https://github.com/documenso/documenso/blob/1af80278910157ec04783552cfeafd2ce017fbad/packages/lib/server-only/envelope/create-envelope.ts#L224-L279): phiên bản legacy V1 chỉ một item, V2 khác; code normalize PDF có thể tạo file mới. Không đồng nhất internalVersion của sản phẩm với DocumentVersion của đồ án. [L291–319](https://github.com/documenso/documenso/blob/1af80278910157ec04783552cfeafd2ce017fbad/packages/lib/server-only/envelope/create-envelope.ts#L291-L319) kiểm tra quyền action auth và tương thích role; L427–463 tạo envelope, items trong transaction. Học cách tách draft/định tuyến/item; không sao chép chính sách gói doanh nghiệp hay khóa ngoài.
- DM-03: [send-document.ts L199–246](https://github.com/documenso/documenso/blob/1af80278910157ec04783552cfeafd2ce017fbad/packages/lib/server-only/document/send-document.ts#L199-L246) chọn order, luồng TSP cụ thể chuyển PARALLEL về SEQUENTIAL, kiểm tra email khi có yêu cầu xác thực. [L279–290, L445–478](https://github.com/documenso/documenso/blob/1af80278910157ec04783552cfeafd2ce017fbad/packages/lib/server-only/document/send-document.ts#L445-L478) cho thấy expiry trên recipient và cập nhật PENDING. Kinh nghiệm: tách preflight, render trước gửi, lưu trạng thái và phân phối; chưa chứng minh đầy đủ guarantee atomic giữa object storage/DB/email. [update-envelope.ts L212–225](https://github.com/documenso/documenso/blob/1af80278910157ec04783552cfeafd2ce017fbad/packages/lib/server-only/envelope/update-envelope.ts#L212-L225) cho phép sửa title draft/pending; đề xuất đồ án nghiêm hơn, không đổi nội dung/as-sent metadata sau send.
- DM-04: [EnvelopeEditor L40–88](https://github.com/documenso/documenso/blob/1af80278910157ec04783552cfeafd2ce017fbad/apps/remix/app/components/general/envelope-editor/envelope-editor.tsx#L40-L88) có 3 bước Document & Recipients → Add Fields → Preview; [L402–449](https://github.com/documenso/documenso/blob/1af80278910157ec04783552cfeafd2ce017fbad/apps/remix/app/components/general/envelope-editor/envelope-editor.tsx#L402-L449) có hành động duplicate, save as template, download. [EnvelopeEditorProvider L262–315](https://github.com/documenso/documenso/blob/1af80278910157ec04783552cfeafd2ce017fbad/packages/lib/client-only/providers/envelope-editor-provider.tsx#L262-L315) cập nhật recipients/fields/items với mutation/debounced autosave; khi danh sách recipient thay đổi có lọc field theo recipient. Đề xuất bước wizard và lưu nháp có chỉ báo trạng thái; không ngầm định có layout hay tính năng AI giống DocuSign.

### A2. DocuSeal — nguồn mã thực tế
Snapshot GitHub connector: master, commit [9147d81883d646429e0f069a3d31e0cda8a376c5](https://github.com/docusealco/docuseal/commit/9147d81883d646429e0f069a3d31e0cda8a376c5), commit 2026-12-21. Tìm TemplateBuilder / submitters_order rồi fetch tại commit cố định.

- DS-01: [app/models/template.rb L44–82](https://github.com/docusealco/docuseal/blob/9147d81883d646429e0f069a3d31e0cda8a376c5/app/models/template.rb#L44-L82) Template thuộc account/author/folder, fields/schema/submitters serialized JSON; có documents, template versions, submissions, archive. [app/models/submission.rb L48–74](https://github.com/docusealco/docuseal/blob/9147d81883d646429e0f069a3d31e0cda8a376c5/app/models/submission.rb#L48-L74) có template_fields/schema/submitters riêng, attachments preview/documents/audit trail; L119–125 có order random/preserved và expiry. Đây là căn cứ cho mẫu và lần dùng mẫu là hai khái niệm riêng, không chứng minh rằng tất cả snapshot luôn immutable trong DocuSeal.
- DS-02: [app/controllers/templates_controller.rb L103–119](https://github.com/docusealco/docuseal/blob/9147d81883d646429e0f069a3d31e0cda8a376c5/app/controllers/templates_controller.rb#L103-L119) cho phép thuộc tính required, readonly, default_value, validation, areas có attachment/page/x/y/w/h, submitter uuid. [L72–84](https://github.com/docusealco/docuseal/blob/9147d81883d646429e0f069a3d31e0cda8a376c5/app/controllers/templates_controller.rb#L72-L84) có archive và hard delete. App này chọn archive mặc định, không sao chép hard delete production.
- DS-03: [app/controllers/submissions_controller.rb L110–135](https://github.com/docusealco/docuseal/blob/9147d81883d646429e0f069a3d31e0cda8a376c5/app/controllers/submissions_controller.rb#L110-L135) tạo submissions từ template và submitters, preserve order có tùy chọn. [app/models/submitter.rb L115–127](https://github.com/docusealco/docuseal/blob/9147d81883d646429e0f069a3d31e0cda8a376c5/app/models/submitter.rb#L115-L127) nhận biết field signature/initials thuộc submitter, viewer. [lib/submitters/authorized_for_form.rb L9–27](https://github.com/docusealco/docuseal/blob/9147d81883d646429e0f069a3d31e0cda8a376c5/lib/submitters/authorized_for_form.rb#L9-L27) kiểm tra 2FA và order điều kiện. Học cách enforcement order server-side, không lấy mẫu thuật toán token/hash của repo làm yêu cầu bảo mật.
- DS-04: [app/javascript/template_builder/builder.vue L95–143](https://github.com/docusealco/docuseal/blob/9147d81883d646429e0f069a3d31e0cda8a376c5/app/javascript/template_builder/builder.vue#L95-L143) có drawer fields, selectedSubmitter, add/remove, drag. [L605–685](https://github.com/docusealco/docuseal/blob/9147d81883d646429e0f069a3d31e0cda8a376c5/app/javascript/template_builder/builder.vue#L605-L685) có Dropzone, zoom, sortedDocuments, document field areas, onDropfield. [app/views/templates/edit.html.erb L11–15](https://github.com/docusealco/docuseal/blob/9147d81883d646429e0f069a3d31e0cda8a376c5/app/views/templates/edit.html.erb#L11-L15) truyền autosave, accept types, send button theo quyền, revisions menu. Đồ án chỉ nhận PDF, editor desktop trước, mobile drawer để đọc hoặc xem trước; không cần copy toàn bộ builder.

**Coverage:** 6 file Documenso được fetch nội dung đầy đủ (schema; create-envelope; update-envelope; send-document; EnvelopeEditor; EnvelopeEditorProvider) và 8 file DocuSeal (Template, Submission, Submitter models; TemplatesController; SubmissionsController; builder.vue; edit.html.erb; AuthorizedForForm). Ngoài ra đọc 100 dòng đầu db/schema.rb của DocuSeal nhưng không dùng làm căn cứ cho quan hệ chi tiết. Một số đường dẫn dự đoán 404: create-document.ts, distribute-envelope.ts, create-template.ts, create-field.ts, app/javascript/components/template_builder.vue; đã tìm lại file phù hợp qua search. Tổng cộng 14 file đọc full, 1 partial, 5 lần fetch thất bại trong lượt đầu. Không thực hiện checkout, runtime, UI screenshot, e2e, đầy đủ repository/license audit. Không xác minh toàn bộ UI, trường nâng cao, ACL end-to-end, PDF chuẩn hóa có phá chữ ký, bản quyền thương mại, hoặc tính an toàn của implementation. Các đề xuất dưới đây không khẳng định các tính năng hiện có đồng nhất với sản phẩm tham khảo.

## Signing / security / PKI
- [DS09A] [Docusign envelope statuses](https://developers.docusign.com/docs/esign-rest-api/esign101/concepts/envelopes/status-codes/) và [DS09B] [recipient statuses](https://developers.docusign.com/docs/esign-rest-api/esign101/concepts/recipients/status-codes/): xác minh từ tài liệu hai hệ trạng thái riêng, sent không chứng minh email đã tới. TrustSign đề xuất tách cancel và expiry dù Docusign dùng voided cho cả hai.
- [DS09C] [EnvelopeRecipients](https://developers.docusign.com/docs/esign-rest-api/reference/envelopes/enveloperecipients/) và [DS09D] [delayed routing](https://developers.docusign.com/docs/esign-rest-api/esign101/concepts/recipients/delayed-routing/): recipient roles, routing order, decline chặn các bước sau. [DS10A] [Recipient view API](https://developers.docusign.com/docs/esign-rest-api/reference/envelopes/envelopeviews/createrecipient/): session trải nghiệm riêng recipient, timeout, ID-check failure, terminal readonly.
- [DM01] Documenso commit **1af80278910157ec04783552cfeafd2ce017fbad**, xác minh bằng GitHub connector. Đọc 4 tệp tại đúng SHA: [signing-workflow.mdx](https://github.com/documenso/documenso/blob/1af80278910157ec04783552cfeafd2ce017fbad/apps/docs/content/docs/concepts/signing-workflow.mdx) (prepare/send/notify/action/seal; signer/approver/viewer/assistant/CC, routing nhóm); [packages/signing/index.ts](https://github.com/documenso/documenso/blob/1af80278910157ec04783552cfeafd2ce017fbad/packages/signing/index.ts) (cached signer chọn local hoặc gcloud-hsm, CAdES detached, tùy TSA/LTV); [transports/local.ts](https://github.com/documenso/documenso/blob/1af80278910157ec04783552cfeafd2ce017fbad/packages/signing/transports/local.ts) (P12Signer từ file/env); [seal-document.handler.ts](https://github.com/documenso/documenso/blob/1af80278910157ec04783552cfeafd2ce017fbad/packages/lib/jobs/definitions/internal/seal-document.handler.ts) (kiểm required fields/recipient completion, chuẩn bị PDF, certificate/audit PDF tùy chọn, ký và transaction cập nhật artifact/state, có nhánh TSP khác chưa truy vết). **Quan sát source**: đường seal chuẩn dùng signer cấu hình sau completion, không tương đương khóa cá nhân từng recipient; không sao chép flatten/reseal sau khi có chữ ký cá nhân. Chưa chạy source, chưa đọc cả repo hoặc nhánh TSP; không xác nhận mọi tính năng Documenso. DocuSeal agent khác khảo sát.
- [OBA01] [Transit 2.5.x](https://openbao.org/docs/2.5.x/secrets/transit/); [OBA02] [Transit API next](https://openbao.org/docs/next/api/secret/transit/); [OBA03] [OpenBao 2.1 release notes](https://openbao.org/community/release-notes/2-1-0/); [OBA04] [PKI considerations](https://openbao.org/docs/next/secrets/pki/considerations/); [OBA05] [PKI 2.5.x](https://openbao.org/docs/2.5.x/secrets/pki/). Tài liệu xác minh Transit sign/verify, ACL, CSR/key certificate storage (từ 2.1), PKI ký CSR và revoke. D02 pin stable version, thử key type/CSR/chain, CMS input/prehashed; không lấy API next làm bằng chứng đã chạy. PKI cấp cert trên CSR của key Transit, không mặc định PKI issue tạo key khác là cùng khóa.
- [STD01] [ETSI EN 319 142-1 v1.3.1](https://www.etsi.org/deliver/etsi_en/319100_319199/31914201/01.03.01_60/en_31914201v010301p.pdf), [STD02] [pyHanko v0.29.1 validation](https://docs.pyhanko.eu/en/v0.29.1/cli-guide/validation.html): incremental revisions thêm sau không nằm trong ByteRange chữ ký cũ; cần phân tích thay đổi cho phép, pyHanko không chứng nhận đầy đủ structural PAdES profile. [RFC5280](https://www.rfc-editor.org/rfc/rfc5280), [RFC5652](https://www.rfc-editor.org/rfc/rfc5652), [RFC3161](https://www.rfc-editor.org/rfc/rfc3161) tham chiếu D02 (chưa rà từng điều khoản). Chưa test PDF, chưa khảo sát live UI, không kết luận pháp lý VN. Tất cả requirement sau là đề xuất TrustSign.

## AI / agreement / notification
Ngày tra cứu 24/12/2026. Ký hiệu: [V] quan sát từ nguồn chính thức công khai; [P] đề xuất cho đồ án; [OPEN] chưa xác minh/chốt. Các chức năng có thể tùy gói Docusign, không áp dụng suy diễn rằng mọi màn hình/gói đều có.
| ID nguồn | Nguồn | Phát hiện [V] | Áp dụng [P] |
|---|---|---|---|
| SRC-AI-01 | [Docusign IAM](https://www.docusign.com/intelligent-agreement-management) | Nền tảng bao phủ chuẩn bị, ký đến quản lý và tìm hiểu nội dung hợp đồng; trang mô tả kho tìm kiếm và ngày/ nghĩa vụ. | M05, M06, M15–17: một vòng đời liên kết; bỏ CLM hoàn chỉnh. |
| SRC-AI-02 | [Agreement Manager](https://www.docusign.com/products/platform/agreement-manager) | Kho hợp đồng đã hoàn tất, trích xuất dữ liệu bằng AI, báo cáo, quyền truy cập, audit, quản lý nghĩa vụ/gia hạn; chỉ trong một số gói IAM. | F15-03, F17-01…03, F16-03/04. Không nhân bản nội dung PDF sang kho thứ hai. |
| SRC-AI-03 | [Iris](https://www.docusign.com/products/platform/ai) | AI phân tích nội dung phi cấu trúc, điều khoản, nghĩa vụ và thời hạn; review trợ giúp người dùng, không thay thế đánh giá. | F15-03, F16-01/02; không tái hiện năng lực agent doanh nghiệp hay cam kết độ chính xác/ROI. |
| SRC-AI-04 | [Hướng dẫn AI Summary & Q&A](https://www.docusign.com/learn/how-to-summarize-a-contract-with-docusign-ai) | Hướng dẫn đăng nhập/tải hợp đồng, mở tóm tắt cạnh PDF, xem highlight có vị trí nguồn, hỏi tiếp trong sidebar rồi ký hoặc yêu cầu sửa. | F16-02: viewer + panel, trích dẫn trang, người ký chủ động quyết định. Không có bằng chứng từ trang này rằng mọi signer khách/bên ngoài đều được dùng AI. |
| SRC-AI-05 | [Workflow Builder](https://www.docusign.com/products/platform/workflow-builder) | Cho phép xây quy trình trước/sau ký, tiếp nhận, tạo tài liệu, định tuyến theo điều kiện, tích hợp công cụ. | M09: giữ luồng chuẩn, M20 hoãn bộ thiết kế quy trình no-code và tích hợp. |
| SRC-AI-06 | [REST Envelope update](https://developers.docusign.com/docs/esign-rest-api/v2/reference/envelopes/envelopes/update/), [recipient status](https://developers.docusign.com/docs/esign-rest-api/esign101/concepts/recipients/status-codes/) | API trình bày cấu hình nhắc/hết hạn và trạng thái người nhận; thông báo gửi đi không đồng nghĩa người nhận đã đọc/ký. | M18: thông báo không phải nguồn trạng thái envelope. |
| SRC-AI-07 | [Lewis et al., RAG, 2020](https://arxiv.org/abs/2005.11401) | Nghiên cứu kết hợp truy xuất nguồn ngoài với mô hình sinh ngôn ngữ, provenance là vấn đề cần xử lý. | Tách truy xuất và sinh câu trả lời; không suy ra RAG tự đảm bảo chính xác. |
| SRC-AI-08 | [OWASP LLM01:2025 Prompt Injection](https://genai.owasp.org/llmrisk/llm01-prompt-injection/), [LLM01:2026](https://genai.owasp.org/llm2026/llm012026-prompt-injection/) | Nội dung file có thể đưa chỉ dẫn gián tiếp; cô lập quyền và dữ liệu, kiểm tra đầu ra, không tin hành động của mô hình. | BR-AI-05, tests chống injection và hành động vượt quyền. |
| SRC-AI-09 | [OWASP LLM08:2025 Vector and Embedding Weaknesses](https://genai.owasp.org/llmrisk/llm082025-vector-and-embedding-weaknesses/), [LLM02:2025 Sensitive Information Disclosure](https://genai.owasp.org/llmrisk/llm022025-sensitive-information-disclosure/) | Rủi ro truy xuất khác tenant, vector bị lạm dụng, lộ nội dung mật; prompt đơn thuần không phải quyền truy cập. | BR-AI-01,02,06,08; kiểm tra ACL độc lập với LLM. |
| SRC-AI-10 | [Es et al., RAGAS, 2023](https://arxiv.org/abs/2309.15217) | Đánh giá riêng chất lượng retrieval, mức bám nguồn và chất lượng sinh đáp án. | Đo retrieval, correctness, citation/grounding, abstention, security; không dựa duy nhất một điểm LLM judge. |
**Giới hạn khảo sát:** Đã đọc public product/guide/API pages nêu trên và nội dung abstract bài RAG/RAGAS; chưa đăng nhập/gói trả phí Docusign, chưa thao tác signing portal thực tế; chưa xem nguồn code Docusign, không có bằng chứng về model/index/ACL implementation, latency, chính sách lưu liệu. Nguồn screenshot hai ảnh do người dùng cung cấp thuộc phần quan sát UI của nhóm khác; riêng ở đây không tuyên bố đã trực tiếp xem hai ảnh. Không dùng URL trang marketing làm bằng chứng kiến trúc.

## UI source coverage and two screenshots
- **OBS**: thực sự quan sát ảnh do người dùng cung cấp; chỉ kết luận những gì có trên ảnh.
- **DOC**: tài liệu chính thức công khai hoặc source thực sự đọc ở revision cố định; không đồng nghĩa mọi tính năng đều bật ở mọi tier.
- **PROPOSED**: giải pháp của đồ án, chưa thực thi; không gắn nhãn là tính năng đã có của sản phẩm tham chiếu.

### 1.1 DocuSign: hai ảnh Library đã mở trực tiếp

| Mã | Quan sát trực tiếp | Bài học thiết kế đề xuất |
|---|---|---|
| UX-OBS-01 | File ảnh đăng ký: modal hai cột, chỉ dẫn bước 2/3, tiêu đề “Check your email”, mã xác nhận tạm thời, hai liên kết gửi lại mã/đổi địa chỉ, nút Next; khung minh họa ở phải, nền bị che. | Tiến trình đơn giản, giữ một nhiệm vụ một màn; mã hết hạn/gửi lại có trạng thái rõ; email hiển thị rút gọn, tuyệt đối không lưu/hiển thị mã thật trong tài liệu nghiên cứu. |
| UX-OBS-02 | File ảnh ký: top bar chỉ dẫn kéo-thả field, nút Finish; cột trái có Signature, Initial, Stamp, Date Signed, Name, Email, Company, Title, Text, Checkbox; giữa là tài liệu và field gắn trên trang. | Layout chuyên biệt khác giao diện quản trị, phân biệt authoring với recipient signing; danh sách field có nhãn độc lập, thao tác không chỉ kéo-thả. |
| UX-OBS-03 | Cột phải ghi “AI Legal Insights”, có nhãn Rocket Lawyer, phần trả lời giới thiệu kết nối luật sư, input, cảnh báo AI thử nghiệm. Thanh công cụ ngoài cùng có Summarize, Search, View Pages, Download, Print, Get Legal Help và zoom; footer ngôn ngữ/điều khoản/quyền riêng tư. | Duy trì ngữ cảnh đọc PDF khi mở panel AI; nhãn AI và giới hạn rõ, dẫn nguồn về trang cụ thể; không đưa chức năng giới thiệu luật sư vào MVP. |

Nguồn OBS nội bộ: ảnh Đăng kí - Copy.webp (ảnh do người dùng cung cấp, Library riêng) và chat với ai pháp luật khi kí - Copy.webp (ảnh do người dùng cung cấp, Library riêng). Không sao chép hoặc phân phối ảnh có thông tin cá nhân, mã xác nhận, nội dung tài liệu, browser URL. Không có bằng chứng từ ảnh về phương thức khóa riêng, xác minh danh tính pháp lý, RAG thực tế, hay gói DocuSign. Phân biệt hình thức trang self-sign/placement trên ảnh với signing portal của một envelope cố định; không cho recipient thêm field tự do chỉ vì ảnh có palette.

### 1.2 Đối chiếu ba sản phẩm (DOC)

| Pattern | Căn cứ DocuSign | Căn cứ Documenso | Căn cứ DocuSeal | Đề xuất, lý do |
|---|---|---|---|---|
| Onboarding, authentication | OBS-01; [eSignature features](https://www.docusign.com/products/electronic-signature/features) nêu các lựa chọn xác thực signer | [User Guide](https://docs.documenso.com/docs/users) mô tả tài khoản, hồ sơ, 2FA/passkeys | Chưa kiểm tra full onboarding UI | Giữ xác minh email tách khỏi xác minh danh tính cấp chứng thư và authorization khi ký. |
| Navigation | [IAM](https://www.docusign.com/intelligent-agreement-management), [Workflow Builder](https://www.docusign.com/products/platform/workflow-builder) là nhóm sản phẩm, không phải sơ đồ sidebar thực tế | UXS01: nav desktop gắn Documents, Templates với team URL; search/shortcut | Chưa đọc nav tổng; template-centric có căn cứ ở UXS05 | Sidebar theo workspace; đường dẫn chứa workspaceId; người ngoài không thấy sidebar quản trị. |
| Envelope authoring | [Sending Documents for Signature](https://support.docusign.com/s/document-item?bundleId=ulp1643236876813&language=en_US&topicId=lak1578456412477.html): tạo envelope hoặc template/draft, upload, recipients, message, fields, preview/send | [Send Your First Document](https://docs.documenso.com/docs/users/getting-started/send-first-document) mô tả PDF, recipients, order, fields, tracking | UXS05, UXS06: template builder với danh sách tài liệu, field, selected submitter và properties | Wizard chia bước để kiểm soát validation và resume draft; template đơn giản chỉ là nguồn copy, không ngầm sửa hồ sơ đang ký. |
| Field editor | [Add Fields to Documents](https://support.docusign.com/s/document-item?bundleId=ulp1643236876813&language=en_US&topicId=odn1578456409392.html) mô tả trường theo recipient, thuộc tính, keyboard controls; [Add Recipients](https://support.docusign.com/s/document-item?bundleId=ulp1643236876813&language=en_US&topicId=sqo1578456318623.html) mô tả role/routing | [Send Your First Document](https://docs.documenso.com/docs/users/getting-started/send-first-document) mô tả kéo field Signature, ít nhất một field/signing recipient | UXS05–06: selected submitter, field settings có default, pattern, min/max tùy type; mobile drawer | Cột trái palette + recipient selector, giữa PDF, phải thuộc tính; field gắn document version/page/recipient. Không prefill ngầm, không nhầm field ảnh với chữ ký PAdES. |
| Signing portal | [AI-Assisted Signing Features](https://support.docusign.com/s/document-item?bundleId=yca1573855023892&language=en_US&topicId=dvd1751051359819.html) nêu summary/Q&A/citation trong ký, ngoài OBS-02 | UXS02–03: portal layout, sidebar hướng dẫn, field còn lại, chọn nhiều file, widget mobile và nhãn thao tác theo recipient | UXS07: screen reader mode, chuyển qua field, chặn hoàn tất khi còn field bắt buộc; UXS08: bước verification có loading/error/redirect | Trang tối giản, actor-specific; đếm trường bắt buộc, điều hướng đến lỗi, không đưa AI vào đường bắt buộc khi dịch vụ hỏng; xác nhận ý chí rõ. |
| Template | [Create a Template](https://www.docusign.com/blog/quick-tip-creating-templates) nêu roles và field placements | [Create Templates](https://docs.documenso.com/docs/users/templates/create): PDF, role placeholders, fields, settings | UXS05–06: editor thiên về template và cấu hình field | Mẫu là reusable configuration. Dùng mẫu để tạo draft mới; tách template khỏi DocumentVersion và sent envelope. |
| Tracking, evidence | [eSignature features](https://www.docusign.com/products/electronic-signature/features) nêu certificate of completion | UXS04: danh sách recipient role, trạng thái/biểu tượng, thao tác modify nếu workflow cho phép | UXS07: progress/complete; chưa kiểm tra audit UI | Envelope detail có timeline, recipient status; certificate of completion là evidence, không đồng nhất với X.509 certificate; verification tách ít nhất integrity/signature/cert trust. |
| AI repository | [Agreement Manager](https://www.docusign.com/products/platform/agreement-manager), [Iris](https://www.docusign.com/products/platform/ai) mô tả tìm kiếm/extraction/nghĩa vụ/renewal, không phải xác nhận quyền pháp lý | Chưa xác minh tương đương | Chưa xác minh tương đương | Search/repository có metadata xác nhận bởi người dùng; Q&A dựa phiên bản/ACL. Nghĩa vụ/renewal Phase 2; không hứa legal advice. |

### 1.3 Source code evidence đã đọc (DOC)

Hai tree GitHub được lấy từ đúng commit, đều báo truncated=false (3895 entry Documenso; 1277 entry DocuSeal, gồm cả thư mục và file). Đọc cụ thể 8 file dưới đây, không phải khảo sát toàn repository, không launch app hoặc chạy test:

| Mã | Repo + SHA/pinned link | Phạm vi căn cứ |
|---|---|---|
| UXS01 | [Documenso app-nav-desktop.tsx L30–108](https://github.com/documenso/documenso/blob/1af80278910157ec04783552cfeafd2ce017fbad/apps/remix/app/components/general/app-nav-desktop.tsx#L30-L108) | Route/team scope, Documents/Templates và search shortcut, layout desktop. |
| UXS02 | [document-signing-page-view-v2.tsx L48–276](https://github.com/documenso/documenso/blob/1af80278910157ec04783552cfeafd2ce017fbad/apps/remix/app/components/general/document-signing/document-signing-page-view-v2.tsx#L48-L276) | Envelope context, role, required fields, collapsible sidebar, file selector, PDF. |
| UXS03 | [document-signing-mobile-widget.tsx L31–128](https://github.com/documenso/documenso/blob/1af80278910157ec04783552cfeafd2ce017fbad/apps/remix/app/components/general/document-signing/document-signing-mobile-widget.tsx#L31-L128) | Mobile bottom widget, nhãn theo role, trường còn lại, nút hoàn tất. |
| UXS04 | [document-page-view-recipients.tsx L48–231](https://github.com/documenso/documenso/blob/1af80278910157ec04783552cfeafd2ce017fbad/apps/remix/app/components/general/document/document-page-view-recipients.tsx#L48-L231) | Danh sách/trạng thái recipient, conditional edit, status badge. |
| UXS05 | [DocuSeal builder.vue L30–145](https://github.com/docusealco/docuseal/blob/9147d81883d646429e0f069a3d31e0cda8a376c5/app/javascript/template_builder/builder.vue#L30-L145) | MobileDrawer, list tài liệu/upload, selected submitter, field component và add fields. |
| UXS06 | [field_settings.vue L1–200](https://github.com/docusealco/docuseal/blob/9147d81883d646429e0f069a3d31e0cda8a376c5/app/javascript/template_builder/field_settings.vue#L1-L200) | Field properties, default, validation regex, min/max. Không suy diễn cơ chế server. |
| UXS07 | [submission_form/form.vue L1–130](https://github.com/docusealco/docuseal/blob/9147d81883d646429e0f069a3d31e0cda8a376c5/app/javascript/submission_form/form.vue#L1-L130) | Accessibility mode, step navigation và disable hoàn tất khi thiếu required field. |
| UXS08 | [submission_form/verification_step.vue L1–200](https://github.com/docusealco/docuseal/blob/9147d81883d646429e0f069a3d31e0cda8a376c5/app/javascript/submission_form/verification_step.vue#L1-L200) | Verification step, loading/error/redirect và provider widget; không chứng minh provider active ở mọi deployment. |

Tree refs: [Documenso snapshot](https://api.github.com/repos/documenso/documenso/git/trees/1af80278910157ec04783552cfeafd2ce017fbad?recursive=1), [DocuSeal snapshot](https://api.github.com/repos/docusealco/docuseal/git/trees/9147d81883d646429e0f069a3d31e0cda8a376c5?recursive=1). Hạn chế: chưa triển khai/đăng nhập tài khoản DocuSign, Documenso, DocuSeal trực tiếp; không xác minh các trạng thái theo gói, không test accessibility/chữ ký từ các source. Chưa kiểm tra chi tiết org dashboard/admin của mọi sản phẩm. Thiết kế TrustSign bên dưới là PROPOSED.

## Methodology and KMAEdu
Phạm vi: tree + mẫu đại diện, GitHub connector GET read-only, không clone repo, không chạy code; tất cả nhóm đường dẫn yêu cầu KMAEdu được tìm thấy. Tree có 147 file trong docs; 16/147 ở dưới đã đọc trực tiếp, cộng bốn tệp root = 20 nội dung. Các tệp còn lại chỉ xác minh tồn tại, chưa xác minh nội dung. Đừng dùng % này như tỷ lệ chất lượng hay phủ nghiệp vụ. Snapshot SHA ở trên.

| Nhóm yêu cầu | Tổng file tại snapshot | Nội dung đã đọc (permalink) | Trạng thái |
|---|---:|---|---|
| AGENTS | 1 | [AGENTS.md](https://github.com/tgiap04/kmaedu/blob/4132ccb9266582526f23dfe48679f6f101e0c497/AGENTS.md) | Đọc trực tiếp |
| CLAUDE | 1 | [CLAUDE.md](https://github.com/tgiap04/kmaedu/blob/4132ccb9266582526f23dfe48679f6f101e0c497/CLAUDE.md) | Đọc trực tiếp |
| DESIGN | 1 | [DESIGN.md](https://github.com/tgiap04/kmaedu/blob/4132ccb9266582526f23dfe48679f6f101e0c497/DESIGN.md) | Đọc trực tiếp |
| ARCHITECTURE | 1 | [ARCHITECTURE.md](https://github.com/tgiap04/kmaedu/blob/4132ccb9266582526f23dfe48679f6f101e0c497/ARCHITECTURE.md) | Đọc trực tiếp |
| Index | 1 | [docs/index.md](https://github.com/tgiap04/kmaedu/blob/4132ccb9266582526f23dfe48679f6f101e0c497/docs/index.md) | Đọc trực tiếp |
| system | 5 | [overview](https://github.com/tgiap04/kmaedu/blob/4132ccb9266582526f23dfe48679f6f101e0c497/docs/system/overview.md); [architecture](https://github.com/tgiap04/kmaedu/blob/4132ccb9266582526f23dfe48679f6f101e0c497/docs/system/architecture-detail.md); [business rules](https://github.com/tgiap04/kmaedu/blob/4132ccb9266582526f23dfe48679f6f101e0c497/docs/system/business-rules.md); [permissions](https://github.com/tgiap04/kmaedu/blob/4132ccb9266582526f23dfe48679f6f101e0c497/docs/system/permissions.md); [glossary](https://github.com/tgiap04/kmaedu/blob/4132ccb9266582526f23dfe48679f6f101e0c497/docs/system/glossary.md) | 5/5 |
| features | 60 | [F002 business-context](https://github.com/tgiap04/kmaedu/blob/4132ccb9266582526f23dfe48679f6f101e0c497/docs/features/F002_Authentication/business-context.md); [technical-spec](https://github.com/tgiap04/kmaedu/blob/4132ccb9266582526f23dfe48679f6f101e0c497/docs/features/F002_Authentication/technical-spec.md); [screens](https://github.com/tgiap04/kmaedu/blob/4132ccb9266582526f23dfe48679f6f101e0c497/docs/features/F002_Authentication/screens.md); [edge-cases](https://github.com/tgiap04/kmaedu/blob/4132ccb9266582526f23dfe48679f6f101e0c497/docs/features/F002_Authentication/technical-spec.md#ca-kiểm-thử) | 4/60 |
| screens | 31 | [SCR008 spec](https://github.com/tgiap04/kmaedu/blob/4132ccb9266582526f23dfe48679f6f101e0c497/docs/screens/SCR008_LoginPage/spec.md) | 1/31 |
| flows | 4 | [FLOW003 exam-session](https://github.com/tgiap04/kmaedu/blob/4132ccb9266582526f23dfe48679f6f101e0c497/docs/flows/FLOW003_exam-session.md) | 1/4 |
| generated | 9 | [feature-list](https://github.com/tgiap04/kmaedu/blob/4132ccb9266582526f23dfe48679f6f101e0c497/docs/generated/feature-list.md); [permissions-matrix](https://github.com/tgiap04/kmaedu/blob/4132ccb9266582526f23dfe48679f6f101e0c497/docs/generated/permissions-matrix.md) | 2/9 |
| journals | 24 | [rebuild-spec completion](https://github.com/tgiap04/kmaedu/blob/4132ccb9266582526f23dfe48679f6f101e0c497/docs/journals/2026-06-06-rebuild-spec-completion.md) | 1/24 |
| .review-archive | 10 | [review-report](https://github.com/tgiap04/kmaedu/blob/4132ccb9266582526f23dfe48679f6f101e0c497/docs/.review-archive/2026-06-05T23-08-31Z/review-report.md) | 1/10 |

Chưa đọc tất cả feature, screen, flow, plan, lịch sử commit; chưa kiểm tra thực thi pipeline/validator; không có tuyên bố các kiến trúc trong tài liệu đều phù hợp đồ án. [Cây snapshot](https://github.com/tgiap04/kmaedu/tree/4132ccb9266582526f23dfe48679f6f101e0c497/docs) là nguồn đối chiếu. Tổng số file docs gồm cả file ngoài các nhóm liệt kê.

## Phương pháp bổ sung: Spec Kit / Kiro
- [Spec Kit README, fixed SHA](https://github.com/github/spec-kit/blob/571736d35db0f0611f2faf90bc0703f2eb632670/README.md#L102-L123) và [spec-driven.md](https://github.com/github/spec-kit/blob/571736d35db0f0611f2faf90bc0703f2eb632670/spec-driven.md#L17-L29).
- [Kiro Specs](https://kiro.dev/docs/specs/), [Kiro Steering](https://kiro.dev/docs/steering/).
- [WCAG 2.2](https://www.w3.org/TR/WCAG22/): tiêu chuẩn accessibility tham chiếu, mục tiêu chưa kiểm thử.

## Feature-driven context revision (2026-12-24)
Read-only GitHub verification confirmed `develop` still resolves to [4132ccb9266582526f23dfe48679f6f101e0c497](https://github.com/tgiap04/kmaedu/commit/4132ccb9266582526f23dfe48679f6f101e0c497). Reopened representative pinned excerpts of AGENTS, DESIGN, docs/index, F002 technical spec/edge cases, SCR008 screen spec and rebuild-spec journal; these support progressive entrypoints, business-rule → implementation → verification mapping, visual screen/state docs and drift journaling. They do not establish that every KMAEdu instruction is consistent or that any runtime test passes. Earlier coverage (20 documents directly read, including four root files) is recorded separately above; no wholesale clone/stack adoption. In particular, KMAEdu's observed auth instructions and old technical spec differ on cookie/localStorage; TrustSign retains its own first-party protected-cookie contracts, not those rules.

Registration security reference: [OWASP email validation/verification](https://cheatsheetseries.owasp.org/cheatsheets/Email_Validation_and_Verification_Cheat_Sheet.html), [USENIX Security 2022 pre-hijacked accounts study](https://www.usenix.org/conference/usenixsecurity22/presentation/sudhodanan). These support prevention of prior attacker-controlled credentials; TrustSign's revised S01 design still requires runtime verification.


---

# D01.02 — Competitive Analysis

Nghiên cứu ngày 24/12/2026. Nhãn **OBS** = xem ảnh trực tiếp; **DOC** = nguồn chính thức hoặc source code tại SHA cố định; **PROPOSED** = thiết kế TrustSign. Không đoán gói dịch vụ, không khẳng định các sản phẩm cùng mô hình PKI. Không chạy live product hay test source.

## 1. Product → Business → UI
| Giai đoạn | DocuSign (DOC; nguồn dưới) | Giá trị nghiệp vụ | Hướng kế thừa đề xuất |
|---|---|---|---|
| Prepare | eSignature templates, Web Forms, agreement preparation | giảm thời gian chuẩn bị, chuẩn hóa fields | builder PDF và template đơn giản (M05–08), bỏ Web Forms enterprise |
| Review | IAM/AI review, Workflow Builder | xem nội dung, xác minh nguồn, phê duyệt trước gửi/ký | RAG/citation, approval sau P0 (M09, M15–16) |
| Commit | eSignature, recipient routing, signer auth | gửi, ký, theo dõi thời điểm và vai trò | envelope snapshot + PKI cá nhân, sequential P0, không copy chứng thư platform (M09–14) |
| Manage | Agreement Manager, repository & search | quản bản hoàn tất và tìm dữ liệu | metadata, lọc cơ bản M05; dedicated agreement repo M17 sau core |
| Intelligence | Iris, AI Q&A, obligations and renewal workflows | khai thác dữ liệu hợp đồng | Q&A và tóm tắt grounded P0, extraction/renewal phase2 |
| Automation | Workflow Builder connects intake, conditional routing, pre/post-sign steps | phối hợp quy trình và công cụ | routing fixed core, không no-code enterprise builder |

Nguồn DOC: [eSignature Features](https://www.docusign.com/products/electronic-signature/features), [IAM](https://www.docusign.com/intelligent-agreement-management), [Agreement Manager](https://www.docusign.com/products/platform/agreement-manager), [Workflow Builder](https://www.docusign.com/products/platform/workflow-builder), [Developer Center](https://developers.docusign.com/). Phạm vi chức năng marketing khác với hành vi code; đối chiếu detail ở D01.18.

## 2. Đối chiếu open source
| Tham chiếu | Quan sát source tĩnh | Điểm nên lấy | Không sao chép |
|---|---|---|---|
| Documenso | authentication, model org/member, envelope/signing, source seal, PDF editor | state & routing, validation, UX, separation fields vs signing | đường seal signer cấu hình khác per-user signature, billing/team tier, physical schema |
| DocuSeal | template/submission/submitter, editor và field representation | template role slots, field mapping, reusable editor | không giả định đầy đủ PKI per-signer/tenant security/evidence qua số file đã đọc |
| KMAEdu | docs architecture, root context instruction, feature/screen/flow specs | documentation-driven context và local review gates | nghiệp vụ giáo dục, copy IDs hoặc toàn bộ docs pattern |
| Spec Kit / Kiro | spec/design/tasks/steering và kiểm tra scope | requirements trước design/code, traceability | chạy tool tạo ứng dụng tại D01 |

Chi tiết source code, SHA, file và giới hạn xem D01.18/19.

## 3. Phân tích UX từ ảnh và source

Xem [đối chiếu giao diện và nguồn](#ui-source-coverage-and-two-screenshots).

## 4. Phương pháp tài liệu
### KMAEdu: nghiên cứu cách tổ chức, không tái sử dụng nghiệp vụ
- Nhánh `develop` được truy vấn qua GitHub connector: commit [4132ccb9266582526f23dfe48679f6f101e0c497](https://github.com/tgiap04/kmaedu/commit/4132ccb9266582526f23dfe48679f6f101e0c497), ngày committer 20/11/2026 UTC. Cây Git đệ quy tại SHA tương ứng trả về 4.102 mục, không truncate; chỉ đọc chọn lọc 20 tệp (bên dưới), không đọc hoặc kiểm thử toàn bộ ứng dụng.
- **Điểm xác minh:** KMAEdu có catalog mã định danh feature/screen/story/background logic/permission, phân vùng màn hình có ownership, các spec theo đối tượng riêng, các bảng tổng hợp generated, flow state machine và lịch sử review. [Index](https://github.com/tgiap04/kmaedu/blob/4132ccb9266582526f23dfe48679f6f101e0c497/docs/index.md#L7-L59), [quy tắc mã và ownership](https://github.com/tgiap04/kmaedu/blob/4132ccb9266582526f23dfe48679f6f101e0c497/docs/generated/feature-list.md#L7-L22).
- **Context engineering:** AGENTS và CLAUDE ghi cấu trúc workspace, lệnh build/test và convention, backend/frontend/AI và auth; đó là ngữ cảnh làm việc theo repo, không phải nơi đặt lại toàn bộ PRD. [AGENTS](https://github.com/tgiap04/kmaedu/blob/4132ccb9266582526f23dfe48679f6f101e0c497/AGENTS.md#L5-L19), [CLAUDE](https://github.com/tgiap04/kmaedu/blob/4132ccb9266582526f23dfe48679f6f101e0c497/CLAUDE.md#L5-L19). Hai file có nội dung đáng kể trùng nhau; bản AGENTS thực tế mở đầu là CLAUDE.md. **Suy luận:** TrustSign chỉ nên có một nguồn chỉ dẫn chính AGENTS.md, CLAUDE nếu cần thì dẫn tới AGENTS.md, tránh hai bản trôi khác nhau.
- **Design:** DESIGN.md dùng token, màu semantic, type hierarchy, spacing, grid, các component; nội dung mô tả nhận diện Anthropic. [Design](https://github.com/tgiap04/kmaedu/blob/4132ccb9266582526f23dfe48679f6f101e0c497/DESIGN.md#L1-L26), [typography/layout](https://github.com/tgiap04/kmaedu/blob/4132ccb9266582526f23dfe48679f6f101e0c497/DESIGN.md#L61-L117). Chỉ học cách đặc tả và đặt tên token, không sao chép màu/chữ/nhận diện hoặc giả định visual hiện hành của KMAEdu.
- **Feature spec:** ví dụ F002_Authentication gồm bốn file: business-context (người dùng/lý do/luồng), technical-spec (FR, BR có liên kết, integration, kiểm chứng), screens (journey), edge-cases (kịch bản/kết quả/thông báo). Không bê OTP, Google OAuth hay bất kỳ BR giáo dục nào vào đồ án. [Business context](https://github.com/tgiap04/kmaedu/blob/4132ccb9266582526f23dfe48679f6f101e0c497/docs/features/F002_Authentication/business-context.md), [Technical spec](https://github.com/tgiap04/kmaedu/blob/4132ccb9266582526f23dfe48679f6f101e0c497/docs/features/F002_Authentication/technical-spec.md#L15-L84), [Screens](https://github.com/tgiap04/kmaedu/blob/4132ccb9266582526f23dfe48679f6f101e0c497/docs/features/F002_Authentication/screens.md), [Exceptions](https://github.com/tgiap04/kmaedu/blob/4132ccb9266582526f23dfe48679f6f101e0c497/docs/features/F002_Authentication/technical-spec.md#ca-kiểm-thử).
- **Screen spec:** SCR008 có route, layout sketch, regions/responsive, user flow, UI states, validation/error, a11y, security, source references; tốt cho handoff UI có thể test, không chỉ prompt thiết kế hình đẹp. [SCR008](https://github.com/tgiap04/kmaedu/blob/4132ccb9266582526f23dfe48679f6f101e0c497/docs/screens/SCR008_LoginPage/spec.md). Một screen có thể hỗ trợ nhiều feature; nếu chia regions thì có một chủ sở hữu shell và chỉ rõ region thuộc feature nào.
- **Business flow:** flow có entity, state field, Mermaid, transition/trigger/side effects, cross-ref. FLOW003 mô tả snapshot và phân biệt stored state với điều kiện thời gian; không suy ra luồng ký từ luồng thi. [FLOW003](https://github.com/tgiap04/kmaedu/blob/4132ccb9266582526f23dfe48679f6f101e0c497/docs/flows/FLOW003_exam-session.md). Đồ án cần state machine riêng cho envelope/recipient/signature authorization và semantic version/PDF revision.
- **Curated vs generated:** system/permissions nói mã hiện hành là bằng chứng, file là bản đồ, permission matrix được sinh từ code, không sửa tay. [Permissions](https://github.com/tgiap04/kmaedu/blob/4132ccb9266582526f23dfe48679f6f101e0c497/docs/system/permissions.md#L1-L10), [generated matrix](https://github.com/tgiap04/kmaedu/blob/4132ccb9266582526f23dfe48679f6f101e0c497/docs/generated/permissions-matrix.md#L1-L7). **Đề xuất TrustSign:** trước code, D01 đã duyệt là nguồn normative; sau triển khai, code là bằng chứng as-built chứ không tự thay scope. Khi drift, tạo issue/decision, sửa theo yêu cầu đã duyệt hoặc yêu cầu PO duyệt thay đổi; không tự ưu tiên code sai hơn spec. Các generated views đánh dấu rõ nguồn (D01/design/code) và thời điểm.
- **Architecture:** ARCHITECTURE.md ghi riêng mô tả đã dựng, legacy, deferred, nguồn và thay đổi theo phase, so với docs/system/architecture có front matter provenance. [Architecture](https://github.com/tgiap04/kmaedu/blob/4132ccb9266582526f23dfe48679f6f101e0c497/ARCHITECTURE.md#L1-L39), [System architecture](https://github.com/tgiap04/kmaedu/blob/4132ccb9266582526f23dfe48679f6f101e0c497/docs/system/architecture-detail.md#L1-L10). Học cách ghi trạng thái, không sao chép microservice; D01 TrustSign chưa chốt topology.
- **Kiểm chứng:** journal ghi fan-out, validators, sửa lỗi ID phantom/duplicate và region ownership, sau đó promotion. Review report lưu cảnh báo, các batch, deterministic validation, phân biệt phần hạn chế semantic. [Journal](https://github.com/tgiap04/kmaedu/blob/4132ccb9266582526f23dfe48679f6f101e0c497/docs/journals/2026-06-06-rebuild-spec-completion.md), [Review](https://github.com/tgiap04/kmaedu/blob/4132ccb9266582526f23dfe48679f6f101e0c497/docs/.review-archive/2026-06-05T23-08-31Z/review-report.md). Đây là kết quả được ghi lại của KMAEdu vào thời điểm đó, không phải test của TrustSign hay đảm bảo mọi docs hiện tại đúng.
- **Lưu ý drift có thật trong chính mẫu tham khảo:** index mang metadata 06/06/2026 và mô tả 13 feature, 32 screen; cây snapshot hiện đọc 15 thư mục feature (60 file) và 31 thư mục screen; registry generated có mục đã removed. [Index](https://github.com/tgiap04/kmaedu/blob/4132ccb9266582526f23dfe48679f6f101e0c497/docs/index.md#L29-L59), [registry feature](https://github.com/tgiap04/kmaedu/blob/4132ccb9266582526f23dfe48679f6f101e0c497/docs/generated/feature-list.md#L226-L232). Không chấp nhận một lần sinh docs rồi bỏ đó. Cần đồng bộ registry, index, trạng thái deprecated, traceability và kiểm tra link sau mỗi thay đổi.

### GitHub Spec Kit và Kiro: đầu vào, quyết định, kiểm thử
| Nguồn | Xác minh | Áp dụng đề xuất |
|---|---|---|
| [Spec Kit README, SHA cố định](https://github.com/github/spec-kit/blob/571736d35db0f0611f2faf90bc0703f2eb632670/README.md#L102-L123), [tài liệu phương pháp](https://github.com/github/spec-kit/blob/571736d35db0f0611f2faf90bc0703f2eb632670/spec-driven.md#L17-L29) | Luồng từ nguyên tắc của dự án đến đặc tả, plan, task, implementation và rà hội tụ; acceptance criteria và phản biện tính nhất quán. | D01 là yêu cầu, D02-D04 làm rõ thiết kế, D05 tổ chức docs, D06 mới lập tasks, D07 triển khai, D08 kiểm thử và cập nhật. Không chạy auto-implement khi scope chưa duyệt. |
| [Kiro Specs](https://kiro.dev/docs/specs/) | Tách yêu cầu, thiết kế, tasks thành artifact; phụ thuộc giúp chia task thành waves; bước thực hiện theo dõi được. | Tách nội dung, không nhét tất cả vào AGENTS.md; với D01 chỉ cần yêu cầu có thể kiểm thử và các OPEN; defer technical design/tasks. |
| [Kiro Steering](https://kiro.dev/docs/steering/) | Markdown dùng giữ ngữ cảnh dự án và quy ước. | AGENTS là tài liệu chỉ đường và nguyên tắc; đọc tối thiểu theo feature thay vì nạp toàn bộ repo vào prompt. |

Không cần cài Spec Kit/Kiro để làm D01. Không có kết luận rằng chúng tự bảo đảm đúng nghiệp vụ/bảo mật, nên giữ approval gates và test thực thi. Spec Kit main pinned 571736d35db0f0611f2faf90bc0703f2eb632670 (committer 22/12/2026 UTC), đọc README.md và spec-driven.md. Tài liệu Kiro là trang chính thức được đọc ngày 24/12/2026, không phải snapshot source cố định.


---

# Product parity coverage (read 24/12/2026)
DOC = vendor public feature/docs; TrustSign proposed implementation + intentional difference, not delivered vendor parity. See [product sources](#product-sources-đã-mở) and [feature traceability](../generated/traceability.md).

## eSignature groups


Cách đọc: “P0/Existing” chỉ ID D01 v0.9 (nhánh chưa P0 vẫn giữ pha). “Added” là ID mới trong phần này. “Cross” là module được specialist khác mở rộng, không bịa ID. “Conditional/out” là roadmap phụ thuộc provider hoặc không cam kết. Phạm vi rà soát gồm tất cả 12 nhóm tại DS-E (document creation, sending, experience, signer ID, reporting, compliance, archiving, availability, security, international, admin, APIs). Nguồn public liệt kê nhóm chức năng, không đủ xác nhận entitlement/tier hoặc toàn bộ nội bộ Docusign.

| DS-E public feature family | Mapping TrustSign | Status/giới hạn |
|---|---|---|
| Document generation dynamic fields/conditional clauses/tables | F21-05/F21-06 (generation từ mẫu) | P2; không auto-generate/sửa final PDF; xem F21-05/F21-06 |
| Nhiều format, print capture | F05-06, F05-03; print driver native P3/OUT, export browser preview | P1/P2 allowlist; driver native không mục tiêu web |
| PDF form transformation | F07-08 | P2; support AcroForm subset, no dynamic XFA assumption |
| Standard/custom field types | F07-02/03, F07-05/06 | P1/P2 schema allowlist |
| AI classify agreement/suggest field placement | F15-06/F15-03 AI đề xuất field/phân loại; F07-07 anchors accept manually | P2; no automatic write/authority |
| Drawing on image, attachment | F07-05, F10-05 | P2 |
| Third-party storage import | F05-07 + F22-05/F22-06 connector | P3 authorized adapter |
| AutoPlace anchor placement | F07-07 | P2 |
| PowerForms and Web Forms (self-service, embedded intake) | F21-01..04 versioned web forms/intake; F08-03, F10-01 | P2/P3. Login/profile, cert required for signing, no unauthenticated key access |
| Supplemental docs | F06-09 | P1/P2 |
| Full form controls, typed validation | F07-03, F07-05 | P1, subset locale explicit |
| Third-party field mappings | F22-05/F22-06 connector/mapping; F07-06 typed prefill | P3; no arbitrary provider read |
| Conditional/calculated/linked/locked fields, markup | F07-06, F07-09, F07-10 | P2; no arbitrary eval or in-place signed change |
| Serial, parallel, mixed route | F06-02, F09-01, F12-02, F09-06 | Sequential P0; mixed P1/P2; serialize writes |
| Conditional recipient routing | F09-06 | P2 scoped rule graph |
| Template reusable workflow/layout | F08-01..04, F08-05/06 | P1/P2 composite/shared |
| Bulk send & batch void/correct/resend | F06-06 + F06-08/F09-03/F18-04 | P2; confirm scope/per-row |
| Delayed routing, timed sending, pause/resume | F09-06 | P2 |
| Shared use/send/manage for others | F03-06 | P2; not signing impersonation |
| Recipient permissions/roles + manager/editor/CC/needs-view | F06-02, F09-02, F09-05 | P1/P2; approver/CC/ack != CMS |
| Document visibility | F06-02, F06-09 | P1/P2 per item & ACL before ranking |
| Correct in-process document | F06-08/F06-10, F07-10, F09-08 | P2 successor/reissue, stronger immutability than reference |
| Pre-send contact checks/third-party reachability | F06-04, F02-04, F18-04; cross M20 verified provider adapter | syntax/ACl/confirmed account check P0/P1; no live databases promised P3 |
| Reminders, deadline/expiration | F09-03, F18-02, F18-04 | P0 expiry; P1 schedules |
| Realtime status/Connect | F06-05, F04-01, F18-04; Cross M20 outbound webhook | P0/P1 status; P2/P3 external event adapter |
| Offline send | F10-08 offline draft queue only | P2 draft; online confirmed send. Native mobile queue P3 |
| Fax-back | OUT external legal/analog protocol (P3 research adapter) | no fax or PDF handwritten generic signature promise |
| Payment collection | Cross M20 provider adapter P3, safe mock only | no card processing stored, real payments out unless explicitly approved |
| Remote/in-person; mobile/responsive and accessible signing | F10-02/03, F10-07/08 | P1 web, P2 host/logistics; independent signer MFA |
| AI summary & Q&A | F15-03, F16-01/02 + Cross expanded M15/M16 | P0 approved synthetic one PDF; P2 broader, no legal advice/state mutation |
| Native mobile apps | F10-08 responsive/PWA; native app P3/OUT | don't advertise native app |
| SMS/WhatsApp | F18-05 | P3 authorized provider, default email unaffected |
| Offline signing | F10-08 online sign only | P3 research/OUT until signature auth and revocation policy demonstrable |
| Branding emails and signing views | F03-08 | P1/P2 multiple brands, no Docusign logo copy |
| Comments | F10-06 | P1/P2 audience-scoped |
| Email/access code/SMS/phone auth | F01-01/02, F10-01/03, F10-09 | P0 account/email/TOTP/intent; access code extra P2; SMS/phone P3 |
| Federated identity/SSO | F01-05, F19-05 | P3 IdP opt-in, not identity/legal proof alone |
| KBA, OFAC, age, government ID/eID | F11-06 adapter fictional fixture, KBA/OFAC screening and regulated ID OUT unless separate verified service | no real IDs/claims; manual demo enrollment F11-01/F11-05 P0/P1 |
| Reports, realtime and form data export | F04-01, F04-03, F14-04, F06-07 | P1/P2 ACL-filtered reports, formula injection safe |
| Legally admissible/compliance/industry-specific certifications | UNCOVERABLE commercial/legal claim; controls in F10-10,F11-01/04,F14-01/02,F19-04 | OUT legal assurance and FedRAMP/HIPAA/21 CFR/ISO/SOC/PCI marketing claims |
| Digital signatures/tamper evidence | F11-02/03/04, F12-01..03, F13-01/02, F12-04 | internal per-user cert and PAdES candidate PoC; no public QES |
| Audit / completion certificate & disclosure | F14-01/02/03/04, F10-10 | P0 typed events/manifest; P1/P2 richer exports; completion report != X.509 cert/legal claim |
| Watermark drafts | F05-09 | P1 render or derivative only |
| Email archive / retention / purge / authoritative copy | F18-06, F14-05/06, F03-07 | P2 internal synthetic policy proof; P3 external archive adapter; guarantee negotiable-instrument custody OUT |
| Retrieve/download package / automate status after sign | F14-04 / F04-03; Cross M20 agreement actions | P1/P2 exports, external automation P3 and confirm policy |
| eOriginal/eVault | F14-06 internal reference only | regulated custody OUT |
| Service availability/status/alerts/uptime stats | F19-02/06, F18-03 | P1 internal health, P2 public curated incident metrics; no guaranteed commercial SLA |
| Encryption, custody, spam protections | D02 envelope storage encryption/TLS, F03-07, F18-04, F10-09 | security controls required baseline; no false certification/standard guarantee |
| Languages/timezone/accurate clock | F02-03, F10-08, F12-04, F13-02 | Vietnamese/English P1 locale candidates; UTC/local display; local clock != trusted TSA |
| User groups/access profiles, delegated admin/feature controls/password policy | F03-03/05, F19-03/04/05, F01-01/02 | baseline permissions P0; UI P1/P2; no authority escalation |
| Enterprise org multiple accounts, automatic provision | F19-05, F01-05 | P2 explicit membership scope; external directory P3 |
| REST/SOAP API, OAuth, sandbox, embedded | internal REST design D03; F10-11; Cross M20 public integration/auth/webhook sandbox, SOAP not required P3/OUT | identity/token audience scopes; no live external deployment promised |
| Third party integrations e.g. CRM/HR/storage/payments | F05-07,F18-05/06; F22-05/F22-06 connector adapters | P3 conditional, no commercial connector parity; mock and authorize user/provider separately |

Developer docs bổ sung ngoài matrix marketing: signing groups F09-07, delegated signing F09-08, document lock F06-10, contacts F02-04, custom envelope metadata F06-07, composite template F08-05, attachment F10-05, trash F05-08, bundle/field data F14-04.


## IAM/CLM and advanced intelligence


| Capability tham chiếu (nguồn chính thức ở §5) | Mapping D01 / mở rộng | Phase mục tiêu & parity thực chất |
|---|---|---|
| IAM create/commit/manage: chuẩn bị, review, ký, repository, intelligence | M05–M14 hiện có; M15–M17, M20–M22 | P0–P3 toàn vòng đời; không sao chép branding/kiến trúc IAM |
| Import agreement đã ký, legacy/third-party, phát hiện trùng, job hub | F05-01/02, F17-04 | P1; import bytes nguyên vẹn, provenance EXTERNAL, kiểm tra độc lập, không coi internal signed |
| Extract standard data, OCR, loại hợp đồng, tiền/ngày/bên | F15-01/02/03 | P0/P1, dữ liệu AI draft/citation/unknown, review người có quyền |
| Custom AI extraction schemas, types, re-process historical values | F15-05 | P2, cấu hình và batch có quyền; no overwrite accepted |
| Search theo keyword, party/type/date/clause, semantic search | F05-02 F16-03 F17-06 | P1/P2, ACL trước ranking và facets; không lộ metadata tài liệu cấm |
| AI assistant scoped Q&A một/nhiều tài liệu, native viewer | F16-01/02/04 F16-05 | P0/P2, exact snapshot bytes, source citation; workspace recipient isolated |
| In-context request/party brief, report bằng nguồn | F16-05 | P2, được cấp scope request/agreement; không tự email |
| Prompted suggested actions/follow-up | F16-06 F20-06 | P2/P3 draft action proposal, con người xác nhận trong UI nghiệp vụ; AI không gọi tool ghi/ký |
| AI field suggestions/agreement type detection, ATB | F15-06 F07-02/03 F08-02 | P2; đề xuất tọa độ/loại trường trong DRAFT, không auto gán signer/đổi frozen version; bản tham chiếu có giới hạn format/ngôn ngữ |
| Playbook review, flags theo rule, draft playbook từ mẫu | F15-07 F22-02 | P2; clause coverage/rules giải thích có nguồn, không chấm hiệu lực pháp lý; reviewer phê duyệt playbook |
| Redline/approved wording, draft new clauses | F15-08 F22-02/03 | P2, đề xuất riêng và diff trên draft, không tự sửa signed PDF; không cần plugin Word P0 |
| Review contract versions/attachment compare | F15-04 F22-03 | P2, pair version/hash, comparison markup độc lập |
| Agreement Desk intake qua form/upload/request queue/triage | F22-01 F21-01..03 F20-06 | P2, input email qua adapter P3, không cấp inbox access mặc định |
| Agreement Desk collaboration/comments, ownership, approval & finalization | F22-03/04 F09-02 | P2, request approval khác signer approval, tạo DRAFT envelope rõ version đã duyệt |
| Clause library gồm main/fallback, party relationships | F22-02 F17-05 | P2, tenant scoped, revision & source |
| Repository agreement sets, share roles, filters, smart filters | F17-01/06 | P1/P2, set membership không bypass ACL, preview count chỉ dữ liệu có quyền |
| Hierarchies MSA/SOW/amendment, candidate relation by AI | F17-05 | P2, user xác nhận, không tự diễn giải thứ tự hiệu lực |
| Obligations/milestones, renewal/notice tracking, alerts/calendar | F17-02/03/09 F18-02/03 | P2, confirmed date/timezone, reminder không gia hạn/huỷ tự động |
| Worksheets/generated columns/CSV/portfolio review, reports/dashboard | F17-07/08 F15-05 F16-04 | P2, capped scoped rows, source per cell, kiểm ACL ở export/share |
| Web Forms builder từ scratch/template/PDF, AI conversion suggestion | F21-01/02 | P2, bounded declarative forms, AI draft only |
| Web Forms paged inputs, validation/conditional logic, publication/instances | F21-01/03 | P2, version pinned, scoped sessions, server validate |
| Web Forms link/email/embedded prefill → envelope, standalone submission/download | F21-03/04 F06-01 | P2/P3 embed adapter; public intake khác signature eligibility/login |
| Dynamic document generation personal fields, conditions/tables, data mappings | F21-05/06 F08-01/02 | P2 (typed placeholders/tables); DOCX/CRM adapter P3, no template macros |
| Workflow Builder conditional routing/connect steps, trigger form/API | F20-01/03/05 F21-01..06 | P2 rule/limited acyclic designer; P3 API triggers/connector registry |
| Workflow instance status, pause/resume/cancel, retries/audit/insights | F20-04/07 | P2/P3, no cancellation during committed cryptographic op; reconcile |
| Agent Studio configurable multi-step agents and policies | F20-06 F16-06 | P3 proposal sandbox only; no signing, ACL/tool mutation, sending or external data egress by LLM |
| Connected Fields, extension apps, partner systems, CRM/storage/notification channels | F22-05 F20-02/05 | P3 one adapter mock-first; typed inputs, confirmation for data export, no partner parity |
| Agreement Desk API, Workflow Builder API, MCP and external AI client | F22-06 F20-05 | P3 read/draft-proposal scoped interface, no direct sign/approval/send/write by AI; no public agent secrets/API products claim |
| Full regulated IDV/public CA QES/remote notarization/payment capture, one-click consent | M01/M11/M12 design boundary; adapter/out owned eSign catalog | OUT or separate approved integration research, not represented as internal CA capability; simple click acceptance is not signature by user’s cert |


## Cách tránh sai parity
- Bulk send là nhiều envelope copies độc lập; một copy có thể có nhiều recipients. Conditional route là rule trong một copy. F06-06 / WF-31 / AC-F06-06-01 khác F09-06 / WF-33. [Bulk Send docs](https://developers.docusign.com/docs/esign-rest-api/esign101/concepts/envelopes/bulk-send/), [Conditional recipients](https://developers.docusign.com/docs/esign-rest-api/esign101/concepts/recipients/conditional-recipients/).
- Correct in-progress: DocuSign có correction unfinished recipient và Quick Edit trước view/sign theo điều kiện product. TrustSign F06-08 / WF-32 preserve immutable signed bytes, reissue/successor + reconsent khi content đổi, không overwrite. [DocuSign correction](https://support.docusign.com/s/document-item?_LANG=ptbr&bundleId=oeq1643226594604&language=en_US&topicId=xsv1578456332922.html).
- DocuSign quảng bá sign without account; TrustSign intentional difference: F10-01/F11-01 external own account, identity demo, per-person cert; no implicit membership. [DocuSign eSignature](https://www.docusign.com/products/electronic-signature).
- Navigator → Agreement Manager, Maestro → Workflow Builder là alias sản phẩm (release note 2026-05-21), không double-count. [Release notes](https://support.docusign.com/s/document-item?_LANG=enus&anchor=rel7f8b44a3-cf8yja6y__section-sigux-6848&bundleId=mapb62f207d-bde7-4c3a-a4cb-7bb5bb5b2fabe&language=en_US&topicId=concc2f611c-d7a8-4ca9-9301-50b533f14150.html).
- F20-03 advanced controlled designer/agent proposal scope: P3 conditional, limited deterministic graph P2; autonomous tool/actions remain OUT. P3 provider adapters not commitments to vendor/regulated production services. Không tuyên bố 148 feature bằng mọi tier/region DocuSign.


## 2026-12-25 — refresh chức năng DocuSign và backend logical coverage

| Product evidence (official, capability only) | TrustSign roadmap adaptation |
|---|---|
| [eSignature detailed features](https://www.docusign.com/products/electronic-signature/features), [concepts/envelopes](https://developers.docusign.com/docs/esign-rest-api/esign101/concepts/), [recipients](https://developers.docusign.com/docs/esign-rest-api/esign101/concepts/recipients/) | M01–M06 sender/account/workspace/file and envelope, M09–M10 recipient roles, invite and read/sign. TrustSign requires separate verified signer account, internal PKI, one PDF baseline. No vendor implementation claims. |
| [Tabs](https://developers.docusign.com/docs/esign-rest-api/esign101/concepts/tabs/), [templates](https://developers.docusign.com/docs/esign-rest-api/esign101/concepts/templates/), [bulk](https://developers.docusign.com/docs/esign-rest-api/esign101/concepts/envelopes/bulk-send/), [conditional recipients](https://developers.docusign.com/docs/esign-rest-api/esign101/concepts/recipients/conditional-recipients/) | F06–F10 field/anchor/conditional validation, template versions, per-copy bulk and bounded routing; separate exact review, consent, signature/evidence trust. |
| [Web Forms](https://developers.docusign.com/docs/web-forms-api/web-forms-101/), [IAM](https://www.docusign.com/intelligent-agreement-management) | M21 versioned schema/instances/validation, typed mapping to envelope/draft DocGen; M22 intake, negotiation, review/handoff, bounded adapters. |
| [Agreement Manager](https://www.docusign.com/products/platform/agreement-manager), [Iris](https://www.docusign.com/products/platform/ai), [Workflow Builder](https://www.docusign.com/products/platform/workflow-builder) | M15–M17 local-first extraction, version/ACL-aware citations, portfolio worksheet, obligations/reminders and review; M20 workflow proposals governed by humans. No vendor/legal parity claim, no unrestricted AI tool write or automated sign. |

Official references describe supported product capabilities, potentially plan-/region-dependent. These are product inspiration, not proof of underlying vendor DB/state/implementation or TrustSign runtime. Existing 148 stable feature IDs kept; detailed logical implementation in each feature technical-spec, physical schema/API only activation group. Regulatory/QES/payment/notarization and live external providers remain intentional scope exclusions/deferred approval.
