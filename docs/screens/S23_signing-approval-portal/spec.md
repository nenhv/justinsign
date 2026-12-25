# S23 — Signing/approval portal

> D05: UI pattern retained; only active S01 operation IDs in current OpenAPI are contract candidates. Future regions/endpoints are roadmap illustrations, not frozen implementation.

**Status:** D04 PROPOSED, NOT_RENDERED, not READY_FOR_IMPLEMENTATION. **Route:** /sign/:assignmentId/review. Frontend only, not API route.

**Actor:** Recipient with live grant (SIGNER/APPROVER/NEEDS_VIEW), scoped CC read only

**Purpose:** Đọc, điền đúng field được giao; approved preview/consent separate S24; AI read only.

**Phase:** - P0
- P1
- P2

**Related features:** [F02-02](../../features/F02-02_thiet-lap-chu-ky-hien-thi/technical-spec.md), [F03-08](../../features/F03-08_branding-workspace-va-ho-so-gui-ky/technical-spec.md), [F05-09](../../features/F05-09_watermark-ban-nhap-va-xem-kiem-soat/technical-spec.md), [F06-09](../../features/F06-09_tai-lieu-bo-sung-per-document-visibility-va-acknowledgement/technical-spec.md), [F07-05](../../features/F07-05_thu-vien-truong-esign-va-nhap-lieu-mo-rong/technical-spec.md), [F07-09](../../features/F07-09_conditional-calculated-linked-field-rules/technical-spec.md), [F07-10](../../features/F07-10_field-document-markup-co-kiem-soat-va-phe-duyet-sua/technical-spec.md), [F09-01](../../features/F09-01_dieu-phoi-thu-tu-va-song-song/technical-spec.md), [F09-02](../../features/F09-02_phe-duyet-hoac-tu-choi/technical-spec.md), [F09-05](../../features/F09-05_vai-tro-recipient-mo-rong-cc-can-xem-dien-dieu-phoi/technical-spec.md), [F09-07](../../features/F09-07_nhom-nguoi-ky-any-one-of-group/technical-spec.md), [F09-08](../../features/F09-08_doi-nguoi-chiu-trach-nhiem-delegated-signer-co-bang-chung/technical-spec.md), [F10-02](../../features/F10-02_doc-va-dien-truong/technical-spec.md), [F10-05](../../features/F10-05_signer-attachments-va-drawing-co-kiem-soat/technical-spec.md), [F10-06](../../features/F10-06_trao-doi-comment-tren-ho-so-ky/technical-spec.md), [F10-08](../../features/F10-08_guided-responsive-signing-accessibility-va-offline-draft/technical-spec.md), [F15-03](../../features/F15-03_tom-tat-phan-loai-trich-xuat-co-xac-nhan/technical-spec.md), [F16-02](../../features/F16-02_ai-trong-signing-portal/technical-spec.md)

**Related workflows:** [WF-06](../../flows/WF-06_tao-envelope-nhieu-tai-lieu-m06.md), [WF-07](../../flows/WF-07_recipient-field-m06-m07.md), [WF-08](../../flows/WF-08_phe-duyet-m09-m10.md), [WF-09](../../flows/WF-09_ky-mot-nguoi-m09m12.md), [WF-10](../../flows/WF-10_ky-nhieu-nguoi-tuan-tu-m09m12.md), [WF-11](../../flows/WF-11_ky-song-song-ve-nghiep-vu-m09-m12.md), [WF-12](../../flows/WF-12_nguoi-nhan-ben-ngoai-m10-m11.md), [WF-13](../../flows/WF-13_tu-choi-ky-m09-m10.md), [WF-19](../../flows/WF-19_ai-truoc-ky-m15-m16.md), [WF-20](../../flows/WF-20_q-a-trong-portal-m10-m16.md), [WF-23](../../flows/WF-23_tai-khoan-phien-m01-m02.md), [WF-26](../../flows/WF-26_notification-nhac-m18.md), [WF-32](../../flows/WF-32_correct-reissue-reassign.md), [WF-33](../../flows/WF-33_advanced-route.md), [WF-34](../../flows/WF-34_manage-delegate-permission.md)

## Permissions and access boundary

