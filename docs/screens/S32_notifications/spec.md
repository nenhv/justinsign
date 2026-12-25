# S32 — Notifications

> D05: UI pattern retained; only active S01 operation IDs in current OpenAPI are contract candidates. Future regions/endpoints are roadmap illustrations, not frozen implementation.

**Status:** D04 PROPOSED, NOT_RENDERED, not READY_FOR_IMPLEMENTATION. **Route:** /w/:workspaceId/notifications. Frontend only, not API route.

**Actor:** Authenticated workspace account; authorized sender for envelope delivery/reminder detail

**Purpose:** Thông báo cá nhân và preferences; phân biệt queued, delivery, business outcome.

**Phase:** - P0
- P1
- P2
- P3

**Related features:** [F02-03](../../features/F02-03_tuy-chon-ca-nhan-va-truy-cap-bao-mat/technical-spec.md), [F10-06](../../features/F10-06_trao-doi-comment-tren-ho-so-ky/technical-spec.md), [F17-03](../../features/F17-03_theo-doi-ngay-het-han-gia-han/technical-spec.md), [F17-09](../../features/F17-09_calendar-milestone-view-va-reminder-subscriptions/technical-spec.md), [F18-01](../../features/F18-01_email-su-kien-ky-hoan-tat/technical-spec.md), [F18-02](../../features/F18-02_nhac-ky-va-canh-bao-het-han/technical-spec.md), [F18-03](../../features/F18-03_hop-thong-bao-va-thiet-lap-ca-nhan/technical-spec.md), [F18-04](../../features/F18-04_theo-doi-delivery-bounce-va-xu-ly-gui-lai-an-toan/technical-spec.md), [F18-05](../../features/F18-05_delivery-nhieu-kenh-sms-whatsapp-va-fallback-email/technical-spec.md)

**Related workflows:** [WF-09](../../flows/WF-09_ky-mot-nguoi-m09m12.md), [WF-15](../../flows/WF-15_het-han-m09-m18.md), [WF-16](../../flows/WF-16_hoan-tat-envelope-m09-m12-m14-m18.md), [WF-22](../../flows/WF-22_nghia-vu-thoi-han-m15-m17-m18.md), [WF-23](../../flows/WF-23_tai-khoan-phien-m01-m02.md), [WF-26](../../flows/WF-26_notification-nhac-m18.md), [WF-32](../../flows/WF-32_correct-reissue-reassign.md), [WF-36](../../flows/WF-36_external-adapter.md)

## Permissions and access boundary

- {"operation": "listMyNotifications", "capability": "notification.self.read", "scope": "session principal only; current workspace membership or explicit recipient/request resource grant; recheck each resource, omit sensitive stale links."}
- {"operation": "markMyNotificationRead", "capability": "notification.self.write", "scope": "Notification owner == actor; scoped workspace and current ACL."}
- {"operation": "getMyNotificationPreferences", "capability": "notification.self.read", "scope": "Self and tenant/explicit scope."}
- {"operation": "putMyNotificationPreferences", "capability": "notification.self.write", "scope": "Self only, cannot turn off security notice; extra channel verified consent and policy P3."}
- {"operation": "getEnvelopeNotificationDelivery", "capability": "notification.read", "scope": "Server derives workspace and active membership or explicit resource grant; check current actor capability, resource ACL, expected version/state; deny otherwise. Query only matching envelope event+recipient and view permission."}
- {"operation": "requestDeliveryResend", "capability": "notification.resend", "scope": "Server derives workspace and active membership or explicit resource grant; check current actor capability, resource ACL, expected version/state; deny otherwise. Active current recipient and routing; no stale or uncertain provider effect resend."}
- {"operation": "requestRecipientReminder", "capability": "notification.remind", "scope": "Server derives workspace and active membership or explicit resource grant; check current actor capability, resource ACL, expected version/state; deny otherwise. recipient current active route and not complete; cooldown."}
- {"operation": "putEnvelopeReminderPolicy", "capability": "notification.manage", "scope": "Server derives workspace and active membership or explicit resource grant; check current actor capability, resource ACL, expected version/state; deny otherwise. active envelope only, configured timezone/expiry."}
- {"operation": "listAgreementCalendar", "capability": "agreement.read and source ACL", "scope": "Active membership and agreement capability + current doc/artifact ACL for every record touched; count/filter/export before read/render. Source immutable and result cannot imply legal effect; no hidden record identifiers.Only confirmed latest dates for current ACL; UNKNOWN is separate record view, not scheduled calendar."}
- {"operation": "cancelAgreementSubscription", "capability": "subscription.manage self", "scope": "Authenticated subscription owner, workspace/resource scope checked; even revoke should permit cancellation self via bounded id; no new document visibility."}

