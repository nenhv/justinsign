# D02 logical domain entities (not physical schema)
D03 owns types/keys/constraints/API. Each aggregate belongs to the application module; services work on scoped handles/refs, not broad direct access.

| Owner | Logical entities and relationships |
|---|---|
| M01–03 Identity/workspace | User, Credential, AuthSession, EmailChallenge, Workspace, Membership, PermissionGrant. External account grant ≠ membership. Role & credential control ≠ physical identity or consent. |
| M04 Dashboard | Projection theo workspace hiện hành từ các owner có quyền đọc. Count, kết quả tìm kiếm và shortcut không làm nguồn ACL hay nguồn ghi thứ hai. |
| M10 Signing portal | Assignment được M09 kích hoạt, grant ràng buộc account và phiên, tập item được xem, phiên bản dữ liệu điền, bằng chứng review và intent. Chuyển sang M12 qua kiểm tra mới. |
| M05 Document | Document → many immutable DocumentVersions → artifact digest/bytes. Folder/Tag metadata no ACL bypass. Import/convert creates new version and provenance; no overwrite. |
| M06/07 Envelope/editor | EnvelopeSnapshot contains EnvelopeItem pinned DocumentVersion, RecipientAssignment, RouteDefinitionVersion and FieldDefinition/Value; SEND locks. Batch + BatchRow per copy independent status and dedup. |
| M08 Templates | TemplateVersion/RoleSlot/FieldPreset immutable publish; composite templates create independent draft, no reuse token/key/signed state. |
| M09/12 Routing/signing | RouteGroup, RecipientAction, SignatureAuthorization, SigningJob, CandidateArtifact, PDFRevision, SignatureRecord. Per-document serial append. Candidate not published until verified/durable. Intent scope ties exact signer/cert/key/version/revision/digest/operation/expiry. |
| M11 PKI | IdentityEnrollment, KeyRef/Version, Certificate/Issuer, status/revocation. Public metadata and opaque key ref only. No app export private. |
| M13/14 Verification/evidence | TrustPack, VerificationReport, AuditEvent, SigningEvidenceManifest. Verify file + trusted inputs, distinguish per-axis status and time. |
| M15/16 AI | ParseArtifact, PageText/Chunk, SnapshotBinding, Citation, AnalysisArtifact, ConversationScope, ExtractionCandidate, ReviewDecision (M15 pre-sign owns review, no M17 relation required). ACL+exact digest, parsed provenance, invalidation. AI candidate/read-only. |
| M17 Agreement | AgreementRecord, PartyReference, AgreementRelation, AgreementSet, MetadataFact, Obligation, RenewalMarker, Worksheet. References signed/external artifacts; user confirms metadata and timing; graph traversal respects ACL. |
| M18 Notification | DeliveryIntent (typed outbox in S01), Attempt, Preference (later). Provider accepted not business action, retry idempotency. |
| M19 Operations | PolicyVersion, OperatorAudit, IncidentStatus, RetentionHold; no blanket doc/key authority. |
| M20 Automation | WorkflowDefinitionVersion, WorkflowInstance, StepRun, Trigger, ActionProposal/Approval, AdapterGrant; bounded versioned runner and explicit approvals, no unrestricted AI actions. |
| M21 Forms/DocGen | FormDefinitionVersion, FormInstance, Submission, DocTemplateVersion, DataBindingSnapshot, GenerationArtifact; server validates typed input, new DRAFT DocumentVersion, no auto Sign. |
| M22 Agreement desk/CLM | AgreementRequest, RequestParticipant, DraftReviewVersion, Comment, ClauseVersion, PlaybookVersion, RequestApproval, ConnectorGrant/Mapping. Request approvals not cryptographic signature; explicit handoff to envelope. |

```mermaid
flowchart LR
  W[Workspace] --> D[Document]
  D --> V[Immutable DocumentVersion]
  T[Published template / form / DocGen artifact] --> V
  R[Agreement request review and new draft] --> V
  V --> E[Envelope snapshot + items]
  E --> REC[Recipient assignment & route]
  REC --> AU[Scoped consent and SignatureAuthorization]
  AU --> C[Candidate revision]
  C --> P[Verified durable PDFRevision]
  P --> SIG[Signature evidence]
  KEY[KeyRef + cert] --> SIG
  P --> VR[Verification report]
  V --> AI[Scoped index + citations]
  P --> AI
  P --> REPO[AgreementRecord metadata]
  E --> EVT[Outbox]
  EVT --> N[Notification]
  EVT --> WF[Allowlisted workflow instance]
```
Only the activated slice closes explicit relation/foreign key scopes, object digest/ownership, unique idempotency constraints, enum transitions and atomic operations, API/worker DTOs, artifact reconciliation and retention. Do not map this prose 1:1 to tables without review.

