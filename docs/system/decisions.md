# Decision registry (D01/D02)

| ID | Status | Quyết định | Authority / next gate |
|---|---|---|---|
| DEC-01 | USER ACCEPTED, GVHD OPEN | Không blockchain; PKI, evidence & verification + AI | Nên 24/12/2026; xác nhận GVHD còn OPEN |
| DEC-02 | BASELINE CANDIDATE / POC_NOT_RUN | OpenBao Transit + PKI, CMS/PAdES, key/cert match | D02 proof |
| DEC-03 | USER ACCEPTED | External signer own account, verified email, manual synthetic identity approval theo isolated role, per-signer cert, no implicit membership | Nên 24/12/2026; GVHD/identity assurance scope OPEN |
| DEC-04 | PROPOSED / OPEN | PAdES B-B ứng viên, trust pack, revocation/time unknown; profile nâng cao sau | D02 proof |
| DEC-05 | USER ACCEPTED TARGET / phase proposal | P0 one PDF two signers & AI, sản phẩm cuối hướng đủ eSignature cơ bản và advanced useful features | Nên yêu cầu mở rộng 24/12; timeline & detailed phase proposal |
| DEC-06 | PROPOSED | Slice S02 cần workspace và membership thật. Fixture chỉ dùng cho proof. RBAC/ACL độc lập với role PKI | D02 review |
| DEC-07 | USER ACCEPTED DIRECTION / model OPEN | Local-first single-doc version-aware RAG, synthetic-only approved hosted fallback if required | Nên 24/12; model/bench D02 |
| DEC-08 | PROPOSED | Native PDF 1–10 trang/10 MiB cho AI P0, 40 query records, negative tests | D02 and D08 |
| DEC-09 | OPEN | Exact render/revisions, allowed changes, serial commit & fresh consent | D02 proof |
| DEC-10 | OPEN | Cancel/expiry race/reconcile durable state | D02 proof |
| DEC-11 | OPEN | Retention, deletion, trust and audit evidence | D02/D03 |
| DEC-12 | UPDATED TARGET | Agreement repo, multi-doc, semantic search/obligations và advanced automation được **roadmap** P1/P2/P3, không P0; AI không action-sensitive | User mở rộng 24/12; engineering phase review |
| DEC-13 | BASELINE / UI APPROVAL OPEN | [Hệ thiết kế](../../DESIGN.md) đã có, duyệt Stitch theo vùng | D04 |
| DEC-14 | LOCAL WORKSPACE | Checkout hiện tại có source và journal. Không có revision Git đã commit khi review | Không tự chọn branch hoặc push |
| DEC-15 | DEMO SCOPE | Không legal-grade/qualified claim; synthetic only; enterprise regulated adapter nếu duyệt riêng | Nên + GVHD |
| DEC-16 | OPEN | Independent verifier modes & trust/compromise model | D02 proof |
| DEC-17 | PROPOSED | Sequential P0; multi-doc, parallel, approver/viewer, workflow etc thuộc mục tiêu mở rộng | D02 design/P1-P2 |

Các ADR kỹ thuật D02 là đề xuất có nguồn; không tự nâng thành ACCEPTED nếu chưa PoC/review. Quyết định người dùng không đồng nghĩa GVHD đã chấp thuận, tiêu chuẩn pháp lý hay benchmark đã đạt. Nếu thay đổi, ghi version/author/reason/supersedes.

