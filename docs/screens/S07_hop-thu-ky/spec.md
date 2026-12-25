# S07 — Hộp thư ký

> D05: UI pattern retained; only active S01 operation IDs in current OpenAPI are contract candidates. Future regions/endpoints are roadmap illustrations, not frozen implementation.

**Status:** D04 PROPOSED, NOT_RENDERED, not READY_FOR_IMPLEMENTATION. **Route:** /w/:workspaceId/inbox. Frontend only, not API route.

**Actor:** Member recipient of permitted assignments

**Purpose:** Hộp thư ký cá nhân chỉ thấy nhiệm vụ của chính mình, không trộn dữ liệu sender.

**Phase:** - **P0:** ["F09-01"]
- **P1:** ["F04-01"]

**Related features:** [F04-01](../../features/F04-01_tong-quan-cong-viec-ky-theo-workspace-va-hop-thu-ky/technical-spec.md), [F09-01](../../features/F09-01_dieu-phoi-thu-tu-va-song-song/technical-spec.md)

**Related workflows:** [WF-10](../../flows/WF-10_ky-nhieu-nguoi-tuan-tu-m09m12.md), [WF-11](../../flows/WF-11_ky-song-song-ve-nghiep-vu-m09-m12.md), [WF-28](../../flows/WF-28_dashboard-quyen-truy-cap-va-tim-kiem-m03-m04-m05-m17.md)

## Permissions and access boundary

- getSigningDashboard: dashboard.read; Member
- getRecipientAssignment: recipient.access; RECIPIENT/APPROVER

## Layout regions / components

- AppShell + title Hộp thư ký
- P1 filter pending/completed and table/card role, status, due, sender nếu API có
- P0 link nhiệm vụ từ invite hoặc scoped known assignment; status detail guard

## ASCII wireframe

```text

[Workspace] [Hộp thư ký]
[Chờ tôi] [Hoàn thành] [Lọc]
[Role | Envelope | Trạng thái | Actions]
[Open assignment] → signing

```

## Data inventory

- {"field": "buckets/asOf/quickActions", "origin": "getSigningDashboard; chỉ projection DTO được phép"}
- {"field": "envelopeId/snapshotId/assignmentId/role/state/assignmentEpoch/stateVersion/items/activeCertificateAvailable/needsIdentityEnrollment/nextAllowedActions/expiresAt", "origin": "getRecipientAssignment; chỉ projection DTO được phép"}
- {"field": "screen state, focus, pending action, validation, filters; không thay domain state", "origin": "UI transient"}

## Browser API mapping — current S01 only
No mounted contract for this roadmap screen. Define minimal API at relevant slice; previous D04 candidates in historical snapshot.

## Interactions

- P1 dashboard AWAITING_ME drill-down only after query supported
- Click authorized assignment navigates recipient portal S22/S23 and fetch getRecipientAssignment exact active grant
- WAITING means no sign CTA; CLOSED/DECLINED/EXPIRED state read-only

## Form validation and state guards

- Không tự dựng task list from sender listEnvelopes
- Assignment grant/epoch must be valid; sender cannot impersonate recipient

## States

- **loading:** Skeleton task summary
- **empty:** Chưa có việc nếu backend xác nhận zero; P0 invite guidance
- **error:** Assignment revoked/expired/denied; generic
- **success:** Open recipient portal after grant
- **disabled:** No task list action without API; waiting no CTA
- **conditional:** P0 invite-only; P1 count and query pending

## Responsive behavior

Cards with role/due/status on mobile; no hover only actions.

## Accessibility

Tabular headings, row action named; filter group aria-label; status icon+text.

## Security surface

- No cross-user recipient list or email leakage; no sign from inbox; no recipient session reused as sender.

## Review amendments / unresolved decisions

- UI-REV-02 OPEN: no scoped own-assignment list operation; show only authorized dashboard counts/known invite access until P1 list contract reviewed.

## Acceptance criteria (proposed, NOT_RUN)

- UIAC-S07-01: WAITING không open sign; expired grant không đọc tài liệu — NOT_RUN

- UIAC-S07-02: Workspace users không xem task người khác — NOT_RUN

- UIAC-S07-03: Known assignment → S22/S23 correct scope. — NOT_RUN

## Source basis (static, observation, proposed)

- Tài liệu chính thức DocuSign eSignature: https://www.docusign.com/products/electronic-signature/features (khảo sát tính năng, không xác nhận UI live).
- D03 screens/S07_hop-thu-ky/spec.md và registry API/feature; wireframe đề xuất TrustSign, chưa triển khai/test.

## OPEN / scope notes

- OPEN BLOCKER: getSigningDashboard chỉ bucket/count/drilldownFilter, chưa có own-assignment listing operation; getRecipientAssignment requires known ID/grant. P1 full inbox query contract needed; P0 entry from invite only. prepareRecipientSigningReview is signing portal operation not called here.
- F04-01 → getSigningDashboard
- F09-01 → getRecipientAssignment

No claim actual UI rendered or tested, no Stitch call. D04 design tokens [canonical JSON](../../system/design-tokens.json).

## Scope refinement (static review)
S07 inbox future UI is enabled only after scoped own-assignment list and exact authorized detail are implemented at F04-01 activation; S04 external recipients enter known assignment via invite, not sender workspace navigation. No hidden counts/title, or fake inbox before actual API.
