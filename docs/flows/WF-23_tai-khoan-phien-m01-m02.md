# WF-23 — Tài khoản/phiên / M01,M02

> D05: business workflow retained. Future physical API/table names, if shown, are historical examples; freeze contracts only at slice activation.

**Feature links:** [F01-03](../features/F01-03_khoi-phuc-mat-khau-quan-ly-credential/technical-spec.md), [F01-04](../features/F01-04_quan-ly-phien-dang-nhap-va-dang-xuat/technical-spec.md), [F02-01](../features/F02-01_ho-so-ca-nhan-va-anh-dai-dien/technical-spec.md), [F02-02](../features/F02-02_thiet-lap-chu-ky-hien-thi/technical-spec.md), [F02-03](../features/F02-03_tuy-chon-ca-nhan-va-truy-cap-bao-mat/technical-spec.md), [F02-04](../features/F02-04_so-dia-chi-va-nhom-lien-he/technical-spec.md), [F18-03](../features/F18-03_hop-thong-bao-va-thiet-lap-ca-nhan/technical-spec.md)

**Business workflow:**

| WF-23 | Tài khoản/phiên / M01,M02 | Người dùng hợp lệ | Sửa hồ sơ/chữ ký hiển thị/preferences; quản mật khẩu, MFA và phiên | Step-up thao tác nhạy cảm, lỗi không ghi dữ liệu một phần; revoke phiên server-side (BR-02,BR-12) |

For transition/state guard, trust boundary and durable consistency see [state design](../system/states.md), [architecture](../system/architecture-detail.md), [canonical business rules](../system/business-rules.md). Only the [S01 session region](../system/api-contract.md#s01-operation-behavior) is active here. A live caller can revoke another owned session without losing its own access. Revoke of self or logout clears browser state on committed success. Profile changes, credential recovery and broad preferences are future scope.

## D04 related UI (proposed)
- [S05 Khôi phục mật khẩu](../screens/S05_khoi-phuc-mat-khau/spec.md) — /recover
- [S08 Hồ sơ & preferences](../screens/S08_ho-so-preferences/spec.md) — /settings/profile
- [S09 Tài khoản & bảo mật](../screens/S09_tai-khoan-bao-mat/spec.md) — /settings/security
- [S16 Draft step recipients](../screens/S16_draft-step-recipients/spec.md) — /w/:workspaceId/envelopes/:envelopeId/edit/recipients
- [S23 Signing/approval portal](../screens/S23_signing-approval-portal/spec.md) — /sign/:assignmentId/review
- [S32 Notifications](../screens/S32_notifications/spec.md) — /w/:workspaceId/notifications
- [S36 Contacts](../screens/S36_contacts/spec.md) — /w/:workspaceId/contacts
Backend is authoritative; UI labels follow state guard; no direct key action or AI sensitive action.