## Layout regions / components

- AppShell
- Notification list and unread filter
- Preferences panel
- Envelope delivery/reminder deep link
- Calendar subscription shortcuts

## ASCII wireframe

```text

[Notifications] [Unread] [Preferences]
New signing assignment [Open]
Reminder due [View]
[Email / digest preferences]
[Delivery status if authorized]

```

## Data inventory

- {"field": "items/nextCursor", "origin": "listMyNotifications"}
- {"field": "id/readAt", "origin": "markMyNotificationRead"}
- {"field": "preferences", "origin": "getMyNotificationPreferences"}
- {"field": "updated", "origin": "putMyNotificationPreferences"}
- {"field": "items/nextCursor", "origin": "getEnvelopeNotificationDelivery"}
- {"field": "intentId/state", "origin": "requestDeliveryResend"}
- {"field": "intentId/state", "origin": "requestRecipientReminder"}
- {"field": "revision/nextDueAt/state", "origin": "putEnvelopeReminderPolicy"}
- {"field": "items/nextCursor", "origin": "listAgreementCalendar"}
- {"field": "Stream/contract response (không tự suy diễn payload)", "origin": "cancelAgreementSubscription"}

## Browser API mapping — current S01 only
No mounted contract for this roadmap screen. Define minimal API at relevant slice; previous D04 candidates in historical snapshot.

## Interactions

- Fetch own scoped notifications
- open target via live permission check, mark read separately
- preferences save with actual policy
- mandatory safety/security notification cannot be disabled if contract enforces
- sender delivery status only with grant
- request resend only current intent scope and bounded policy
- P2 milestone links check record ACL

## Form validation and state guards

- Preference revision/policy as contract
-  no guessing delivery from queued
-  target record still visible

## States

- **loading:** Loading notifications
- **empty:** No new notifications
- **error:** Unavailable target / retry list
- **success:** Read badge updated and preferences saved
- **disabled:** Resend/required preference disabled by server policy
- **conditional:** P0 email outbox no notification center assumed; P1 center; P2 calendar; P3 channel adapter status

## Responsive behavior

Mobile notification cards and preferences drawer

## Accessibility

Read/unread not color alone; each action accessible label; no automatic focus on incoming updates

## Security surface

- No other account notifications
-  no sensitive doc content in message preview
-  no stale deep-link permission bypass
-  no external send automatic except product-approved policy

## Review amendments / unresolved decisions

No screen-specific review override; shared D03 review/gates apply.

## Acceptance criteria (proposed, NOT_RUN)

- UIAC-S32-01: Revoked document click denied — NOT_RUN

- UIAC-S32-02:  queued not delivered — NOT_RUN

- UIAC-S32-03:  resend bounded — NOT_RUN

- UIAC-S32-04:  read state own account only — NOT_RUN

## Source basis (static, observation, proposed)

- DOC: D01 eSign product feature inventory
- PROPOSED D03 notification DTO
- PROPOSED: screens/S32_notifications/spec.md + D03 operation registry, no live test

## OPEN / scope notes

- P0 message delivery backend only; P1 notification UI. F10-06 comments deep link S19/S23 no thread enumeration here.
- OPEN UI scope/contract: F02-03 — Tùy chọn cá nhân và truy cập bảo mật; backend-only, related screen or later-phase read-only until exact UI contract approved.
- OPEN UI scope/contract: F10-06 — Trao đổi comment trên hồ sơ ký; backend-only, related screen or later-phase read-only until exact UI contract approved.

No claim actual UI rendered or tested, no Stitch call. D04 design tokens [canonical JSON](../../system/design-tokens.json).

## Scope refinement (static review)
Workspace inbox requires live member scope; an external recipient assignment does not confer sender workspace notification membership or visibility. External notices via recipient-scoped email/portal; account-wide recipient inbox future only after separate scoped contract.

## User-provided AdminView reference (visual only, NOT_EXECUTED)
[Exact TSX source and adaptation map](../S10_to-chuc-thanh-vien/admin-reference.md). Form reminder/preferences pattern only after feature activation; self vs scoped workspace rights distinct; mandatory notification cannot opt out; no giant saveSettings, no fake scheduler.
