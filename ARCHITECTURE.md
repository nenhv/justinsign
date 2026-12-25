# ARCHITECTURE.md — TrustSign

**Phạm vi.** Bản đồ kiến trúc đích của TrustSign. [Index](docs/index.md) xác định thẩm quyền của contract và invariant. Xem [trạng thái và chứng cứ](docs/system/implementation-status.md) trước khi suy ra capability đang chạy.

**Current delivery:** setup tối thiểu → S01/F01-01 → F01-02 → F01-04 theo [plan](plans/2026-12-24-s01-registration/plan.md) và [worklist](docs/development-roadmap.md). S01 candidate 10 tables/138 columns/10 HTTP. Không kích hoạt S02+ hay freeze schema vật lý tương lai. Theo [MVP](docs/mvp.md), ghép UI từng vùng với API thật, chạy thử rồi kiểm chứng và nghiệm thu.

## 1. System context và trust model

TrustSign phục vụ cá nhân/tổ chức tạo, gửi, ký và xác minh PDF, quản lý evidence, khai thác tài liệu bằng Document Intelligence. Người ký ngoài tổ chức có account riêng và assignment hữu hạn; cert/key riêng theo approved identity fixture demo. Không blockchain, không tuyên bố hiệu lực pháp lý hoặc qualified public CA. Independent verification cần bytes và public trust/status inputs chứ không cần Core database hay key credentials.

```mermaid
flowchart LR
  U[Sender / member / administrator] --> W[TrustSign Web]
  R[External signer / approver] --> W
  W --> C[Core API]
  C --> N[Mail provider / local sink]
  C --> P[Internal PKI and signing boundary]
  V[Verifier with supplied PDF] --> I[Independent verification]
  P --> I
  C --> A[Scoped Local Document Intelligence]
```

Human users use only public web/API routes. Core authorizes business commands and owns canonical domain state. Key system, parser and AI are distinct trust boundaries, not browser-accessible generic services. Verifier receives published trust/status inputs; trust anchor provisioning and historical time basis matter independently of mathematical signature validity.

## 2. Current S01 slice: foundation + IAM

Only activate minimum runtime:
```mermaid
flowchart LR
  Client[HTTP proof client / later React Vite] -->|TLS; cookies, Origin/CSRF| Core[Express 5 Node TS modular Core]
  Core -->|owner commands / transaction| PG[(PostgreSQL IAM + ops)]
  PG -->|durable delivery intent| Worker[Scoped worker]
  Worker -->|synthetic OTP delivery| Mail[Local SMTP / Mailpit]
  Core --> S[Protected secret access]
  Worker --> S
```

The stack below is selected. Pin library versions and process startup against actual manifests and PoC. Browser/production topology depends on actual environment, not a requirement to add Nginx/another gateway today. Core+worker may share TypeScript package and PG, separate process only if useful. S01 account/challenge transaction atomically creates exactly one bound typed delivery intent. The intent itself is the transactional outbox and the sole provider dispatch queue; no generic event table/relay. An attempt records dispatch fence/outcome separately; SMTP acceptance never mutates verified account state. SMTP acceptance is not final delivery. No broker, object store, AI, OpenBao, PDF signer or verifier required to run S01; no generic worker HTTP API.

### Active data boundary

10 clean-start candidate tables (not executed), 138 columns:
- `iam.users`, `iam.workspaces`, `iam.memberships`, `iam.password_credentials`, `iam.sessions`, `iam.auth_challenges`, `iam.mfa_credentials`.
- `ops.audit_events`, `ops.delivery_intents`, `ops.delivery_attempts`.

Personal workspace+membership are support semantics of verified account, not S02 organization CRUD. Account-global email intent scope does not depend on workspace. No S04 recipient FK or future physical model. Current concrete schema, FK, ERD, API and migration order are the contract referenced by docs/index; totals here are navigation, not a comparative optimization goal.

**Scale/DB review:** one PostgreSQL database, not 22 per-module services. Greenfield S01 omits materialized `ops.outbox_events` and `delivery_intents.event_id` because email verification is the only durable dispatch consumer. Preserve exact account/purpose/challenge authorization, unique typed intent, logical key, provider attempt and fenced retry/reconciliation plus independent atomic audit; do not reduce table count further across these distinct lifecycles without evidence. P01a/b must prove the clean physical contract. No imported migration history or existing data. No Redis/broker/OpenBao for S01 synthetic local gates; public release needs proven bounded shared admission/secret protection. Add later persistence only when the active capability requires it.

