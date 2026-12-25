# Delivery precedence and support

[Product registry](../generated/features.json) retains original raw dependency candidates. Four raw strongly connected groups (auth/workspace: 7, signing/trust: 10, completion/evidence: 2, AI/negotiation: 2) and ten raw inverse product-phase edges show these are related behavior, not a safe execution order. [Manifest](../generated/feature-context-manifest.json) now specifies minimum hard precedence, support capabilities and deferred/co-delivered reasons. It retains candidate refs. No AC is silently removed.

S01 IAM → S02 workspace → S03 documents/ACL → S04 draft/send/read → S05 cert → S06 sign/verify → S07 evidence/notification → S08 AI → S09 advanced by chosen feature. Independent isolated P05/P06 spike may run early without enabling production signing.

- Hard edge means prerequisite minimum outcome must exist and be verified. Proposed graph is acyclic, not proof of running implementation. Co-delivered capabilities require real tests within consuming increment; do not demand full later feature UI for internal guard.
- Partial features cannot be marked fully verified before all applicable ACs, including later signing integration. P0/P1/P2/P3 product targets preserved; P1 minimal workspace membership needed in S02. S09 improvements may serve earlier journey.
- When planned feature is activated, inspect exact requirement and code; validate typed hard/soft closure and scope against real evidence. Unresolved blocker cannot be silently skipped.

## Classified co-delivery or optional edges

| Feature | Raw referenced feature | Resolution for minimum outcome |
|---|---|---|
| F01-02 | F01-04 | Issue/check live sessions inside F01-02; full session revoke/list follows. |
| F01-04 | F01-03 | P1 recovery adds revocation trigger; own logout/revoke does not wait. |
| F01-04 | F19-01 | P1 admin disable; ACTIVE guard still mandatory in S01. |
| F03-01 | F03-03 | Atomic owner membership support first; full role admin later. |
| F03-02 | F03-03 | Invitation acceptance creates minimal membership; full role admin follows. |
| F03-03 | F03-04 | Membership guard before document ACL S03, revocation still immediate. |
| F07-04 | F06-03 | P0 manual save/CAS; P1 expanded send config soft per requirement. |
| F08-06 | F03-05 | P1 workspace sharing via F03-03; P2 groups/locked policy later. |
| F09-01 | F12-02 | S04 sequential eligibility; actual progression only after S06 commit. |
| F09-03 | F12-03 | S04 cancel/expiry guard; S06 in-flight race test mandatory. |
| F09-04 | F14-02 | Evidence binding must commit with completion S06; complete bundle export S07. |
| F10-01 | F11-01 | S04 assigned read only; enrollment required for signing not reading. |
| F10-03 | F12-01 | Paired consent and one-use authorization S06; consent precedes grant, jointly tested. |
| F10-04 | F14-02 | Completion receipt uses committed manifest S06; full export S07. |
| F10-10 | F19-03 | P1 versioned disclosure policy scoped here; general system policy admin P2. |
| F11-03 | F14-01 | Audit append support from S01; full cross-domain audit S07. |
| F11-04 | F13-01 | Trust pack first, independently integrated S06. |
| F12-01 | F14-01 | Durable append mandatory now; full audit view S07. |
| F12-03 | F13-02 | Validation core must independently approve candidate; full two-signature/report AC requires signed artifacts, not public UI before commit. |
| F12-03 | F14-01 | Durable signing provenance mandatory now; full audit view S07. |
| F13-02 | F13-01 | Validation core first; public report wraps it; test two signatures together. |
| F15-03 | F15-02 | P0 native PDF; OCR optional P1. |
| F17-01 | F15-03 | Optional AI metadata extraction; repository lists completed signed records with confirmed/manual metadata or UNKNOWN, preserving source hash and ACL. |
| F17-02 | F15-03 | Optional candidate extraction; a human-confirmed manual obligation with source works independently. Never auto-create from extraction. |
| F17-02 | F18-02 | Optional reminder extension; obligation owner/status and human confirmation work without reminder delivery. |
| F17-03 | F15-03 | Optional AI date extraction; human-confirmed source/manual date with timezone works independently. Reminder gate remains for full F17-03 AC. |
| F16-01 | F15-03 | Summary/extraction optional context; exact F15-01 version/ACL native text and citation validation suffice for single-document Q&A. |
| F16-02 | F15-03 | Summary/extraction optional context; read-only recipient Q&A requires exact authorized frozen preview and F15-01/F16-01, not summary feature completion. |
| F16-06 | F20-06 | P3 agent studio optional per requirements; proposal only in P2. |
| F18-04 | F06-08 | P1 current recipient visibility/resend; correction and webhook branch P2. |
| F20-05 | F22-05 | P2 local triggers; P3 external connector optional. |
| F22-03 | F15-08 | Manual versioned negotiation first; optional AI redline later. |