- {"operation": "getRecipientAssignment", "capability": "recipient.access", "scope": "Authenticated account session and current scoped recipient_access_grant bind exact assignment, user, envelope/snapshot/item, session and epochs. Server derives workspace and live role/item permission; no implicit workspace membership. Recheck expiry, state and ACL."}
- {"operation": "getRecipientItemContent", "capability": "recipient.read", "scope": "Authenticated account session and current scoped recipient_access_grant bind exact assignment, user, envelope/snapshot/item, session and epochs. Server derives workspace and live role/item permission; no implicit workspace membership. Recheck expiry, state and ACL. can_view, never raw arbitrary artifact id; current authorized committed/draft-prepared bytes only."}
- {"operation": "getRecipientAssignedFields", "capability": "recipient.read", "scope": "Authenticated account session and current scoped recipient_access_grant bind exact assignment, user, envelope/snapshot/item, session and epochs. Server derives workspace and live role/item permission; no implicit workspace membership. Recheck expiry, state and ACL. can_view; signer only own field definitions for edit; approver readonly."}
- {"operation": "saveRecipientFieldValues", "capability": "recipient.field.edit", "scope": "Authenticated account session and current scoped recipient_access_grant bind exact assignment, user, envelope/snapshot/item, session and epochs. Server derives workspace and live role/item permission; no implicit workspace membership. Recheck expiry, state and ACL. READY and can_fill, expected head and fieldsVersion, assigned owner only; no edit after commitment."}
- {"operation": "prepareRecipientSigningReview", "capability": "recipient.sign", "scope": "Authenticated account session and current scoped recipient_access_grant bind exact assignment, user, envelope/snapshot/item, session and epochs. Server derives workspace and live role/item permission; no implicit workspace membership. Recheck expiry, state and ACL. READY, can_sign, required inputs present, active identity/enrollment cert and exact trust.item_revision_heads. No client key/hash/DER input."}
- {"operation": "getRecipientSigningReview", "capability": "recipient.sign", "scope": "Authenticated account session and current scoped recipient_access_grant bind exact assignment, user, envelope/snapshot/item, session and epochs. Server derives workspace and live role/item permission; no implicit workspace membership. Recheck expiry, state and ACL. review belongs exact actor/session/assignment; recheck all epochs/current item head and cert; opaque prepared preview content route."}
- {"operation": "recordRecipientApproval", "capability": "recipient.approve", "scope": "Authenticated account session and current scoped recipient_access_grant bind exact assignment, user, envelope/snapshot/item, session and epochs. Server derives workspace and live role/item permission; no implicit workspace membership. Recheck expiry, state and ACL. Require READY and APPROVER, required policy terms accepted."}
- {"operation": "recordRecipientDecline", "capability": "recipient.decline", "scope": "Authenticated account session and current scoped recipient_access_grant bind exact assignment, user, envelope/snapshot/item, session and epochs. Server derives workspace and live role/item permission; no implicit workspace membership. Recheck expiry, state and ACL. Require READY and eligible role; already signed/approved cannot replace result."}
- {"operation": "acknowledgeRecipientView", "capability": "recipient.ack", "scope": "Authenticated account session and current scoped recipient_access_grant bind exact assignment, user, envelope/snapshot/item, session and epochs. Server derives workspace and live role/item permission; no implicit workspace membership. Recheck expiry, state and ACL. role NEEDS_VIEW, READY, authorized view and expected snapshot/version."}
- {"operation": "claimGroupRecipientSlot", "capability": "recipient.group.claim", "scope": "Session own verified account, current group snapshot allowlist AND live eligibility. Before claim do not expose document/field contents. Check slot READY and server expiry."}
- {"operation": "requestRecipientDelegation", "capability": "recipient.reassign", "scope": "Authenticated account session and current scoped recipient_access_grant bind exact assignment, user, envelope/snapshot/item, session and epochs. Server derives workspace and live role/item permission; no implicit workspace membership. Recheck expiry, state and ACL. Sender frozen opt-in policy and untouched future slot; fresh bound step-up, target account explicit and eligible, no directory leak."}
- {"operation": "listRecipientThreads", "capability": "recipient.comment.read", "scope": "Authenticated account session and current scoped recipient_access_grant bind exact assignment, user, envelope/snapshot/item, session and epochs. Server derives workspace and live role/item permission; no implicit workspace membership. Recheck expiry, state and ACL. Only owner or explicit thread audience and item ACL, no cross-recipient enumeration."}
- {"operation": "createRecipientCommentThread", "capability": "recipient.comment.post", "scope": "Authenticated account session and current scoped recipient_access_grant bind exact assignment, user, envelope/snapshot/item, session and epochs. Server derives workspace and live role/item permission; no implicit workspace membership. Recheck expiry, state and ACL. item view scope; create owner-only or configured sender-facing audience, caller cannot grant arbitrary assignment."}
- {"operation": "getRecipientAttachmentStatus", "capability": "recipient.attachment.read", "scope": "Authenticated account session and current scoped recipient_access_grant bind exact assignment, user, envelope/snapshot/item, session and epochs. Server derives workspace and live role/item permission; no implicit workspace membership. Recheck expiry, state and ACL. exact attachment audience/owner and item visibility."}
- {"operation": "requestRecipientAttachmentUpload", "capability": "recipient.attachment.add", "scope": "Authenticated account session and current scoped recipient_access_grant bind exact assignment, user, envelope/snapshot/item, session and epochs. Server derives workspace and live role/item permission; no implicit workspace membership. Recheck expiry, state and ACL. READY and configured attachment field/tab, type/size and exact assignment allowed; no arbitrary uploaded artifact refs."}
- {"operation": "uploadRecipientAttachmentBytes", "capability": "recipient.attachment.add", "scope": "Authenticated account session and current scoped recipient_access_grant bind exact assignment, user, envelope/snapshot/item, session and epochs. Server derives workspace and live role/item permission; no implicit workspace membership. Recheck expiry, state and ACL. valid doc.upload_sessions purpose ATTACHMENT owned by exact assignment/user/item; file reservation and format+size policy."}
- {"operation": "completeRecipientAttachmentUpload", "capability": "recipient.attachment.add", "scope": "Authenticated account session and current scoped recipient_access_grant bind exact assignment, user, envelope/snapshot/item, session and epochs. Server derives workspace and live role/item permission; no implicit workspace membership. Recheck expiry, state and ACL. exact ATTACHMENT upload session actor/item/assignment; submitted only once; bound bytes stored."}
- {"operation": "supersedeRecipientAttachment", "capability": "recipient.attachment.add", "scope": "Authenticated account session and current scoped recipient_access_grant bind exact assignment, user, envelope/snapshot/item, session and epochs. Server derives workspace and live role/item permission; no implicit workspace membership. Recheck expiry, state and ACL. READY no committed binding or in-flight/unknown crypto."}
- {"operation": "getSelfProfile", "capability": "account.self.read", "scope": "Authenticated ACTIVE account; subject derived from live nonrevoked session, same auth_version/expiry; CSRF on mutation; no cross-user IDs."}
- getRecipientIntelPreview (logical action only): authenticated eligible assigned account/session + invite grant + current turn/item, assigned preview read AND AI ask, recipient policy enabled. Server resolves current committed head OR own active READY prepared preview with current matching base head; verify exact whole SHA-256. No anonymous link, caller-selected arbitrary source or AI preview creation.
- enqueueRecipientPreviewParse (logical only): same live assigned scope and byte digest, no unsigned visual overlay, fresh grant. Bounded local read/parse of exact displayed artifact only; no metadata review/AI sign.
- getRecipientPreviewParseJob (logical only): same live account/session/assignment/revision/hash and policy. Stale/revoked/expired/edited source gives no result; status contains no sensitive data; no persistent recipient history.
- askRecipientCurrentPreview (logical only): exact server-resolved displayed source and current live grant; full buffered answer/cites validated before publish with repeated ACL/policy/route/hash checks; invalidate on any revision/overlay/assignment change, no old citation access or sender history.