**D05 AI data profile clarification:** demo and evaluation synthetic; local authorized upload capability under server-controlled data/security release + workspace opt-in; actual sensitive uploads not activated by this definition. Hosted strict approved synthetic fixture/question only, never real data. See [DEC-07](#server-controlled-data-profiles).


- D05: current S01 contract candidate only; future technical decisions per-slice after PoC. Account-global delivery and preauth are engineering fixes; no trust model silently changed. Actual local-sensitive AI release requires explicit data policy approval.


---

# DEC-01 — No Blockchain
Status USER_ACCEPTED (24/12/2026), GVHD OPEN. Context: nền tảng ký kết tập trung với người dùng cá nhân / workspace tổ chức không có yêu cầu ledger do nhiều operator độc lập vận hành; chứng minh integrity và signer identity tốt hơn bằng PKI, per-user CMS/PAdES, trust pack và bằng chứng quy trình. Blockchain/anchoring/TSA là lựa chọn khác nhau; blockchain không thay thế key protection, identity proof, availability của file hoặc bằng chứng thời điểm ký chính xác. Không loại bỏ nhu cầu bảo vệ audit; lưu lịch sử, manifest provenance, ACL, backup và đối soát; hạn chế nếu operator/CA bị compromise. Chỉ mở lại ADR nếu có bài toán shared ledger và governance độc lập thật, không đưa vào MVP hay product target. [NISTIR 8202](https://csrc.nist.gov/pubs/ir/8202/final). Chi tiết review D01-R blockchain.


---

# DEC-03 — External signer participation
Status USER_ACCEPTED direction (24/12/2026), implementation D02 PoC OPEN. Recipient bên ngoài đăng ký/đăng nhập tài khoản riêng, redeem invitation vào scoped assignment (không auto membership), email verify -> fixture identity review bởi PKI_OPERATOR tách sender/signer -> per-person key/cert match. Khi ký, fresh MFA/explicit intent gắn exact revision/digest/turn. Có thể đọc assigned preview sau kiểm quyền nhưng không ký trước active cert. Không thu CCCD thật/eKYC/qualified claim. Advanced external CA/identity provider adapters là mở rộng riêng có policy/test, không bypass P0 invariants. Chi tiết docs/system/pki-and-signing.md.


---

# DEC-05/12 — Product parity target, phased delivery
Status USER_ACCEPTED broad target (24/12/2026), technical specs and phase schedule PROPOSED. Hệ thống cuối hướng đến đủ nhóm cơ bản eSignature và các nâng cao thực dụng của DocuSign IAM/CLM, riêng UI do Nên thiết kế (không nhãn hiệu/pixel). 41 MUST core slices P0 không phải toàn sản phẩm. P1 regular/core product functionality; P2 advanced useful: bulk, multi-doc/advanced fields/routing, smart template, Web Forms/generation, AI review/search/extraction, agreement management, obligations, automation; P3 enterprise adapters/complex CLM, strong identity external, integrations nếu khả thi. Không sao chép dịch vụ regulated notary/payment/qualified CA hay cam kết external app ecosystem, no autonomous AI sensitive action. Từng feature ID/năng lực được map source & scope/phase; mọi gap minh bạch. Nếu người dùng muốn thêm thành phần ngoài P0/P1/P2, có DEC/ADR mới, không đổi security invariant.


---

# DEC-07 — AI and data policy (D05 clarification)

User-approved direction local-first version-aware RAG, synthetic demo/evaluation, hosted fixture-only. **Local user-upload capability is a product requirement; activation for actual data remains gated, not implicitly authorized.** No real data used in PoC. Exact model/config/benchmark not selected; GVHD approval not verified.

TrustSign hỗ trợ AI xử lý nội bộ PDF do người dùng tải lên, một snapshot có quyền truy cập, theo đúng hash và phiên bản, native PDF tiếng Việt 1–10 trang ≤10 MiB ở P0. Phạm vi demo/benchmark/kiểm thử chính thức vẫn dùng fixture và danh tính synthetic, không dùng tài liệu/PII thật trong benchmark, ảnh chụp, docs hoặc log. Khả năng xử lý upload thực tế được đặc tả và kiểm thử bằng PDF synthetic mới đi qua luồng upload thông thường. Chỉ kích hoạt Local AI cho dữ liệu thật phù hợp sau khi duyệt phạm vi dữ liệu, policy vận hành và kiểm thử bảo mật/quyền riêng tư; dữ liệu thật nhạy cảm chưa được mặc định chấp thuận. Khi LOCAL_UPLOADS_APPROVED đã kích hoạt, PDF hợp lệ do người dùng tải lên và câu hỏi tự do trong giới hạn không cần trùng fixture/hash/câu hỏi benchmark. Quyền truy cập, exact version, opt-in và quota vẫn bắt buộc. Hosted API chỉ dành cho fixture đúng hash và câu hỏi/context synthetic được phê duyệt riêng về provider/data/budget; tuyệt đối không gửi tài liệu, prompt, embedding, excerpt, PII thật hoặc dữ liệu nhạy cảm ra provider, không tự fallback. AI chỉ đọc/phân tích/đề xuất, không ký, gửi mail, sửa PDF/ACL/workflow hoặc đưa kết luận pháp lý; lỗi AI không chặn ký.

## Server-controlled data profiles
- **DEMO_FIXTURES / LOCAL_ONLY**: Controlled synthetic fixture manifest and questions; default thesis demo/benchmark; product profile tested in isolated environment only with fresh synthetic uploads.
- **LOCAL_UPLOADS_APPROVED / LOCAL_ONLY**: Ordinary user-uploaded PDF and bounded freeform question allowed only after server-controlled local-data release/security gate, workspace opt-in and request-specific authorization; no fixed fixture hash/question coupling after activation; actual SHA identity still mandatory. Sensitive real docs require separately approved data-class privacy/retention gate. Never external egress.
- **DEMO_FIXTURES / HOSTED_FIXTURE_ONLY**: Separate operator/provider/data/budget approval and exact synthetic bytes/hash + approved question/prompt/context allowlist; no real text, metadata/PII/key/secret, arbitrary URL or user self-declaration; no silent fallback.

Gate: No real docs/PII used in evaluation or evidence. Before live actual-data release: owner-approved allowed data classes, local-only networking and model config, runtime role ACL/sandbox, retention/TTL/deletion/backups encryption and operator/incident policy, actual negative test acceptance and separate workspace opt-in. Actual sensitive documents require separate authorization. All tests NOT_RUN. No AI signing/approval/write/send authority; no legal compliance claim.

[Security design](ai-rag.md), [S08](vertical-slices.md).


---

# ADR-D02 — Stack

[Stack đã chọn](../../ARCHITECTURE.md#stack-đã-chọn) áp dụng theo slice. Phiên bản, license, tương thích và năng lực runtime phải kiểm chứng. Không thay trust model để vừa một thư viện.

## Library decisions

Sau B0/B1, dùng [manifest API](../../apps/api/package.json), lockfile và [bằng chứng](implementation-status.md) để xác nhận công cụ đang dùng. Các lựa chọn cho slice tương lai chỉ xem xét khi kích hoạt. skills-lock.json chỉ dành cho skill.

| Quyết định | Khuyến nghị và điều kiện đổi |
|---|---|
| DB và migration · B0 | `pg` với parameterized SQL, một client qua các owner và một [runner](../../apps/api/scripts/migrate.mjs). Không thêm ORM hay migration runner thứ hai. |
| Validation · S01 | Validation strict có kiểu tại biên theo [OpenAPI](openapi.yaml), kiểm field thừa, oneOf, Unicode và lỗi. Chưa có dependency schema validator, không tự thêm. |
| TOTP · P01c | [Giới hạn proof](../features/F01-02_dang-nhap-va-mfa-totp/technical-spec.md#giới-hạn-proof-02-02) tách login và live read khỏi enrollment. Chưa pin package. Chọn thư viện theo vector, counter/replay và policy đã chốt. Kiểm restart và cleanup adapter độc lập trước khi mở verify. |
| Tests và logging · S01 | Giữ [node:test và loopback HTTP](engineering.md#kiểm-thử). Log allowlist tối thiểu, không ghi nguyên error/request. |
| Routing, state và forms · B4 | So React Router với router tương thích có sẵn theo deep-link/return path. Hook typed và state form cục bộ trước. Chỉ cân nhắc TanStack Query nếu cần cache invalidation theo session/ACL, React Hook Form nếu form động và lỗi nhiều trường. Không cache proof. |
| Object store · P03 | Chưa chọn vendor. Thử S3-compatible candidate (ví dụ SeaweedFS) với private read, conditional write, readback digest, version, crash và cleanup trước publish. Local directory không chứng minh S3. |
| AI · P08 | Worker Python qua job/IPC hẹp, chưa chọn framework. Đo full-text và hybrid pgvector với cùng allowlist, citation, recall và ngân sách RAM. Dùng BGE-M3 khi phù hợp. Thay model cần version hóa và dựng lại index. Không mở HTTP service mặc định. |

# D03 design decisions and blockers
User approved D01 scope / three decisions; D02 candidate architecture NOT_RUN. D03 is draft contracts, no proof.
| ID | Status | Proposal | Gate |
|---|---|---|---|
| D03-01 | PROPOSED | PostgreSQL physical proposal, UUID, same-workspace composite FK, timestamps | schema review & migration validation D06 |
| D03-02 | PROPOSED | App authorization + optional RLS defense-in-depth, account-global cert and scoped recipient grant | negative tests |
| D03-03 | PROPOSED | HTTP /api/v1, cookie session + CSRF. Owner command và worker Slice S01 trong process, không có /internal/v1. Chỉ xét authenticated adapter khi cần tách runtime | D02/03 review & test |
| D03-04 | PROPOSED | Immutable artifact/snapshot, CAS per item, outbox, idempotency and unknown-effect reconciliation | POC-01..08 |
| D03-05 | PROPOSED | Exact preview-byte source scope + ACL, local RAG, synthetic-only hosted fallback approval | D02 AI PoC and D08 |
| D03-06 | PROPOSED | 148 feature mappings all phases; 41 feature P0, D04 visual, D06 plan | typed hard dependency closure and reviewer approval before code |
| D03-07 | OPEN | retention/TTL/physical index tuning, time/revocation and allowed revisions | runtime proof/owner review |
| D03-08 | OPEN | exact runtime/engine versions, storage provider, PKI/RAG provider PoC | NOT_RUN, if fail propose ADR, not bypass |
GVHD approval unverified; no legal/commercial parity or implementation claim.


**D05 AI data profile clarification:** demo and evaluation synthetic; local authorized upload capability under server-controlled data/security release + workspace opt-in; actual sensitive uploads not activated by this definition. Hosted strict approved synthetic fixture/question only, never real data. See [DEC-07](#server-controlled-data-profiles).


---

# D04 review decisions — pending owner approval
User already approved no blockchain, separate internal signer enrollment, bounded local-first AI, broad DocuSign-like roadmap. Do not reopen these. The following are required contract details, not implemented changes. Some original finding IDs overlap; group by decision theme to avoid repetitive approval. 

| Proposed decision | Findings | Recommendation for Nên | Gate |
|---|---|---|---|
| REV-DEC-01 — exact step-up purpose & target | API-04, SEC-REV-03 | Explicit certificate revoke/renew and distinct operator decision purpose bound existing cert/immutable request, session/subject/auth epoch; no wildcard ADMIN_ACTION. | Before PKI actions code |
| REV-DEC-02 — P0 PKI queue | API-05 | Promote minimal ACL-filtered independently assigned review queue/detail OR keep fixture-only demo with documented operator known ID. Recommend minimal queue so P0 UX complete, review role no self approval. | Before operator UI implementation |
| REV-DEC-03 — portable trusted status and verifier wire verdict | SEC-REV-01, SEC-REV-02 | Public signed CRL bytes + issuer chain bounded version/hash pinned portable pack, validate offline; current-time/policy verdict explicitly labelled checkedAt/status, historical unknown no false green. New wire fields/enums require approval. | Before verifier production/claim |
| REV-DEC-04 — exact preview selection | SEC-REV-04 | Explicit item and prepared-review vs committed-head selector, exact hash/ID/live assignment. No default fallback when stale/ambiguous; disable AI only, signing separate. | Before recipient AI panel implementation |
| REV-DEC-05 — root policy curation separation | SEC-REV-07 | Separate authorized trust-policy approver/publisher with immutable review/pin list; fixture PKI reviewer or admin not implicit root authority. | Before trust publication |
| REV-DEC-06 — CA callback digest persistence | SEC-REV-08 | Durable attempt/fence/result digest for callback replay/reconcile, independent DER/SPKI/CSR check; decide storage/logical attempt record. | Before remote issuer adapter |
| REV-DEC-07 — canonical attachment empty digest | DB-07 | Approve fixed canonical empty attachment manifest representation and explicit no-attachment domain; READY/CONFIRMED compare same digest. No silently selected cryptographic input. | Before sign preparation PoC |
| REV-DEC-08 — ownership | DB-12 | Last active OWNER required when OWNER distinct from ORG_ADMIN; formal transfer atomic, personal owner immutable, approved recovery when last owner disabled. | Before org admin ownership code |
| REV-DEC-09 — pre-auth/federation/provider credential realms | API-07, API-08 | Short-lived browser-bound pre-auth challenge and login CSRF; separate OIDC callback, API client and webhook signature schemes with audience/scopes. P3 adapter disabled until approved. | P0 login gate and P3 integration |
| REV-DEC-10 — API errors / export MIME | API-11, API-12 | Separate payload size from quota/business dimension; structured JSON vs opaque PDF/ZIP, explicit Content-Disposition proof. | Before affected API/UI |
| REV-DEC-11 — missing core/product UI APIs | UI-REV-02/03/04/05 | Scoped inbox list, authorized avatar/appearance artifact flows, password change/factor inventory/disable, connector/client inventory; review exact scope/phase before adding APIs. Don't remove feature or fabricate endpoint. | P1/P3 affected screens |
 
## Open proof gates (not user change approval)
DB-04, DB-06, DB-09, API-09, SEC-REV-10, SEC-REV-11: concrete DB NULL/active-slot uniqueness + same-envelope/snapshot/source/actor guards; issuance concurrency/unknown result and provider durable candidate fields; actual OpenBao/PAdES per-key/API/CSR/CMS/revision PoC; coordinated restore from old revocation/nonce state. All NOT_RUN. D02 proof plan and D08 suite need exact environment, synthetic fixtures, output and approval. 
Original D01–D03 decisions remain scoped; these are candidate additions. Status DECISION_REQUIRED / NOT_RUN, not accepted by Nên or GVHD.


## D05 disposition
No mass owner approval: REV-DEC-09 first-party preauth/Origin/CSRF specified as current candidate, P01 security proof mandatory; REV-DEC-08 strict last active OWNER recommendation reviewed before S02 membership changes (business ownership recovery only ask if changes). Other PKI/AI/verifier/schema findings reviewed per relevant future slice. No blind merges in trust; user direction from prompt. D04 findings are not all blockers to S01. Actual-data AI activation and legal/public-CA trust changes still require explicit approval.

## ADR — HTTP adapter và tổ chức source

Express 5 là HTTP adapter duy nhất. [Kiến trúc](../../ARCHITECTURE.md#cấu-trúc-source-chuẩn) và [engineering](engineering.md) chốt backend theo domain/capability, frontend theo layer và domain. [createApp](../../apps/api/src/app.ts) ghép route đã triển khai. Đối chiếu [mapping](engineering.md#mapping-refactor) trước khi thay đổi code đã có. Giữ OpenAPI và [quy tắc transport](engineering.md#express-5-adapter).