## Minimum additional hard edges derived from existing preconditions

| Feature | Added prerequisite |
|---|---|
| F03-01 | F01-02, F01-04 |
| F03-04 | F03-01, F03-03, F05-01 |
| F04-01 | F03-04, F09-01 |
| F04-02 | F14-01 |
| F05-01 | F03-01, F03-03 |
| F05-02 | F03-04 |
| F05-03 | F03-04 |
| F05-04 | F03-04 |
| F06-01 | F03-04, F05-04 |
| F06-04 | F06-02, F07-02, F07-03, F07-04 |
| F07-04 | F06-01, F07-02, F07-03 |
| F08-06 | F03-03 |
| F09-01 | F06-02, F06-04 |
| F10-01 | F01-02, F01-04, F09-01 |
| F10-02 | F10-01 |
| F10-03 | F10-02, F11-03 |
| F11-01 | F01-02, F10-01 |
| F11-04 | F11-03 |
| F12-01 | F11-03 |
| F12-03 | F09-03 |
| F13-02 | F11-04 |
| F15-01 | F03-04, F05-01, F05-03 |
| F17-01 | F09-04 (requires committed completed envelope; completion transitively requires signed artifacts, guards and document ACL) |
| F18-01 | F09-04, F10-04, F14-01, F14-02 |

F13-02 core precedes signed publication through the independent_validation_core support capability; full F13-02 AC including two appended signatures is tested with actual F12-02 output. F12-02 and F12-03 do not require full public verifier/report delivery first.

F05-01 first private document ACL is atomic support during publication; F03-04 then completes grant/revoke enforcement. No public unrestricted upload while waiting for share UI.

## Support capabilities