## Layout regions / components

- Recipient shell header
- Left document/page navigation + SigningProgress
- PDFViewer exact authorized item
- Right assigned field list / AIChatPanel 360px
- Sticky primary CTA and decline menu

## ASCII wireframe

```text

[TrustSign] [Document 1/2] [Progress]
[Pages/fields] 
 [PDF exact revision] 
 [AI summary/Q&A]
[Required field 2/4] [Next]
[Save] [Review & confirm] or [Approve]/[Decline]

```

## Data inventory

- {"field": "envelopeId/snapshotId/assignmentId/role/state/assignmentEpoch/stateVersion/items/activeCertificateAvailable/needsIdentityEnrollment/nextAllowedActions/expiresAt", "origin": "getRecipientAssignment"}
- {"field": "Stream/contract response (không tự suy diễn payload)", "origin": "getRecipientItemContent"}
- {"field": "itemId/baseRevisionId/valuesVersion/fields/missingRequiredFieldIds", "origin": "getRecipientAssignedFields"}
- {"field": "itemId/valuesVersion/baseRevisionId/missingRequiredFieldIds/reviewInvalidated", "origin": "saveRecipientFieldValues"}
- {"field": "reviewId/status/itemId/expiresAt", "origin": "prepareRecipientSigningReview"}
- {"field": "reviewId/status/itemId/baseRevisionId/preparedPreviewSha256/certificateFingerprintSha256/certificateDisplayName/expiresAt/requiredDisclosureVersionId", "origin": "getRecipientSigningReview"}
- {"field": "envelopeId/snapshotId/envelopeStatus/stateVersion/assignment", "origin": "recordRecipientApproval"}
- {"field": "envelopeId/snapshotId/envelopeStatus/stateVersion/assignment", "origin": "recordRecipientDecline"}
- {"field": "envelopeId/snapshotId/envelopeStatus/stateVersion/assignment", "origin": "acknowledgeRecipientView"}
- {"field": "claimId/grantId/assignmentId/expiresAt/assignmentEpoch", "origin": "claimGroupRecipientSlot"}
- {"field": "requestId/status/assignmentId", "origin": "requestRecipientDelegation"}
- {"field": "threads/nextCursor", "origin": "listRecipientThreads"}
- {"field": "threadId/commentId/state", "origin": "createRecipientCommentThread"}
- {"field": "attachmentId/scanState/state/verifiedSha256/coverage", "origin": "getRecipientAttachmentStatus"}
- {"field": "attachmentId/uploadRef/state/expiresAt", "origin": "requestRecipientAttachmentUpload"}
- {"field": "uploadRef/receivedBytes/state", "origin": "uploadRecipientAttachmentBytes"}
- {"field": "attachmentId/scanState/artifactSha256", "origin": "completeRecipientAttachmentUpload"}
- {"field": "attachmentId/state/reviewInvalidated", "origin": "supersedeRecipientAttachment"}
- {"field": "userId/displayName/avatarArtifactId/signatureArtifactId/signatureStyle/timezone/locale/marketingOptIn/digestEnabled/revision", "origin": "getSelfProfile"}
- {"field": "scopeId/documentVersionId/artifactId/sha256/kind/physicalPages/byteLength/readiness", "origin": "getRecipientIntelPreview"}
- {"field": "jobId/state/scopeId/errorCode/retryable", "origin": "enqueueRecipientPreviewParse"}
- {"field": "jobId/state/scopeId/errorCode/retryable", "origin": "getRecipientPreviewParseJob"}
- {"field": "status/scopes/claims/noticeCode/canonicalStatusSources", "origin": "askRecipientCurrentPreview"}

