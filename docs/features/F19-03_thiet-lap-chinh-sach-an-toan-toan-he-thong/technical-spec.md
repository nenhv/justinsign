# F19-03 — Thiết lập chính sách an toàn toàn hệ thống

<!-- BEGIN FEATURE CONTEXT -->
Rank 115 · M19 System Administration · P2 · Slice S09 · [LOGICAL](../../system/implementation-status.md#design-readiness)

- Phụ thuộc F01-01 · [gate](../../system/vertical-slices.md) P09 · [support](../../system/dependency-graph.md) —
- [BR](../../system/business-rules.md) BR-02, BR-26, BR19-05, BR19-06 · [Security](../../system/security-invariants.md) SEC-01, SEC-02, SEC-10, SEC-13, SEC-15 · [quyền](../../system/permissions.md) · [WF-25](../../flows/WF-25_quan-tri-toi-thieu-m19.md)
- [Mô hình logic](../../system/domain-model.md#logical-erd) · BE dự kiến apps/api/src/modules/administration/. Chưa mở DDL, HTTP mới hoặc code cho toàn feature.
<!-- END FEATURE CONTEXT -->

## Quyết định nghiệp vụ

- Chủ thể và quyền: Người quản policy có MFA và bằng chứng thay đổi cụ thể.
- Lệnh và dữ liệu: M19 · proposePolicy tạo revision cấu hình có miền giá trị, lý do và diff.
- Chuyển trạng thái: Publish theo expected revision cùng audit, rollback bằng revision mới, giữ trạng thái bằng chứng cũ.
- Từ chối: Không giảm invariant MFA, ACL hoặc mở egress AI qua cờ cấu hình.
- Cần chốt: Miền TTL và quota theo capability trước khi cho phép chỉnh.

## Kịch bản nghiệp vụ

**Phạm vi** · P0 safe versioned config; policy editor UI P2.

- Giá trị: minh bạch giới hạn, tránh thay đổi tùy tiện logic bảo mật. Actor SYSTEM_ADMIN. Pre: fresh MFA, policy config có phiên bản.
- Main: xem/tùy chỉnh allowlist định dạng file, dung lượng, TTL invitation/email/MFA challenge trong phạm vi an toàn, rate limit; xem cấu hình AI enabled/disabled; review thay đổi, áp dụng config có revision và audit; không cho chỉnh private key, algorithm đã phê duyệt hoặc quyền ký qua UI. Policy có thể cấu hình bằng file/env trong MVP thay UI.
- Alternative: rollback policy về revision đã xác minh với audit; freeze cấu hình signature/hash version trước D02.
- Exception: giá trị ngoài ngưỡng, thay đổi gây rủi ro, cấu hình lỗi: không apply; không ghi secret vào audit. Không thay đổi chính sách đang có hiệu lực cho giao dịch ký đã authorized nếu làm mất ràng buộc; reauthorize khi cần.
- Post: policy version active; áp dụng cho request mới theo quy tắc. Rules BR19-05 thay đổi nhạy cảm versioned, audit, có validation; BR19-06 không cấu hình để vô hiệu MFA ký, ACL hay tenant isolation; secret quản lý ngoài admin UI.
- Permission admin.policy.manage. Security: audit old/new safe fields, prevent escalation, least privilege, secret redaction; D02 xác định approval policy. Dependencies F01-01/02, M05, M11/M12, M14. Screen Security policy.

## Stable acceptance criteria
| AC ID | Kết quả cần quan sát | Phạm vi |
|---|---|---|
| AC-F19-03-01 | TTL/rate limit ngoài miền bị từ chối; không thể tắt kiểm tra ACL/MFA ký; thay đổi được audit; policy rollback không sửa artefact đã ký. | P2 proposed |

## Backend logical implementation (activation-gated)

**Logical owner/design candidate only.** Names below describe use cases, not frozen API paths, DB tables or verified source. Actual physical contract and scoped BE test plan frozen only at activation; current trust rules and existing AC IDs remain authoritative.

- `proposePolicy` or versioned config diff through owner admin.policy.manage, live MFA/exact-change proof; validate schema and safe bounds declared by active slice (size/type/TTL/rate limits, only authorized local AI profile). No secret values, no ability to weaken mandatory ACL/MFA/signature checks or select unsupported algorithms via UI. Preview version diff against current revision, clear actor reason; publish expectedRevision under transaction with audit and cache invalidation, invalid values leave old policy in force.
- Existing sign authorization pins trusted security policy/relevant version; operation must revalidate at commit, incompatible change requires new authorization, never rewrite artifact. Revocation/deny policy effective next authorized request; rollback chooses known prior valid version as a new revision under current baseline, not blind restore weakening policy. No external data egress activation through ordinary config.
- Data: current config/version/digest and audit; use reviewed file/env settings until UI needs persistence; not a generic policy programming language. Deny stale revision/invalid value/unsafe policy without mutating.
- Tests AC-F19-03-01: malformed/unsafe limits, attempt disable MFA/ACL, concurrent publish and audit fault, rollback validates current security baseline and signed digest unchanged; no secrets in view. NOT_RUN.

## Giao diện

<!-- BEGIN SCREEN CONTEXT -->
| Màn hình | Route | Operation thuộc vùng | Thiết kế |
| --- | --- | --- | --- |
| [Screen S34 · System health & policy](../../screens/S34_system-health-policy/spec.md) | /admin/ops | Chưa mở | NOT_DESIGNED |
<!-- END SCREEN CONTEXT -->

## Ca kiểm thử

### Kiểm chứng với dữ liệu giả lập · NOT_RUN

- TC-F19-03-01 → AC-F19-03-01. Đề xuất TTL ngoài miền kèm tắt MFA. So revision và policy thực thi vẫn như cũ, audit không chứa secret.
