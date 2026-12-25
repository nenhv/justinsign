# F10-11 — Embedded portal trong ứng dụng ngoài

<!-- BEGIN FEATURE CONTEXT -->
Rank 140 · M10 Signing Portal · P3 · Slice S09 · [LOGICAL](../../system/implementation-status.md#design-readiness)

- Phụ thuộc F10-01, F10-03, F12-01, F14-01 · [gate](../../system/vertical-slices.md) P09 · [support](../../system/dependency-graph.md) —
- [BR](../../system/business-rules.md) BR-09, BR-10, BR-41 · [Security](../../system/security-invariants.md) SEC-01, SEC-02, SEC-04, SEC-05, SEC-10, SEC-11 · [quyền](../../system/permissions.md) · [WF-36](../../flows/WF-36_external-adapter.md)
- [Mô hình logic](../../system/domain-model.md#logical-erd) · BE dự kiến apps/api/src/modules/signing/portal/. Chưa mở DDL, HTTP mới hoặc code cho toàn feature.
<!-- END FEATURE CONTEXT -->

## Quyết định nghiệp vụ

- Chủ thể và quyền: Integration đã duyệt xin handoff, chính recipient đăng nhập tại portal.
- Lệnh và dữ liệu: M10 · redeemHandoff(audience, origin, recipient, nonce) → phiên vào giới hạn một lần.
- Chuyển trạng thái: Consume tại origin hợp lệ, redirect chỉ báo điều hướng. Trạng thái lấy từ server.
- Từ chối: Sai origin, nonce dùng lại hoặc callback giả không cấp quyền, không gửi credential cho host.
- Cần chốt: Danh sách origin cho sandbox và điều kiện fallback sang portal trực tiếp.

## Kịch bản nghiệp vụ

- Phase: P3 integration adapter + synthetic sandbox; no external code/paid promise.
- Actor: approved integration owner, RECIPIENT actual account owner.
- Main: integration requests scoped one-time access to intended envelope/recipient, trusted origin allowlist; recipient completes own account/identity/step-up/consent within portal safe context, then status redirect; alt normal remote portal F10-01. Exc expired token, origin mismatch, third-party iframe browser restrictions, no identity/link mapping.
- Perm/security: integration scope limited to recipient session/bootstrap; no generic bypass login cert or private key; short expiry, CSRF/frame controls, postMessage exact origin, no credentials through parent page, callback not authoritative status.
- Dependencies: F10-01, F10-03, F12-01, F14-01. Screen: S22–S25; WF-36.


- Source: DS-EMBED.

## Stable acceptance criteria
| AC ID | Kết quả cần quan sát | Phạm vi |
|---|---|---|
| AC-F10-11-01 | malicious origin rejected; repeated URL invalid; host cannot call signer gateway; status via server state not untrusted redirect. | P3 proposed |

## Backend logical implementation (activation-gated)

- **Lệnh:** approved integration owner asks bootstrap scoped to exact envelope+recipient mapping, use allowed origin/scope, version/current status, nonce/short expiry; no client-provided identity authority. One-use handoff consumed by intended recipient through proper account auth, proof purpose, live assignment and normal F10-03/M11/M12 flow; if embedded/app browser unsuitable fallback normal F10-01 portal.
- **Durable/guard:** only bounded bootstrap grant/fence when P3 approved integration requires, no new signer or trust subsystem. Store protected proof/digest, atomic consume under lock; stale/replay/foreign origin reject. Redirect/callback/postMessage exact allowed origin and correlation, payload minimal state/hint only, server reads actual completion state; no credentials/OTP/key/consent exposed to parent or direct signing endpoints. Browser-specific CSP/frame/CSRF/cookie evidence must pass before enabling; keep integration off otherwise.
- **Test / AC-F10-11-01:** malicious origin/replay/expired URL denied, untrusted callback no state change, host cannot use signer gateway, recipient still account/identity/cert/MFA/consent, fallback path works. [Vendor embedded signing](https://developers.docusign.com/docs/esign-rest-api/esign101/concepts/embedding/embedded-signing/).

## Giao diện

<!-- BEGIN SCREEN CONTEXT -->
| Màn hình | Route | Operation thuộc vùng | Thiết kế |
| --- | --- | --- | --- |
| [Screen S22 · Invitation/access gate](../../screens/S22_invitation-access-gate/spec.md) | /sign/invite | Chưa mở | NOT_DESIGNED |
| [Screen S25 · Recipient result](../../screens/S25_recipient-result/spec.md) | /sign/:assignmentId/result | Chưa mở | NOT_DESIGNED |
<!-- END SCREEN CONTEXT -->

## Ca kiểm thử

### Kiểm thử theo quyết định · NOT_RUN

TC-F10-11-01 → AC-F10-11-01 · fixture tổng hợp. Thử URL cùng nonce từ hai origin. Kiểm origin lạ bị chặn, chỉ một lượt hợp lệ và không có secret trong postMessage.
