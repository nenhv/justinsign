# F11-06 — Adapter nhà cung cấp định danh/chứng thư ngoài

<!-- BEGIN FEATURE CONTEXT -->
Rank 141 · M11 PKI & Key Management · P3 · Slice S09 · [LOGICAL](../../system/implementation-status.md#design-readiness)

- Phụ thuộc F10-01, F11-01, F11-02, F11-04, F12-01, F13-02 · [gate](../../system/vertical-slices.md) P09 · [support](../../system/dependency-graph.md) —
- [BR](../../system/business-rules.md) BR-11, BR-22, BR-27, BR-40, BR-41 · [Security](../../system/security-invariants.md) SEC-01, SEC-02, SEC-05, SEC-06, SEC-10, SEC-14, SEC-15 · [quyền](../../system/permissions.md) · [WF-04](../../flows/WF-04_sinh-khoa-cap-cert-m11.md), [WF-36](../../flows/WF-36_external-adapter.md)
- [Mô hình logic](../../system/domain-model.md#logical-erd) · BE dự kiến apps/api/src/modules/certificate/, Specialized trust/local-analysis boundary: exact existing or proposed path resolved at activation. Chưa mở DDL, HTTP mới hoặc code cho toàn feature.
<!-- END FEATURE CONTEXT -->

## Quyết định nghiệp vụ

- Chủ thể và quyền: Operator được cấp quyền chỉ đối chiếu claim giả lập của provider đã cho phép với đúng account.
- Lệnh và dữ liệu: M11 · verifyProviderClaim(request, issuer, state, evidence) → kết quả cho người duyệt.
- Chuyển trạng thái: Đối chiếu chữ ký, subject và nonce, ghi nhận phản hồi một lần. Duyệt nội bộ vẫn độc lập.
- Từ chối: Hết hạn, timeout, sai audience hay replay không nâng assurance hoặc cấp cert.
- Cần chốt: Định dạng bằng chứng và vòng đời trust của từng adapter P3.

## Kịch bản nghiệp vụ

- Phase: P3 interface/fixture only; real eID/KYC/public CA/remote signing only after independent proof/service authorization/legal assessment. Actor: authorized PKI_OPERATOR + recipient account.
- Main: configurable provider returns minimal validated claim/reference and proof result, explicit operator review/verify signature issuer-policy; internal certificate route remains default; alt manual enrollment; exc timeout/forged callback/replay/mismatch/untrusted provider → fail closed.
- Perm/security: no upload real IDs or payment to external provider without verified user authorization; no "KYC passed" legal claim; separate identity assurance vs certificate trust vs signing intent. External cert/key requires D02 compatible controlled signer adapter and review, no exporting imported key or bypassing internal cert path.
- Dependencies: F10-01, F11-01, F11-02, F11-04, F12-01, F13-02. Screen: S22, S26, S44. Workflow: WF-04, WF-36.


- Source: DS-AUTH, DS-E (ID verification, digital signatures).

## Stable acceptance criteria
| AC ID | Kết quả cần quan sát | Phạm vi |
|---|---|---|
| AC-F11-06-01 | synthetic callback valid only if signature+subject+state match; malicious/untrusted claim rejected; timeout never auto-approve enrollment; internal verified flow unaffected. | P3 proposed |

## Backend logical implementation (activation-gated)

**P3, activation-gated; NOT_RUN.** Only a synthetic adapter/fixture by default. Provider-specific remote identity and cert/signing require separate legal/trust/data authorization and actual P05/P06 compatibility proofs; internal flow remains fully operational without adapter.

- **Commands:** authorized PKI_OPERATOR selects allowlisted provider/config revision for exact applicant enrollment revision and consented minimal synthetic attributes; create bounded request with opaque correlation, expected purpose, subject and expiry; no arbitrary endpoint, webhook URL or user-controlled provider. Stage request before external I/O. Provider returns minimal claim/reference, assurance label and outcome. Verify provider trust/pinned signing policy, callback signature over canonical body, audience/purpose, freshness, nonce or provider message identity, and exact enrollment request/subject/revision. Reject replay or mismatched claim with no state leak. Never trust claimed applicant or URL alone. Do not persist raw ID images or unrestricted payloads.
- **Decision/state:** pending → claim received/invalid/unknown; validated claim is review input, not approval. Under owner transaction, lock matching request/fence; if still current and eligible, bind immutable redacted result digest and audit. Only separate assigned officer reviews per F11-01/05. Late response after expiry, cancel, revision/subject change cannot publish. Ambiguous timeout marks UNKNOWN; reconcile trusted response if durable, no blind reissue/replay. Retry only safe pre-dispatch failure; explicit restart with new correlation after old fence retired. Signed callback receipt alone neither proves legal identity nor confers certificate trust.
- **Certificate/key branch:** keep identity assurance, issuer/path trust, signing authority separate. Remote cert/sign adapter not activated until current exact SPKI/key-possession, issuer/chain/status, purpose-bound signature authorization, provider fencing/unknown and independent verification proven under F11-02/F12-01..03. No private-key import/export, no fallback to other key, no default legal/eID claim or real external PII transfer.
- **Minimum data:** reuse enrollment, approved provider policy revision and minimal bounded request correlation/fence/digest only if required by actual provider; no speculative provider/user registry or parallel identity workflow. No new credentials by callback.
- **AC-F11-06-01 proof:** synthetic signed matching callback reaches review, not approval; wrong provider signature/audience/subject/replay/stale revision/timeout leaves no approved cert; late/duplicate response cannot apply twice. Probe egress allowlist and no raw data logs; verify adapter disabled and provider failed both leave internal enrollment unaffected. Test with synthetic stub then actual approved compatibility proof only for activated provider.

## Giao diện

<!-- BEGIN SCREEN CONTEXT -->
| Màn hình | Route | Operation thuộc vùng | Thiết kế |
| --- | --- | --- | --- |
| [Screen S22 · Invitation/access gate](../../screens/S22_invitation-access-gate/spec.md) | /sign/invite | Chưa mở | NOT_DESIGNED |
| [Screen S26 · Chứng thư/khóa cá nhân](../../screens/S26_chung-thu-khoa-ca-nhan/spec.md) | /account/certificates | Chưa mở | NOT_DESIGNED |
| [Screen S44 · Retention, trust & workspace policy](../../screens/S44_retention-trust-workspace-policy/spec.md) | /w/:workspaceId/settings/policies | Chưa mở | NOT_DESIGNED |
<!-- END SCREEN CONTEXT -->

## Ca kiểm thử

### Kiểm thử theo quyết định · NOT_RUN

TC-F11-06-01 → AC-F11-06-01 · fixture tổng hợp. Phát lại callback hợp lệ cho request thứ hai. Đọc audit và trạng thái, không thêm kết quả chấp nhận, không tự duyệt identity.
