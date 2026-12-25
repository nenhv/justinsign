# F18-04 — Theo dõi delivery, bounce và xử lý gửi lại an toàn

<!-- BEGIN FEATURE CONTEXT -->
Rank 82 · M18 Notification · P1 · Slice S09 · [LOGICAL](../../system/implementation-status.md#design-readiness)

- Phụ thuộc F09-01, F14-01, F18-01, F18-02 · [gate](../../system/vertical-slices.md) P09 · [support](../../system/dependency-graph.md) —
- [BR](../../system/business-rules.md) BR-18, BR-37, BR-NOT-01, BR-NOT-02, BR-NOT-03 · [Security](../../system/security-invariants.md) SEC-02, SEC-10, SEC-11, SEC-13 · [quyền](../../system/permissions.md) · [WF-26](../../flows/WF-26_notification-nhac-m18.md), [WF-32](../../flows/WF-32_correct-reissue-reassign.md)
- [Mô hình logic](../../system/domain-model.md#logical-erd) · BE dự kiến apps/api/src/modules/notifications/. Chưa mở DDL, HTTP mới hoặc code cho toàn feature.
<!-- END FEATURE CONTEXT -->

## Quyết định nghiệp vụ

- Chủ thể và quyền: Sender có quyền hoặc operator giới hạn theo hồ sơ được xem trạng thái đã che thông tin.
- Lệnh và dữ liệu: M18 · resendDelivery(intent, requestRef) → yêu cầu gửi lại đúng recipient hiện tại.
- Chuyển trạng thái: Kiểm throttle và dedup. Phân biệt SMTP accepted với receipt xác thực, không đổi quyết định recipient.
- Từ chối: Kết quả cũ UNKNOWN cần đối soát. Không gửi địa chỉ trước correction hoặc tin callback giả.
- Cần chốt: Quy tắc xử lý receipt đến muộn sau correction.

## Kịch bản nghiệp vụ

- Phase: P1 manual visibility and resend; P2 delivery webhook/email provider adapter. Actor: SENDER, authorized notification operator. Main: show queued/accepted/delivered-if-provider-confirmed/bounced/failed/unknown separately from envelope business status, resend to current authorized recipient with rate limit, correction path if address wrong; alt verify sender masked details; exc duplicate event/stale assignment/undeliverable/no provider callback.
- Perm/security: validate callback authenticity/replay, no exposed invite URL/OTP/raw provider secret; accepted SMTP not proof read/identity; resend only current scope, issue correct/revoke links according to invitation policy; no spam attempts.
- Dependencies: F18-01, F18-02, F06-08, F09-01, F14-01. Screen: S19, S32, S34. Workflow: WF-26, WF-32.


- Source: DS-E (real-time status, reminders, pre-send verification).

## Stable acceptance criteria
| AC ID | Kết quả cần quan sát | Phạm vi |
|---|---|---|
| AC-F18-04-01 | bounce shown without marking recipient declined/signed; resends dedup per logical request/cooldown; old recipients after correction not notified; forged callback rejected. | P1 proposed |

## Backend logical implementation (activation-gated)

**Logical owner/design candidate only.** Names below describe use cases, not frozen API paths, DB tables or verified source. Actual physical contract and scoped BE test plan frozen only at activation; current trust rules and existing AC IDs remain authoritative.

- `listDeliveryAttempts` guard theo current envelope access hoặc narrow authorized ops view, timeline redacted status/reason/timestamp, không raw provider body/link. Phân biệt intent/attempt/subscriber state: ACCEPTED nghĩa provider nhận, DELIVERED/Bounced nếu receipt đã xác thực; UNKNOWN khi timeout sau dispatch. Recipient business state độc lập.
- `resendDelivery`: sender/operator scope đúng recipient current generation và envelope eligibility, verify route/revision, cooldown và attempt budget, explicit request dedupe + lock intent; issue generation mới nếu link revoked/expired theo F10 invite owner, không retry mù UNKNOWN. Bounced address không sửa trực tiếp bằng send override: correction F06-08. P1 manual/known-not-sent retry; P2 callback adapter sau activation proof, signed timestamp/nonce/provider event ID allowlist, idempotent ledger, verify target before state transition; late old response only history exact fence, không overwrite gen mới.
- Tối thiểu reuse typed delivery intent/attempt/outbox và safe receipt projection; chỉ thêm durable event dedupe hoặc metadata nếu PoC chứng minh chưa đủ. Provider call outside tx, settle once under fence; retry bounded.
- Tests AC-F18-04-01: synthetic bounce keeps envelope unchanged; 2 resend same request; correction concurrent with queued claim; forged/replayed callback no mutation; ambiguous timeout blocks blind retry; verify old address receives no new authorized invite. NOT_RUN.

## Giao diện

<!-- BEGIN SCREEN CONTEXT -->
| Màn hình | Route | Operation thuộc vùng | Thiết kế |
| --- | --- | --- | --- |
| [Screen S19 · Envelope detail](../../screens/S19_envelope-detail/spec.md) | /w/:workspaceId/envelopes/:envelopeId | Chưa mở | NOT_DESIGNED |
| [Screen S32 · Notifications](../../screens/S32_notifications/spec.md) | /w/:workspaceId/notifications | Chưa mở | NOT_DESIGNED |
| [Screen S34 · System health & policy](../../screens/S34_system-health-policy/spec.md) | /admin/ops | Chưa mở | NOT_DESIGNED |
<!-- END SCREEN CONTEXT -->

## Ca kiểm thử

### Kiểm thử theo quyết định · NOT_RUN

TC-F18-04-01 → AC-F18-04-01 · fixture tổng hợp. Ghi bounce cho A, chuyển hợp lệ sang B và thử resend cũ. Kiểm không gửi cho A, UI hiển thị bounce riêng, hồ sơ chưa DECLINED.
