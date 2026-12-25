# F18-05 — Delivery nhiều kênh SMS/WhatsApp và fallback email

<!-- BEGIN FEATURE CONTEXT -->
Rank 142 · M18 Notification · P3 · Slice S09 · [LOGICAL](../../system/implementation-status.md#design-readiness)

- Phụ thuộc F10-01, F18-01, F18-02, F18-04 · [gate](../../system/vertical-slices.md) P09 · [support](../../system/dependency-graph.md) —
- [BR](../../system/business-rules.md) BR-18, BR-37, BR-NOT-01, BR-NOT-02, BR-NOT-03 · [Security](../../system/security-invariants.md) SEC-02, SEC-10, SEC-11, SEC-13 · [quyền](../../system/permissions.md) · [WF-36](../../flows/WF-36_external-adapter.md), [WF-26](../../flows/WF-26_notification-nhac-m18.md)
- [Mô hình logic](../../system/domain-model.md#logical-erd) · BE dự kiến apps/api/src/modules/notifications/. Chưa mở DDL, HTTP mới hoặc code cho toàn feature.
<!-- END FEATURE CONTEXT -->

## Quyết định nghiệp vụ

- Chủ thể và quyền: Chỉ dùng adapter synthetic cho kênh được người nhận đồng ý và đã xác minh đích.
- Lệnh và dữ liệu: M18 · selectDeliveryChannel(event, recipient, consentVersion) → kênh hợp lệ và đích đã che.
- Chuyển trạng thái: Rà opt-in trước dispatch, lưu receipt một lần. Fallback email phải có policy cho phép và kết quả trước đó đã rõ.
- Từ chối: Opt-out chặn SMS đang chờ, không gửi tài liệu hay gộp proof với invite.
- Cần chốt: Chính sách fallback theo loại sự kiện và phạm vi đồng ý.

## Kịch bản nghiệp vụ

- Phase: P3 adapter mock; thật phải opt-in phone setup, provider auth/legal cost/consent. Actor: SENDER configure, recipient preference, ops.
- Main: allow channel only where verified destination and consent, preview masks, send minimal invitation/status through provider, record delivery receipts, fallback email only policy authorized; alt default email; exc no permission/opt-out/invalid number/provider timeout.
- Perm/security: verified recipient account still required; extra challenge not a signing intent; never send document content or keys, no untrusted links, short-lived scope; no third-party contact without explicit permission.
- Dependencies: F18-01, F18-02, F18-04, F10-01. Screen: S18, S19, S32, S44. Workflow: WF-36, WF-26.


- Source: DS-E (SMS and WhatsApp).

## Stable acceptance criteria
| AC ID | Kết quả cần quan sát | Phạm vi |
|---|---|---|
| AC-F18-05-01 | synthetic adapter tests sends minimal data, opted-out user never SMS; replay receipt idempotent; delivery success not signing; provider unavailable falls back only if policy. | P3 proposed |

## Backend logical implementation (activation-gated)

**Logical owner/design candidate only.** Names below describe use cases, not frozen API paths, DB tables or verified source. Actual physical contract and scoped BE test plan frozen only at activation; current trust rules and existing AC IDs remain authoritative.

- P3 mock-only trước opt-in provider riêng. `selectDeliveryChannel` actor sender eligible or recipient self verifies destination binding, explicit consent/version, permitted event/channel and tenant policy. Mask number, no document attachment or credential; SMS link references scoped invite proof not signing authorization. `revokeChannelConsent` stops future pending send generation.
- Dispatch uses F18-01 typed intent exact target/channel/generation; recheck current consent, account, scope, event eligibility before call. Receipt verified provider/audience/idempotency per F18-04. On known failed/not-sent provider outcome, create at most one fallback email intent only approved policy + current authorized address; unknown send result goes reconcile, no fallback duplicate. No network transaction, no direct outbound until approval.
- Data: consent/ref verified channel + policy revision, existing intent/attempt expanded typed branch only when activated, no new queue or external contacts. Reject unverified number/opt-out/unknown provider, quota and secret rotation fail closed.
- Tests AC-F18-05-01: mock destination verified/opt-out race before dispatch, minimal payload inspection, duplicate receipts, timeout UNKNOWN no fallback, explicit policy known failure fallback once and unchanged signing. NOT_RUN.

## Giao diện

<!-- BEGIN SCREEN CONTEXT -->
| Màn hình | Route | Operation thuộc vùng | Thiết kế |
| --- | --- | --- | --- |
| [Screen S18 · Review & send](../../screens/S18_review-send/spec.md) | /w/:workspaceId/envelopes/:envelopeId/review | Chưa mở | NOT_DESIGNED |
| [Screen S19 · Envelope detail](../../screens/S19_envelope-detail/spec.md) | /w/:workspaceId/envelopes/:envelopeId | Chưa mở | NOT_DESIGNED |
| [Screen S32 · Notifications](../../screens/S32_notifications/spec.md) | /w/:workspaceId/notifications | Chưa mở | NOT_DESIGNED |
| [Screen S44 · Retention, trust & workspace policy](../../screens/S44_retention-trust-workspace-policy/spec.md) | /w/:workspaceId/settings/policies | Chưa mở | NOT_DESIGNED |
<!-- END SCREEN CONTEXT -->

## Ca kiểm thử

### Kiểm thử theo quyết định · NOT_RUN

TC-F18-05-01 → AC-F18-05-01 · fixture tổng hợp. Recipient rút opt-in sau enqueue. Đếm invocation adapter giả lập bằng 0, kiểm không tự tạo email fallback hoặc cập nhật SIGNED.
