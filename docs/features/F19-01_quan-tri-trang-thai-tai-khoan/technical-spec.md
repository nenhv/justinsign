# F19-01 — Quản trị trạng thái tài khoản

<!-- BEGIN FEATURE CONTEXT -->
Rank 83 · M19 System Administration · P1 · Slice S09 · [LOGICAL](../../system/implementation-status.md#design-readiness)

- Phụ thuộc F01-04, F03-03 · [gate](../../system/vertical-slices.md) P09 · [support](../../system/dependency-graph.md) —
- [BR](../../system/business-rules.md) BR-02, BR-26, BR19-01, BR19-02 · [Security](../../system/security-invariants.md) SEC-01, SEC-02, SEC-10, SEC-13, SEC-15 · [quyền](../../system/permissions.md) · [WF-25](../../flows/WF-25_quan-tri-toi-thieu-m19.md)
- [Mô hình logic](../../system/domain-model.md#logical-erd) · BE dự kiến apps/api/src/modules/administration/. Chưa mở DDL, HTTP mới hoặc code cho toàn feature.
<!-- END FEATURE CONTEXT -->

## Quyết định nghiệp vụ

- Chủ thể và quyền: SYSTEM_ADMIN có admin.account.status, MFA và step-up đúng mục tiêu.
- Lệnh và dữ liệu: M19 · disableAccount/restoreAccount gọi M01 với revision của User và lý do.
- Chuyển trạng thái: Khóa theo owner, kiểm OWNER còn hiệu lực qua M03, cập nhật trạng thái và vô hiệu phiên cũ cùng audit.
- Từ chối: Chặn sửa trái quyền và vô hiệu OWNER cuối, không phục hồi phiên cũ qua restore.
- Cần chốt: Phương án phục hồi khẩn cấp nếu mục tiêu là OWNER duy nhất.

## Canonical scope amendment
P0/S01 requires all authentication/session operations reject DISABLED or stale auth_version, with synthetic state-change tests; no live disable/unlock admin HTTP or role-management UI in S01. Full F19-01 authorized admin command + UI P1/S09, after policy and recovery gate.

## Kịch bản nghiệp vụ

**Phạm vi** · Backend disable/revoke must P0; full admin UI P1.

- Giá trị: xử lý tài khoản bị xâm nhập/abuse có kiểm soát, không đánh đồng với membership. Actor SYSTEM_ADMIN đã MFA/fresh auth. Pre: admin role xác lập ngoài signup công khai.
- Main: tìm account theo ID/email, xem trạng thái/email verification/membership metadata cần thiết; chọn khóa hoặc mở khóa với lý do/confirm; server thay trạng thái, revoke session và pending auth grants phù hợp; ghi audit, gửi security notification; khôi phục account chỉ qua quy trình xác nhận.
- Alternative: tài khoản nghi mất quyền khóa -> điều phối M11 quy trình revoke certificate riêng. Không thực hiện ký thay, không dùng password reset để bypass MFA. ORG_ADMIN chỉ thu hồi membership qua F03-03.
- Exception: targeting system admin cuối, permission fail, write race, audit lỗi: fail closed đối với action nhạy cảm hoặc outbox audit theo D02; không báo thành công sớm.
- Post: ACTIVE/DISABLED và session revoked; bằng chứng ký không đổi; certificate status độc lập.
- Rules BR19-01 không impersonate/ký thay; tự role escalation bị cấm; BR19-02 disable account không hồi tố signature/certificate validity, yêu cầu xem xét revocation riêng. Permission admin.account.status; security MFA, reason, audit, least privilege. Dependencies F01-04, F03-03, M11/M14/M18. Screen Admin users/detail.

## Stable acceptance criteria
| AC ID | Kết quả cần quan sát | Phạm vi |
|---|---|---|
| AC-F19-01-01 | disabled account không login, session cũ bị chặn, không sign; member thường/ORG_ADMIN không gọi endpoint global; mọi action có actor/target/reason/time/result; khóa account không sửa PDF đã ký. | P1 proposed |

## Backend logical implementation (activation-gated)

**Logical owner/design candidate only.** Names below describe use cases, not frozen API paths, DB tables or verified source. Actual physical contract and scoped BE test plan frozen only at activation; current trust rules and existing AC IDs remain authoritative.

- `searchAccounts` SYSTEM_ADMIN admin.account.status + live MFA, minimal paginated status/profile/membership metadata; no credential/private doc. `disableAccount` / `restoreAccount` require exact subject/action fresh step-up, expected account revision and bounded reason; prohibit self escalation/last operational admin and preserve workspace effective OWNER rule (S02b no global disable of last owner unless separate approved recovery). No implicit restore membership or signing assignment.
- Acquire affected user/ownership workspaces using compatible deterministic user-first lock order (re-discover owners under lock/retry if changed). Atomic status + auth_version++ on actual transition, revoke sessions and eligible pending auth/step-up grants, invalidates account access on next authoritative read, audit actor/reason/result + security delivery intent; repeated stale/replayed action conflict or already-committed lookup. Active signature job must use existing live recheck/commit protocol; independent cert revocation M11, never edit signed bytes. Restore requires documented account recovery, old sessions/grants remain revoked.
- Data reuse users, sessions, proofs, existing audit/delivery; do not add duplicate admin account table. System admin separate provisioning/policy, no public signup role.
- Tests AC-F19-01-01: role denied/last owner guard, disabled login and stale cookies blocked, race token revoke, audit rollback, no implicit reactivation or signature hash change, last-admin fail closed. NOT_RUN.

## Giao diện

<!-- BEGIN SCREEN CONTEXT -->
| Màn hình | Route | Operation thuộc vùng | Thiết kế |
| --- | --- | --- | --- |
| [Screen S33 · System administration](../../screens/S33_system-administration/spec.md) | /admin/accounts | Chưa mở | NOT_DESIGNED |
<!-- END SCREEN CONTEXT -->

## Ca kiểm thử

### Kiểm chứng với dữ liệu giả lập · NOT_RUN

- TC-F19-01-01 → AC-F19-01-01. Dùng ORG_ADMIN gọi disable global rồi SYSTEM_ADMIN khóa user không phải OWNER cuối. Đối chiếu ủy quyền, audit, phiên cũ không ký được và PDF cũ không đổi.