**Separate source and envelope artifacts:** Document owns immutable source DocumentVersion; EnvelopeItem owns R0 (as-sent prepared field structure) and R1..Rn committed revision chain; temporary sign preparation has independent bytes, whole-file digest and ByteRange/DER digests. No source rewrite or shared head. PKI, consent, authorization, job, candidate, signature and evidence remain distinct conceptual trust records; no physical merge without proven safety.

## Ownership and cardinality

| Boundary | Relation and decision |
|---|---|
| M01 → M03/M14/M18 | One global user has 0..1 password, 0..n historical challenges, sessions and factors. At most one active and one pending TOTP. A successful EMAIL_VERIFY issue owns exactly one typed intent with 0..n attempts. LOGIN_MFA has no delivery. Each transition commits its own audit fact. |
| M03 | User ↔ workspace is many-to-many through one membership per pair. Only verified activation creates a PERSONAL workspace with exactly one matching active OWNER. A user may also join multiple organizations later. Workspace context grants no document permission by itself. |
| M05 → M06/M07 | One document has immutable versions. An envelope item pins one authorized version. The same version can be used in multiple items across envelopes, each with its own revision chain. M07 binds fields to the correct item and assignment. M08 templates copy definitions, never active grants. |
| M09/M10 → M11/M12 | Routing establishes eligibility. Portal resolves an assignment grant for a verified account and exact items. M11 owns identity enrollment, key and cert. M12 binds one authorization to the reviewed bytes, signer, current session, certificate and head. One job owns the fenced attempt and candidate, with at most one published successor for the expected head. |
| M13/M14 | Independent verification takes exact bytes and trust inputs. M12 accepts only a matching result and atomically publishes head, signature and required M14 evidence. Report validity does not follow from an envelope status or audit row. |
| M15/M16 | Derivatives identify exactly one immutable source or preview and parser/config version. Recheck tenant, session, ACL or assignment and digest before retrieval and before response. Never mix citations across versions. Denied or stale scope cancels release. No transition back into signature authorization. |

**Dependency direction.** Composition passes the same transaction client to narrow owner functions. M01 calls M03 createPersonalOwner, M18 enqueue and M14 append. The mail worker uses a scoped IAM eligibility read supplied by composition, never imports a registration service that imports it back. S09 calls a session read, never the login controller. Future cross-owner coordinators follow the same rule. A workflow order or a supporting capability does not imply a reverse module import or completion of that feature.

**Normalization.** Membership role belongs to the pair, the personal owner reference to the workspace. Their equality is a transaction invariant. Challenge target and auth_version are issuance snapshots. The copied account scope on delivery and attempt rows makes a composite FK possible and requires equality guards. Attempts preserve each I/O outcome while the intent owns scheduling. Keep these distinct from business facts and from immutable evidence.

## Logical ERD

