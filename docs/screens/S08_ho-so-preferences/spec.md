# S08 — Hồ sơ & preferences

> D05: UI pattern retained; only active S01 operation IDs in current OpenAPI are contract candidates. Future regions/endpoints are roadmap illustrations, not frozen implementation.

**Status:** D04 PROPOSED, NOT_RENDERED, not READY_FOR_IMPLEMENTATION. **Route:** /settings/profile. Frontend only, not API route.

**Actor:** Authenticated account self

**Purpose:** Quản lý hồ sơ, chữ ký hiển thị và tùy chọn nhận thông báo.

**Phase:** - **P1:** ["F02-01", "F02-02", "F02-03", "F18-03"]

**Related features:** [F02-01](../../features/F02-01_ho-so-ca-nhan-va-anh-dai-dien/technical-spec.md), [F02-02](../../features/F02-02_thiet-lap-chu-ky-hien-thi/technical-spec.md), [F02-03](../../features/F02-03_tuy-chon-ca-nhan-va-truy-cap-bao-mat/technical-spec.md), [F18-03](../../features/F18-03_hop-thong-bao-va-thiet-lap-ca-nhan/technical-spec.md)

**Related workflows:** [WF-09](../../flows/WF-09_ky-mot-nguoi-m09m12.md), [WF-23](../../flows/WF-23_tai-khoan-phien-m01-m02.md), [WF-26](../../flows/WF-26_notification-nhac-m18.md)

## Permissions and access boundary

- getSelfProfile: account.self.read; Account self
- updateSelfProfile: account.self.update; Account self
- getMyNotificationPreferences: notification.self.read; signed-in account
- putMyNotificationPreferences: notification.self.write; signed-in account

## Layout regions / components

- Account Settings shell tabs Profile/Appearance/Notifications
- FormField displayName timezone locale avatar; SignatureAppearanceEditor preview
- Preference toggles, Save and discard

## ASCII wireframe

```text

[Settings] [Profile | Appearance | Notifications]
[Avatar] [Tên]
[Locale] [Timezone]
[Preview chữ ký hiển thị]
[Save] [Discard]

```

## Data inventory

- {"field": "userId/displayName/avatarArtifactId/signatureArtifactId/signatureStyle/timezone/locale/marketingOptIn/digestEnabled/revision", "origin": "getSelfProfile; chỉ projection DTO được phép"}
- {"field": "revision/status", "origin": "updateSelfProfile; chỉ projection DTO được phép"}
- {"field": "preferences", "origin": "getMyNotificationPreferences; chỉ projection DTO được phép"}
- {"field": "updated", "origin": "putMyNotificationPreferences; chỉ projection DTO được phép"}
- {"field": "screen state, focus, pending action, validation, filters; không thay domain state", "origin": "UI transient"}

## Browser API mapping — current S01 only
No mounted contract for this roadmap screen. Define minimal API at relevant slice; previous D04 candidates in historical snapshot.

## Interactions

- Load self projection; edit local buffer and Save with expectedRevision; conflict reload/diff
- Appearance preview DRAW/TYPE/UPLOAD only existing authorized artifact; not cryptographic signature
- Preferences load/save separately, mandatory security emails cannot opt-out

## Form validation and state guards

- displayName max120, timezone max64, locale max16; revision from last fetch; artifact IDs subject ownership
- not change email or credential here; notification policy wins

## States

- **loading:** Skeleton per tab
- **empty:** No avatar/appearance use initials and unset
- **error:** Revision conflict/invalid art or forbidden preference
- **success:** Saved revision, refetch
- **disabled:** Save disabled unchanged or pending
- **conditional:** P1 only; upload controls gated until API

## Responsive behavior

Tabs → accordion with visible Save; touch area >=44px.

## Accessibility

Canvas draw alternate typed appearance; text label; checkbox label; save result status.

## Security surface

- Artifact previews authorized/no external URL; no private key access; signature appearance ≠ signature.

## Review amendments / unresolved decisions

- UI-REV-03 OPEN: avatar / signature appearance artifact upload and notification preference ownership need approved endpoint/storage contract; no fake upload.

## Acceptance criteria (proposed, NOT_RUN)

- UIAC-S08-01: When revision mismatch server denial shown, no overwrite — NOT_RUN

- UIAC-S08-02: Default appearance missing does not block login — NOT_RUN

- UIAC-S08-03: Security channel preference cannot bypass mandatory. — NOT_RUN

## Source basis (static, observation, proposed)

- Tài liệu chính thức DocuSign eSignature: https://www.docusign.com/products/electronic-signature/features (khảo sát tính năng, không xác nhận UI live).
- D03 screens/S08_ho-so-preferences/spec.md và registry API/feature; wireframe đề xuất TrustSign, chưa triển khai/test.

## OPEN / scope notes

- OPEN: avatar/signature artifact upload/create API not identified among feature operations; render existing refs only until contract. UpdateSelfProfile also has notification fields vs dedicated preferences; align single source of truth.
- F02-01 → getSelfProfile, updateSelfProfile
- F02-02 → getSelfProfile, updateSelfProfile
- F02-03 → getSelfProfile, updateSelfProfile
- F18-03 → getMyNotificationPreferences, putMyNotificationPreferences

No claim actual UI rendered or tested, no Stitch call. D04 design tokens [canonical JSON](../../system/design-tokens.json).

## User-provided AdminView reference (visual only, NOT_EXECUTED)
[Exact TSX source and adaptation map](../S10_to-chuc-thanh-vien/admin-reference.md). Dùng vùng Account Identity và Signature Preview làm reference bố cục. Email verified read-only; organization không cấp membership, jobTitle chưa có contract; appearance visual-only, không corporate seal. Chỉ feature P1/S09 khi activate; không mở profile CRUD ở S01.