### Active request surface

| Operations | Responsibility |
|---|---|
| registerAccount, resendEmailVerification, verifyEmailProof | current email proof, registration nonce, fresh credential, atomic verified personal owner |
| loginPassword, verifyLoginMfa | password → preauth when MFA enabled → authenticated session after MFA; no early auth session |
| beginMfaEnrollment, confirmMfaEnrollment | authenticated account security context, bounded Pending TOTP factor proof and durable attempt cap |
| getAccountSessions, revokeAccountSession, logout | live self profile + current session + MFA enrolled boolean, own session list/revocation/liveness |

No password resets/organization/signing API until their activation. Route bodies, statuses, headers, cookies and error policy defined in current contract, not inferred from these operation names.

### Registration sequence

```mermaid
sequenceDiagram
  participant B as Browser
  participant A as Core owner
  participant PG as PostgreSQL
  participant W as Notification worker
  participant M as Local mail sink
  B->>A: register email/displayName
  A->>PG: atomically account pending + challenge + typed intent only
  PG-->>A: commit
  A-->>B: generic ACK + registration proof cookie
  W->>PG: claim scoped delivery attempt
  W->>M: send current synthetic OTP
  W->>PG: fenced delivery result
  B->>A: complete(email, code, fresh password/name) + current nonce
  A->>PG: lock/recheck/consume + activate + credential + personal OWNER
  PG-->>A: atomic commit
  A-->>B: VERIFIED/LOGIN, clear registration nonce, no session
```

OTP possession is not legal identity, nor evidence of signature consent. Never create durable credential from pending starter. Explicit resend rotates active proof; no duplicate account activation. Delivery occurs outside transaction; acceptance not delivery guarantee. Preconditions/edge/race specifics in IAM contract. Login precedes workspace S02 through planned account-only S09 shell once built; S01 public entry/UI does not imply inaccessible future route.

## 3. Target architecture (logical, staged)

```mermaid
flowchart TB
  B[Browser SPA + PDF.js] --> E[TLS edge / web + API]
  E --> C[Core Express 5 modular application]
  C --> DB[(PostgreSQL business state + jobs/outbox)]
  C --> O[(Private immutable artifacts)]
  C <-->|bounded input/result| PDF[Untrusted PDF sandbox]
  C <-->|authorized enrollment| P[PKI provisioning]
  C <-->|intent-fenced job + candidate| S[Signing gateway / pyHanko]
  P --> BAO[OpenBao PKI + Transit]
  S --> BAO
  S --> IV[Independent verifier]
  C --> IV
  IV --> TP[Public trust/status inputs]
  C <-->|scoped exact-version jobs| AI[Parser/RAG worker]
  AI --> L[Local model; no key/tool access]
  DB --> N[Notification worker]
```

| Component | Ownership / reason to isolate | Earliest phase |
|---|---|---|
| Web / Core / PostgreSQL / mail sink | Same business authority, local transaction capability, no unnecessary distributed workflow | S01 |
| Private blob port | Unique immutable object key, SHA-256+length, reads through scoped gateway. Private S3-compatible provider after proof | S03 |
| PDF processing | Parse/render untrusted bytes under resource bounds, normalize field geometry, no arbitrary egress | S04 |
| PKI provisioning + OpenBao | Separate identity review and least-privilege enrollment/key/cert lifecycle; no key export | S05 |
| Sign gateway + pyHanko candidate | Prepare exact ByteRange/DER input before consent (no key), then one-use authorization and job fence, staged output | S06 |
| Independent verifier | Public chain/status inputs, check submitted bytes and previous revisions, no signing capability or Core DB needed | S06 |
| Audit/evidence export | Canonical persisted facts and verified refs, no unsupported immutable-host claim | S07 |
| Local parser/retrieval/model | No arbitrary storage/DB access, exact authorized version, read/proposal only, egress policy | S08 |
| Additional workflow/form/connector capabilities | Explicit per-domain commands, versioned configs, approvals; no arbitrary key calls | S09 |

### Stack đã chọn

