# WF-22 — Nghĩa vụ/thời hạn / M15,M17,M18

> D05: business workflow retained. Future physical API/table names, if shown, are historical examples; freeze contracts only at slice activation.

**Feature links:** [F17-02](../features/F17-02_theo-doi-nghia-vu-da-xac-nhan/technical-spec.md), [F17-03](../features/F17-03_theo-doi-ngay-het-han-gia-han/technical-spec.md), [F17-09](../features/F17-09_calendar-milestone-view-va-reminder-subscriptions/technical-spec.md), [F18-02](../features/F18-02_nhac-ky-va-canh-bao-het-han/technical-spec.md)

## Business workflow — P2 confirmed agreement fact and timing (S09)
**Trigger:** authorized member/owner selects exact signed/external agreement record, source ACL and metadata review capability; P1 F17-01 repository exists. AI extraction optional, manual source-backed review works with AI off.
1. Read authorized source and reviewed extraction candidates (or human enters fact); no automatic transfer of pre-sign candidate to final document/signed revision if bytes/citation changed.
2. Display original citation and proposed obligation/date/timezone, parties/owner, amount/unit; conflicting or absent source marked unknown. No legal conclusion from suggestion.
3. Human explicitly confirms or overrides with reason and provenance; review state separate from original artifact/model output. Recheck source/record ACL/version and concurrent state.
4. Only authorized domain command creates/updates owner, deadline, renewal marker/reminder using confirmed source or documented manual fact. Validate date, timezone, recipient and subscription scope; unknown or unconfirmed model candidate cannot schedule.
5. Business domain emits deterministic committed reminder event; notification delivers under own dedup/ACL and policy. No model mail action, no automatic contract renewal/cancel or signature.
**Outcome:** auditable confirmed metadata and optional authorized reminder. Signed bytes and evidence immutable. Test unsupported date, concurrent update, revoke, unauthorized reviewer, duplicate event, exact due timezone; no external mail without applicable authorization/policy.

For transition/state guard, trust boundary and durable consistency see [state design](../system/states.md), [architecture](../system/architecture-detail.md), [canonical business rules](../system/business-rules.md). Do not assume physical API or enum yet.

## D04 related UI (proposed)
- [S19 Envelope detail](../screens/S19_envelope-detail/spec.md) — /w/:workspaceId/envelopes/:envelopeId
- [S31 Agreement inventory/detail](../screens/S31_agreement-inventory-detail/spec.md) — /w/:workspaceId/agreements
- [S32 Notifications](../screens/S32_notifications/spec.md) — /w/:workspaceId/notifications
- [S63 Worksheets, portfolio reports & calendar](../screens/S63_worksheets-portfolio-reports-calendar/spec.md) — /w/:workspaceId/agreements/insights
Backend is authoritative; UI labels follow state guard; no direct key action or AI sensitive action.
