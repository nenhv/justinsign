# F10-10 — Điều khoản sử dụng hồ sơ ký và tái chấp thuận

<!-- BEGIN FEATURE CONTEXT -->
Rank 67 · M10 Signing Portal · P1 · Slice S09 · [LOGICAL](../../system/implementation-status.md#design-readiness)

- Phụ thuộc F09-02, F10-03, F14-01 · [gate](../../system/vertical-slices.md) P09 · [support](../../system/dependency-graph.md) —
- [BR](../../system/business-rules.md) BR-09, BR-10, BR-41 · [Security](../../system/security-invariants.md) SEC-01, SEC-02, SEC-04, SEC-05, SEC-10, SEC-11 · [quyền](../../system/permissions.md) · [WF-12](../../flows/WF-12_nguoi-nhan-ben-ngoai-m10-m11.md), [WF-09](../../flows/WF-09_ky-mot-nguoi-m09m12.md)
- [Mô hình logic](../../system/domain-model.md#logical-erd) · BE dự kiến apps/api/src/modules/signing/portal/. Chưa mở DDL, HTTP mới hoặc code cho toàn feature.
<!-- END FEATURE CONTEXT -->

## Quyết định nghiệp vụ

- Chủ thể và quyền: Recipient quyết định trên phiên bản điều khoản do người có policy.manage công bố.
- Lệnh và dữ liệu: M10 · recordDisclosure(assignment, version, choice) → biên nhận theo phiên bản.
- Chuyển trạng thái: Lưu lựa chọn và thời điểm, yêu cầu lại nếu phiên bản bắt buộc thay đổi.
- Từ chối: Không dùng tích sẵn, phiên bản cũ hoặc locale chưa duyệt để vượt gate.
- Cần chốt: Khi nào phiên bản mới yêu cầu chấp thuận lại với hồ sơ dở dang.

## Kịch bản nghiệp vụ

- Phase: P1. Actor: ORG_ADMIN policy publisher, RECIPIENT signer. Main: versioned disclosure text/purpose and scope before consent; UI presents exact version and explicit accept; retain event/time/policy reference; re-consent when required version changes; alt decline exits workflow; exc stale version/required notice absent, locale mismatch source.
- Perm/security: policy.manage + approval, no prechecked boxes, not replace document consent/identity/MFA; signed file unaffected by disclosure policy updates.
- Dependencies: F10-03, F09-02, F14-01, F19-03. Screen: S22, S24, S44. Workflow: WF-12, WF-09.


- Source: DS-E (electronic disclosure), DS-CORRECT.

## Stable acceptance criteria
| AC ID | Kết quả cần quan sát | Phạm vi |
|---|---|---|
| AC-F10-10-01 | disclosure missing/declined fails applicable policy gate; policy v2 requires new acceptance but keeps v1 history; consent tied separately to document digest; no assertion of legal compliance based on checkbox. | P1 proposed |

## Backend logical implementation (activation-gated)

- **Lệnh:** authorized policy manager publishes versioned disclosure with scope/locale/purpose and required status; guard policy approval as configured, no retroactive alteration. Recipient exact assignment obtains applicable authoritative disclosure version/digest, displays text, explicitly accepts or declines (no preset checkbox); unknown locale fallback only explicit approved version, else block.
- **Durable/transaction:** minimal disclosure version and acceptance evidence with account/assignment/policy version/time; owner CAS and current policy check; acceptance idempotent for exact version, reconsent if required version changed under policy before signing; decline no authorization and appropriate exit workflow. Keep previous event/history, no edits to signed bytes. Separate from document digest-bound consent and fresh MFA/cert checks.
- **Test / AC-F10-10-01:** missing/declined disclosure blocks applicable gate; v2 needs fresh acceptance, v1 history intact; stale ack no consent; acceptance doesn't permit key operation independently and doesn't assert legal compliance.

## Giao diện

<!-- BEGIN SCREEN CONTEXT -->
| Màn hình | Route | Operation thuộc vùng | Thiết kế |
| --- | --- | --- | --- |
| [Screen S22 · Invitation/access gate](../../screens/S22_invitation-access-gate/spec.md) | /sign/invite | Chưa mở | NOT_DESIGNED |
| [Screen S24 · Confirm intent & authorization](../../screens/S24_confirm-intent-authorization/spec.md) | /sign/:assignmentId/confirm | Chưa mở | NOT_DESIGNED |
| [Screen S44 · Retention, trust & workspace policy](../../screens/S44_retention-trust-workspace-policy/spec.md) | /w/:workspaceId/settings/policies | Chưa mở | NOT_DESIGNED |
<!-- END SCREEN CONTEXT -->

## Ca kiểm thử

### Kiểm thử theo quyết định · NOT_RUN

TC-F10-10-01 → AC-F10-10-01 · fixture tổng hợp. Đã nhận v1, policy bắt buộc v2. Gửi xác nhận v1. Kiểm không mở bước ký, lịch sử v1 vẫn còn.