## Browser API mapping — current S01 only
No mounted contract for this roadmap screen. Define minimal API at relevant slice; previous D04 candidates in historical snapshot.

## Interactions

- Resolve grant and nextAllowedActions before fetching any bytes
- Select item and use Next required field, read-only fields are distinct
- Typing/drawing appearance is NOT crypto signature, change invalidates review
- save fields expectedBaseRevisionId and expectedValuesVersion, no author edits/peer values
- All mandatory fields saved, prepare review with assignment/envelope epochs
- navigate S24 only for exact READY review, show new preview if changed
- APPROVER chooses explicit review manifest approval, not signature
- NEEDS_VIEW acknowledgment only policy
- DECLINE confirm separate with optional allowed reason
- AI panel bound to server-resolved current assigned head or own READY prepared review (base head current), whole SHA-256 of exact displayed bytes; unsaved overlay disables AI even if file hash unchanged; any revision/assignment change clears result/cites
- question response discarded if item/revision/epoch change
- loading AI does not gate signing
- citations open physical page of same exact preview, no free links
- P2 attachments must be scanned and display outside signature coverage if applicable

## Form validation and state guards

- Missing required IDs highlighted
- expected current base/values/epochs
- field type and validation server
- active role eligibility
- AI secure scope and hash
- review stale means clear consent and AI content/citations; status-only while AI computes; no browser persistent result cache

## States

- **loading:** Skeleton and do not show content before grant
- **empty:** No assigned item or no fields display permitted read only
- **error:** Expired/changed revision → clear PDF cache/panel and resolve grant; scan failure not signed
- **success:** Field save + current review READY or approved
- **disabled:** WAITING / out of turn / stale / no cert / unsupported controls disabled
- **conditional:** P1 branding/comments; P2 group/attachments/rules; AI policy disabled, partial or unsupported

## Responsive behavior

Mobile PDF with safe pinch zoom, field drawer and AI bottom sheet, sticky CTA; no drag editor; tablet two panels

## Accessibility