Các quan hệ sau để đọc kèm bảng owner và [vòng đời](states.md). `||` là một, `o|` là tối đa một, `o{` là nhiều hoặc không, `|{` là một trở lên. Quan hệ theo phiên bản hoặc tham chiếu liên module có thể được kiểm tra tại command. Chúng chưa quy định FK. [Schema vật lý và FK](database-schema.md#s01-physical-review) chỉ áp dụng Slice S01.

### Tài khoản và vùng làm việc

```mermaid
erDiagram
  User ||--o| PasswordCredential : authenticates
  User ||--o{ Challenge : owns
  User ||--o{ Session : opens
  User ||--o{ Factor : enrolls
  Session ||--o{ Factor : starts_enrollment
  Challenge ||--o| DeliveryIntent : email_verify
  DeliveryIntent ||--o{ DeliveryAttempt : fences
  User ||--o{ Membership : holds
  Workspace ||--o{ Membership : scopes
  Workspace ||--o{ Invitation : invites
  Workspace ||--o{ ResourceGrant : scopes
  Workspace ||--o{ Document : contains
  User o|--o{ AuditFact : acts
```

M01 kiểm session trước khi M03 phân giải membership và grant còn sống. M02 cập nhật hồ sơ riêng, giữ nguyên subject chứng thư và snapshot cũ. M04 chỉ chiếu dữ liệu đã lọc. Invite PENDING ghim tổ chức, email và role. Khi accept kiểm lại đúng chủ thể và quyền bên mời, giữ một membership mỗi cặp. Không tạo membership cho người ký ngoài. Trong Slice S01, M18 chỉ nhận intent của EMAIL_VERIFY, bắt buộc một khi issue thành công. Audit M14 có thể có actor SERVICE hoặc chưa biết account.

### Tài liệu, gửi và ký

```mermaid
erDiagram
  Document ||--|{ DocumentVersion : versions
  TemplateVersion ||--o{ RoleSlot : defines
  TemplateVersion o|--o{ Draft : initializes
  Envelope ||--o{ EnvelopeSnapshot : freezes
  EnvelopeSnapshot ||--|{ EnvelopeItem : pins
  DocumentVersion ||--o{ EnvelopeItem : supplies
  EnvelopeSnapshot ||--|{ RouteGroup : orders
  RouteGroup ||--|{ Assignment : schedules
  Assignment ||--o{ RecipientGrant : limits
  Assignment ||--o{ Field : fills
  EnvelopeItem ||--o{ Field : places
  EnvelopeItem ||--|{ PDFRevision : chains
  Assignment ||--o{ Consent : reviews
  Consent ||--o| Authorization : scopes
  Certificate ||--o{ Authorization : binds
  Enrollment ||--o{ Certificate : issues
  KeyVersion ||--o{ Certificate : matches
  Authorization ||--o| SigningJob : consumes
  SigningJob ||--o| CandidateArtifact : prepares
  CandidateArtifact ||--o{ VerificationReport : checks
  SigningJob ||--o| SignatureRecord : publishes
  PDFRevision ||--o| SignatureRecord : appends
  SignatureRecord ||--|{ EvidenceReference : proves
```

M05 giữ bản nguồn. M06–08 sao chép định nghĩa vào draft và freeze item, trường, thứ tự. M09–10 cấp đúng lượt và chặn decline, void, expiry hoặc revision cũ. M11 quản lý liên kết key version với chứng thư, M12 giữ head từng item từ R0. M13 kiểm bytes độc lập, kể cả file ngoài hệ thống không có job. M14 lưu fact và bằng chứng. Sơ đồ chỉ biểu diễn nhánh report cho candidate nội bộ. Một revision mới không thay thế bytes đã ký trước. Kết quả ký bất định cần reconcile trước mọi quyết định tiếp theo.

### Trí tuệ tài liệu và hồ sơ

```mermaid
erDiagram
  SourceBinding ||--o{ ParseArtifact : derives
  ParseArtifact ||--o{ Chunk : segments
  ParseArtifact ||--o{ ExtractionCandidate : suggests
  ExtractionCandidate ||--o{ ReviewDecision : reviews
  ConversationScope ||--o{ Answer : contains
  Answer ||--o{ Citation : cites
  Chunk ||--o{ Citation : locates
  AgreementRecord ||--o{ MetadataFact : records
  AgreementRecord ||--o{ Obligation : tracks
  AgreementRecord ||--o{ RenewalMarker : schedules
  AgreementRecord ||--o{ AgreementRelation : relates
```

M15 gắn nguồn với đúng DocumentVersion, revision hoặc preview được phép và digest. Chỉ OCR khi cần. Chunk giữ nguồn, trang và locator. M16 kiểm lại phiên, ACL, version và quyền xem trước khi truy hồi và trả lời. Không đủ nguồn thì từ chối hoặc báo thiếu, không tự tạo citation. Khi thu hồi quyền phải chặn ngay cả khi cache/chunk chưa dọn. M17 chỉ nhận metadata đã xác nhận với provenance. Relation liên kết hai hồ sơ trong phạm vi cho phép, không cấp quyền gián tiếp.

### Vận hành và mở rộng

```mermaid
erDiagram
  PolicyVersion ||--o{ PolicyDecision : constrains
  Incident ||--o{ OperatorAction : records
  WorkflowVersion ||--o{ WorkflowInstance : runs
  WorkflowInstance ||--o{ StepRun : executes
  StepRun ||--o{ ActionProposal : suggests
  ActionProposal ||--o{ ApprovalDecision : reviews
  FormVersion ||--o{ FormInstance : opens
  FormInstance ||--o{ Submission : collects
  DocTemplateVersion ||--o{ GenerationArtifact : renders
  BindingSnapshot ||--o{ GenerationArtifact : pins
  AgreementRequest ||--o{ DraftReviewVersion : revises
  DraftReviewVersion ||--o{ Comment : discusses
  DraftReviewVersion ||--o{ RequestApproval : records
  ConnectorGrant ||--o{ ConnectorCall : limits
```

M19 không kế thừa quyền tài liệu khi xử lý sự cố. M20 đánh giá trigger đã commit và chỉ chuyển đề xuất cho người có thẩm quyền. M21 validate submission và binding rồi chuyển artifact qua M05 để tạo version độc lập. M22 giữ revision đàm phán, phê duyệt và scope connector, chuyển sang draft mới qua M06. Đây là các nhánh logic theo nhu cầu, chưa yêu cầu lưu riêng từng node, generic event bus hoặc thêm kho dữ liệu.