Ba phần M03, M14, M18 của F01-01 có [evidence giới hạn](../journals/2026-12-25-s01-registration.md#f01-01-be). Xem `observed_scope` và `verification_status` trong support do selector trả. Các dòng sau mô tả yêu cầu, không tự cấp trạng thái cho feature.

| Capability | Slice / proof gate | Required behavior |
|---|---|---|
| account_email_delivery | S01 / P01b | ACCOUNT delivery no workspace, no raw OTP |
| account_audit_append | S01 / P01b/P01c | Append scoped facts with no secrets; expand at each slice |
| personal_workspace_activation | S01 / P01b | Atomic verified account, final credential, personal OWNER |
| session_issuance | S01 / P01c | Issue/check real live session; MFA pending never session |
| owner_membership_policy | S02 / P02 | Owner/membership protection before lifecycle administration |
| private_document_acl | S03 / P03 | Private ACL and tenant binding on first upload, extend grant/revoke |
| pre_send_snapshot | S04 / P04 | CAS draft, freeze exact snapshot, no sender sign |
| sequential_route_guard | S04 / P04 | Current assignment only; no cryptographic commit yet |
| cancel_expiry_guard | S04 / P04 | Terminal/expiry blocks future action; P06 signing race |
| certificate_eligibility | S05 / P05 | Same key/cert, revocation/expiry and signed CRL |
| consent_grant_pair | S06 / P06 | Exact consent/fresh MFA + one-use grant |
| independent_validation_core | S06 / P06 | Independent PDF + trusted pack validation before publish |
| evidence_commit_subset | S06 / P06 | Committed artifact/signature/revision/provenance with completion |
| signing_event_delivery | S04/S06/S07 / P04/P06/P07 | Scoped invitation/ready and terminal committed events; no premature/expired link and no false completion from email. |
| local_data_activation_policy | S08 / P08 | Local synthetic-first; separate approval/isolation/privacy gate for sensitive data |

At activation select exact sub-scope, verify hard predecessor outcomes plus support capabilities, gate and security; update manifest if newly discovered real hard edge, check cycles and status. Only consequential business/trust changes need approval. No unrelated future schema/API freeze. Record actual run/AC results in [status ledger](implementation-status.md).

## Sequencing clarification
Prepare PDF/DER stage is a capability within F12-02 before F10-03 review/consent; actual crypto occurs after authorization F12-01. Do not introduce a cyclic full-feature dependency to express these co-delivered substeps. F11-05 operator decision/detail minimum is S05 support; F14-02 minimal evidence digest/manifest S06 and richer export S07; F18-01 S04 invitation/ready and S06 completion event subsets precede S07 audit view. F03-02/03 minimal S02b despite original P1. Full conditions remain in [slices](vertical-slices.md); support edges are not whole-feature completion.

## Second independent dependency review

Six raw AI/reminder relations are now optional (see table); the minimum completed-agreement outcome adds F17-01 → F09-04. This changes **478 → 473** hard precedence edges, preserves all raw refs and the 148 product IDs/ACs, and the existing implementation ranks remain topological. F16-04 only requires the existing F16-01 Q&A capability and a finite explicit selection; F16-03 repository search is optional and was not a raw hard edge. F17-03 still requires the confirmed-date reminder capability F18-02 for its full reminder/cancellation AC; human date entry does not require AI extraction. No unrun prerequisite or product scope is marked complete.

## Kiểm tra dependency theo hành vi

Sau mốc 473, bổ sung tám cạnh dưới đây, tổng 481. Giữ rank, ID, AC và phân loại các liên kết gốc. Cạnh chỉ yêu cầu phần hành vi được nêu. Các tính năng trong cùng slice vẫn có thể dùng owner tối thiểu và proof chung.

| Consumer | Prerequisite | Căn cứ và giới hạn |
|---|---|---|
| F02-03 | F01-04 | Cập nhật preference và điều hướng bảo mật cần self session còn sống. Không tự cài session store. |
| F05-05 | F03-04 | Chia sẻ nội bộ cần grant/revoke theo resource. Private ACL khi upload chỉ giải quyết owner ban đầu. |
| F08-03 | F08-02 | F08-01 tạo bản nháp. Instantiate cần TemplateVersion đã publish theo BR08-01, còn ACL và chưa archive. |
| F16-02 | F10-02 | Q&A của recipient cần preview thực được phép, binding assignment, field version và head. F15-01/F16-01 không cấp quyền portal. Không bắt ký xong trước khi đọc. |
| F17-09 | F17-03 | AC về notice và expiry cần mốc renewal đã xác nhận. Không bắt AI quyết định ngày. |
| F19-02 | F01-04 | Admin xem backlog và reconcile phải qua session còn sống. Health probe kỹ thuật không cấp quyền operator. |
| F20-03 | F20-05 | Designer sử dụng trigger, mapping và action allowlist đã kiểm. Không tạo executor chạy lệnh tùy ý. |
| F20-06 | F16-06 | Mô phỏng handoff dùng lại proposal có provenance và cổng người duyệt, không cấp quyền hành động cho model. |

F06-08 dùng CAS và kiểm conflict tối thiểu. F06-10 mở rộng lease sau đó, không thêm cạnh ngược. Cổng P05 cần quyết định operator tách biệt, chưa cần toàn UI F11-05. Ghi nhận từng support ở `support_capabilities` kèm phạm vi và tham chiếu journal. Không suy ra PASS toàn feature từ sự tồn tại của file hoặc một test dùng chung.