Keyboard page and field sequence, Next navigates scroll/focus, screen reader form field labels + author page/region; plain text alternative where parsing allowed; no focus trap; AI citations accessible

## Security surface

- No sender repository access or other recipient metadata
-  no caller-specified source scope
-  no persistent recipient conversation; invitation-only GUEST never gets AI
-  AI prompt injection untrusted, no key or action
-  recheck grant and exact preview on every response
-  PII redacted from logs

## Review amendments / unresolved decisions

- SEC-REV-05 historical fixture guard clarified by DEC-07 D05: synthetic demo/evaluation and hosted-only fixture policy; approved local upload capability has distinct activation+ACL gate. NOT_RUN.

## Acceptance criteria (proposed, NOT_RUN)

- UIAC-S23-01: Editing appearance invalidates prior review and AI result — NOT_RUN

- UIAC-S23-02:  parallel routing head advances makes review stale — NOT_RUN

- UIAC-S23-03:  missing mandatory field blocks signing — NOT_RUN

- UIAC-S23-04:  approver never sees sign CTA — NOT_RUN

- UIAC-S23-05:  revoked grant clears content — NOT_RUN

- UIAC-S23-06:  AI disabled still allows read/sign — NOT_RUN

- UIAC-S23-07:  AI citation same hash/page — NOT_RUN

## Source basis (static, observation, proposed)

- OBS: D01 supplied screenshot document workspace with AI side panel, prior visual evidence, not reopened
- DOC: D01 product/research-sources.md DM-04 pinned Documenso EnvelopeEditor, static reference
- DOC: https://www.docusign.com/products/electronic-signature/features
- PROPOSED: screens/S23_signing-approval-portal/spec.md + D03 operation registry, no live test
- DOC official excerpt 24/12/2026: https://support.docusign.com/s/articles/How-do-I-sign-a-DocuSign-document-Basic-Signing?language=en_US — page navigation and required field flow.
- DOC official excerpt 24/12/2026: https://www.docusign.com/learn/how-to-summarize-a-contract-with-docusign-ai — summary / citations / question before signature; no equivalence to TrustSign ACL.
- DOC: D01 UXS07 https://github.com/docusealco/docuseal/blob/9147d81883d646429e0f069a3d31e0cda8a376c5/app/javascript/submission_form/form.vue#L1-L130 — step and accessibility patterns.

## OPEN / scope notes

- Recipient summary via exact preview scoped Q&A only; workspace enqueueSummaryAndExtract/readIntelAnalysis not called by external recipient. F06-09/F07-09/F07-10 sender conditional configuration renders only server provided eligible fields; no direct browser mutation.
- OPEN UI scope/contract: F03-08 — Branding workspace và hồ sơ gửi/ký; backend-only, related screen or later-phase read-only until exact UI contract approved.
- OPEN UI scope/contract: F05-09 — Watermark bản nháp và xem kiểm soát; backend-only, related screen or later-phase read-only until exact UI contract approved.
- OPEN UI scope/contract: F06-09 — Tài liệu bổ sung, per-document visibility và acknowledgement; backend-only, related screen or later-phase read-only until exact UI contract approved.
- OPEN UI scope/contract: F07-05 — Thư viện trường eSign và nhập liệu mở rộng; backend-only, related screen or later-phase read-only until exact UI contract approved.
- OPEN UI scope/contract: F07-09 — Conditional, calculated, linked field rules; backend-only, related screen or later-phase read-only until exact UI contract approved.
- OPEN UI scope/contract: F07-10 — Field/document markup có kiểm soát và phê duyệt sửa; backend-only, related screen or later-phase read-only until exact UI contract approved.
- OPEN UI scope/contract: F15-03 — Tóm tắt, phân loại, trích xuất có xác nhận; backend-only, related screen or later-phase read-only until exact UI contract approved.

No claim actual UI rendered or tested, no Stitch call. D04 design tokens [canonical JSON](../../system/design-tokens.json).

[AI local data policy and release gate](../../system/ai-rag.md#release-boundary-dec-07) governs this feature/screen. Demo and PoCs synthetic-only; approved local product path accepts eligible new uploads and freeform questions; no automatic hosted fallback.

## User-provided AdminView reference (visual only, NOT_EXECUTED)
[Exact TSX source and adaptation map](../S10_to-chuc-thanh-vien/admin-reference.md). Vùng typed signature preview có thể tham khảo visual-only ở feature appearance; không dùng corporate stamp/“VERIFIED”, không bypass consent, cert, MFA và signing gate; không đổi signed bytes.