| Thời điểm | Công nghệ và phạm vi |
|---|---|
| S01 backend | Node.js maintained LTS + TypeScript strict, Express 5 REST/OpenAPI, một PostgreSQL. Docker Compose cho môi trường tái lập, SMTP → Mailpit local. Có thể dùng dịch vụ local cô lập đã sẵn sàng. Nginx chỉ khi deployment cần reverse proxy. |
| B4 theo vùng đang làm | React + TypeScript + Vite + Tailwind CSS, shadcn/ui, Lucide React. PDF.js khi render/đặt field, lưu tọa độ trang chuẩn hóa, kiểm tra page/version tại server. |
| S03 | S3-compatible private object storage cho tệp/version. PG sở hữu metadata và quyền publish. Chọn provider sau P03. |
| S05–S06 | OpenBao Transit giữ khóa ký, OpenBao PKI cấp chứng thư. Python + pyHanko cho PAdES và xác minh, verifier độc lập không có quyền ký. |
| S08 | Python worker, PostgreSQL full-text search trên tập được phép. Khi bật semantic dùng pgvector cùng DB, đánh giá BGE-M3 theo tài nguyên, chất lượng tiếng Việt và chính sách local. |

[Quyết định thư viện](docs/system/decisions.md#library-decisions) tách lựa chọn stack khỏi proof khả năng vận hành. Không cài trước dịch vụ tương lai. Không Kafka, Redis, Kubernetes, generic workflow engine hoặc database riêng theo module. Không cam kết HA hay bảo vệ tương đương HSM.

## 4. Module map and dependency rules

| Context | Modules | Canonical writes |
|---|---|---|
| Identity/tenant | M01–03 | Account, credential, session, membership, explicit ACL/profile |
| Views | M04 | Scoped projections only; no alternate state authority |
| Document/authoring | M05–08 | Document, immutable version, template version, draft/fields/frozen snapshot |
| Routing/portal | M09–10 | Assignment/route group/current turn, review, business outcome |
| Trust/sign | M11–12 | IdentityReview, cert/key version, consent/auth, job/output commit |
| Verification/evidence | M13–14 | Validation report under explicit input/trust context, persisted evidence |
| Intelligence | M15–16 | Parse/index/run/citation and extraction candidates bound to exact bytes |
| Agreements | M17 / M22 | Repository reference, reviewed metadata/obligations, review/request lifecycle |
| Notification/operation | M18–19 | Attempts, reminders, redacted ops and scoped admin |
| Advanced | M20–22 | Published rule/form/generation workflow definitions, run/bulk row/connector scope |

M01 IAM giữ account, credential, challenge, MFA và session. M03 ghi workspace/membership, kể cả PERSONAL/OWNER lúc verify. M14 append audit đã lọc. M18 ghi typed delivery intent và attempt, điều phối SMTP sau commit. Tên schema PostgreSQL không trao quyền ghi chéo. Các module gọi public service/command/query. Cùng nghĩa vụ atomic thì truyền một transaction client qua các owner. Worker chỉ có quyền cho job của mình.

### Cấu trúc source chuẩn

Cây đích cho code mới. Chỉ tạo phần có trách nhiệm trong increment đang triển khai. Mẫu `<domain>/<capability>` minh họa vị trí, không phải tên thư mục literal. [Engineering](docs/system/engineering.md#backend) quy định vai trò và trường hợp áp dụng.

```text
apps/api/
  package.json  tsconfig.json  eslint.config.mjs
  migrations/  scripts/  test/
  src/
    app.ts  server.ts
    config/
    infrastructure/
      database/  storage/  mail/  logging/  secrets/
    middleware/
    shared/
      errors/  utils/
    modules/
      <domain>/
        <domain>.routes.ts                 # chỉ khi cần ghép router
        <capability>/
          <capability>.routes.ts
          <capability>.controller.ts
          <capability>.schema.ts
          <capability>.service.ts
          <capability>.repository.ts      # có DB
          <capability>.types.ts           # khi cần chia sẻ kiểu
```

Feature-first modular monolith. Ví dụ `iam/registration/`, `iam/authentication/`, `iam/sessions/`, `workspace/membership/`, `documents/upload/`. HTTP → routes → controller dùng schema → service → repository → PostgreSQL. Service gọi public owner khác khi cần. Composition root nối adapter. Không import vòng, truy cập private repository chéo hoặc ghép toàn bộ service/controller của ứng dụng thành thư mục chung.

```text
apps/web/src/
  main.tsx  App.tsx  index.css
  apis/  app/  assets/
  components/
    ui/  atoms/  molecules/  organisms/  common/
    auth/  documents/  signing/  intelligence/
  hooks/
    auth/  documents/
  lib/
  pages/
    public/  auth/  dashboard/  documents/  signing/
  provider/
  routes/
    guards/  layouts/
  stores/  types/
```

[Frontend](docs/system/engineering.md#frontend) chia theo layer, nhóm domain bên trong. Routes → pages → component nghiệp vụ và hook → typed API → HTTP client. Primitives độc lập domain. Hai app chỉ giao tiếp qua contract đã duyệt.

### Source đã quan sát

Trong `apps/web/src`, [AppRoutes](apps/web/src/routes/AppRoutes.tsx) chọn trang và quản lý lịch sử đăng ký. [RegistrationPage](apps/web/src/pages/auth/RegistrationPage.tsx) ghép AuthLayout với form và hook. Hook gọi adapter `apis/auth.api.ts` qua `apis/http.ts`. [PublicLayout](apps/web/src/routes/layouts/PublicLayout.tsx) dùng header và footer ở `components/organisms/public`. [LandingPage](apps/web/src/pages/public/LandingPage.tsx) ghép các vùng riêng ở `components/public`. Logo, nhãn và liên kết hành động thuộc `components/atoms`. Nhóm liên kết và tiêu đề kèm mô tả thuộc `components/molecules`. [Hook tab](apps/web/src/hooks/public/useDepartmentTabs.ts) quản lý tương tác, dùng quy tắc chọn phòng ban trong `lib/public`. S00 không có adapter API.

Workspace hiện có `apps/api`. `server.ts` đọc config, kiểm migration và điều phối worker. `app.ts` ghép ba thao tác đăng ký khi có cấu hình. F01-01 dùng `iam/registration/registration.routes.ts`, controller, schema, service và repository. M03, M14, M18 cung cấp command riêng. `server.ts` nối public query của IAM vào worker M18 để tránh vòng import. Xem [mapping](docs/system/engineering.md#mapping-refactor) và [regression](docs/journals/2026-12-25-s01-registration-refactor.md#f01-01-be). Riêng [fixture P01c](docs/journals/2026-12-25-s01-login-proof.md#f01-02-be) bật `loginProof` cho loginPassword và getAccountSessions trong `iam/authentication/` và `iam/sessions/`. Khi truyền store, [T04](docs/journals/2026-12-25-s01-enrollment.md#f01-02-be) ghép thêm enrollment TOTP. Journal [B0/B1](docs/journals/2026-12-25-s01-foundation.md) và [F01-01](docs/journals/2026-12-25-s01-registration.md) giới hạn phạm vi đã kiểm chứng. Cây đích không đổi trạng thái đó.


## 5. Canonical data and lifecycle

```mermaid
flowchart LR
  D[Document] --> DV[DocumentVersion: immutable source]
  DV --> EI[Frozen EnvelopeSnapshot item]
  EI --> REV[Review artifact / prepared input]
  REV --> P0[PDFRevision base/head]
  P0 --> P1[Incremental revision]
  P1 --> P2[Next valid revision]
  A[Signer assignment and reviewed consent] --> G[One-use authorization + job]
  G --> P1
  C[Certificate/key version] --> G
  P2 --> ER[Verification report + evidence]
```

A logical document/version differs from PDF revision, envelope instance and recipient assignment. Source version and SEND snapshot frozen; signature append is not source version replacement; no signed object overwrite. FieldDefinition snapshot separate from accepted per-recipient input, display signature separate from CMS signing. Every candidate/result binds item, expected head, digest/length, actor/state and applicable cert/key. Agreement metadata/AI citations point to immutable version/revision, not latest implicit document title.

| Lifecycle | Key invariant |
|---|---|
| Account / membership | Only verified ACTIVE + appropriate scope; ACCOUNT global vs WORKSPACE scoped; invited signer not member |
| Envelope | DRAFT mutable; SEND freezes validated snapshot and route state; active → terminal guarded; no resurrect/correct in place |
| Recipient | WAITING/READY/sign pending and durable completion by role; cc does not block. Approval/view is not signature |
| Cert/key | Identity review approval doesn't imply issuance; issuance match SPKI, key version, validity/chain; revoke blocks new signing; preserve historical public refs |
| Authorization/job | Human review+fresh MFA+one-use grant; durable job/key-call fence before IO, unknown late result quarantined; final CAS commit only verified candidate |
| AI run | scoped exact bytes and ACL, validate citations, discard stale/unauthorized result; no authority over business state |
 
Exact state sets, exceptions and guards are owned by docs/system and feature/flow contracts. This summary must not invent enum values or table/route commitments.

## 6. Consistency, concurrency and failure

1. Core handles canonical state using short local transaction, lock/CAS/unique constraints. Derive scope from authenticated subject and actual permission, not client ID/hash. Lock order deterministic, no external IO while holding DB txn.
2. Stage immutable artifact under unique key, readback SHA-256+length not ETag; publish pointer and state atomically. Orphan quarantine and reference/retention checks before cleanup. Missing/corrupt referenced bytes => fail safely, restore exact bytes, no replacement.
3. Outbox/job claim with lease/fence and bounded retry; external outcome unknown distinguished from safe known pre-call failure; at-most-one domain publication, external exact-once not guaranteed. Business state not dependent on mail success.
4. Sign: user reviews exact immutable visible content; bind field/appearance + exact prepared ByteRange/CMS signed attributes relation, never approve arbitrary later transformation. Authorization is atomically CONSUMED when bound to the unique fenced job before dispatch; never reopens or changes at final commit. Durable KEY_CALL_STARTED before remote key use. Timeout or lease loss after marker => consumed/fenced grant, reconcile/no blind retry. Recheck status/cert/key/head/expiry/turn/locks before publish. Verify current and all prior signatures + allowed incremental changes, then CAS head and record outcome/evidence. Same PDF serial append even if business group parallel; stale head fresh review. Cancel/expiry winning before commit cannot undo computed bytes but prevents publish; preserve earlier committed revision.
5. Verification per independent dimension (integrity, allowed modifications, trust chain, status, time basis), valid crypto alone not sufficient. No broad private lookup by digest or cert subject.
6. AI requester + retrieval + citations + publish/render/history check exact ACL and version; progress/status only, buffer and validate complete answer before release; bounded content no key/OTP. Mark unanswerable/unknown/stale; no egress of real content or automatic fallback. Separate protected input from instructions, no agent tools. Signing remains usable when AI fails.
7. Recovery verifies DB references + immutable bytes and public trust pack; key protected backups separate, key unavailable blocks new sign but doesn't necessarily block offline verification. Retention and real-user activation unresolved until explicit policy/proof.

## 7. Slice activation and proof

| Slice | Working user outcome | Minimum proof before activation |
|---|---|---|
| S01 | register, verify locally, login/MFA and own sessions | P01a real schema/FK; P01b pre-hijack, OTP/nonce/attempt races+rollback; P01c isolated preauth/session/CSRF |
| S02 | workspace and authorized membership context | scope isolation and owner/membership lifecycle |
| S03 | upload PDF, immutable version and authorized preview | bytes/digest/readback/restore, access controls, parser rejection |
| S04 | prepare envelope, assign fields and send frozen snapshot | field coordinates, draft CAS, assignment/role/expiry routes, external account boundary |
| S05 | enrolled signer with matched key/cert | same Transit key CSR/CA signing and revoke/key-version eligibility |
| S06 | real PAdES single/two sequential signer PDF + independent report + minimum evidence/receipt | CMS/ByteRange, allowed append and prior integrity, fence/unknown/race fail closed |
| S07 | evidence/audit retrieval | atomic binding, durable export/privacy and restore |
| S08 | Local Document Intelligence and Secure RAG | synthetic exact bytes/ACL/revoke/citations/injection/no egress + abstention |
| S09 | advanced features incrementally | feature-specific bounded contract/proof, no trust shortcut |

These are summaries; plan and PoC acceptance in canonical specs provide exact exit gates. All unobserved until actual checkout/service run. Candidate current active contract may change with evidence and approval; future physical schema/APIs not frozen. Historical D03/D04 hundreds of candidates are NOT migration instructions.

## 8. Primary technical references (not runtime proof)

[Express 5 migration](https://expressjs.com/en/guide/migrating-5.html), [Express security](https://expressjs.com/en/advanced/best-practice-security.html), [PostgreSQL isolation](https://www.postgresql.org/docs/current/transaction-iso.html), [Compose startup](https://docs.docker.com/compose/how-tos/startup-order/), [PDF.js](https://mozilla.github.io/pdf.js/), [OpenBao Transit API](https://openbao.org/docs/next/api/secret/transit/), [pyHanko signing](https://docs.pyhanko.eu/en/stable/lib-guide/signing.html). Exact installed versions and source/test references will be recorded as implemented. KMAEdu informs method and documentation, not TrustSign stack/trust design.

## HTTP adapter

Express 5 mounts the active HTTP routes once. Controllers translate request/response, guards and schema validation stay at the HTTP boundary, and services own business rules and PostgreSQL transactions. Greenfield implementation must conform to the current wire candidate and prove runtime behavior before promotion. [Engineering conventions](docs/system/engineering.md).
