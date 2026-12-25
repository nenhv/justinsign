# S25 — Recipient result

> D05: UI pattern retained; only active S01 operation IDs in current OpenAPI are contract candidates. Future regions/endpoints are roadmap illustrations, not frozen implementation.

**Status:** D04 PROPOSED, NOT_RENDERED, not READY_FOR_IMPLEMENTATION. **Route:** /sign/:assignmentId/result. Frontend only, not API route.

**Actor:** Recipient scoped to own assignment

**Purpose:** Hiển thị trạng thái job/assignment/envelope riêng; tải bản cuối được phép và bằng chứng.

**Phase:** - P0
- P1
- P2
- P3

**Related features:** [F09-03](../../features/F09-03_huy-het-han-yeu-cau/technical-spec.md), [F09-04](../../features/F09-04_hoan-thanh-va-phan-phoi/technical-spec.md), [F10-04](../../features/F10-04_ket-qua-va-tai-ban-cuoi/technical-spec.md), [F10-05](../../features/F10-05_signer-attachments-va-drawing-co-kiem-soat/technical-spec.md), [F10-07](../../features/F10-07_tu-ky-ho-so-va-trai-nghiem-host-ky-truc-tiep/technical-spec.md), [F10-11](../../features/F10-11_embedded-portal-trong-ung-dung-ngoai/technical-spec.md), [F12-02](../../features/F12-02_tao-cms-pades-multi-sign-incremental/technical-spec.md), [F12-03](../../features/F12-03_verify-output-commit-va-retry-an-toan/technical-spec.md), [F14-02](../../features/F14-02_signing-evidence-va-completion-manifest/technical-spec.md), [F14-04](../../features/F14-04_goi-tai-ho-so-ky-chung-tu-va-du-lieu-form-theo-lo/technical-spec.md), [F18-01](../../features/F18-01_email-su-kien-ky-hoan-tat/technical-spec.md)

**Related workflows:** [WF-09](../../flows/WF-09_ky-mot-nguoi-m09m12.md), [WF-10](../../flows/WF-10_ky-nhieu-nguoi-tuan-tu-m09m12.md), [WF-11](../../flows/WF-11_ky-song-song-ve-nghiep-vu-m09-m12.md), [WF-12](../../flows/WF-12_nguoi-nhan-ben-ngoai-m10-m11.md), [WF-14](../../flows/WF-14_huy-yeu-cau-m09.md), [WF-15](../../flows/WF-15_het-han-m09-m18.md), [WF-16](../../flows/WF-16_hoan-tat-envelope-m09-m12-m14-m18.md), [WF-26](../../flows/WF-26_notification-nhac-m18.md), [WF-35](../../flows/WF-35_report-export-archive-retention.md), [WF-36](../../flows/WF-36_external-adapter.md)

## Permissions and access boundary

Own live verified account, exact assigned item and current authorization. Pending action status is not completion. Final download only committed COMPLETED result + permitted exact item. If old action invite consumed/expired, fresh authenticated terminal readonly access may be issued only if still entitled; never new signing authority. Explicit revoke remains denied. Recipient evidence restricted to own permitted scope; no sender audit or other signer PII.

## Layout regions / components

- Recipient shell
- Status hero with job/recipient/envelope chips
- Current item / pending peers notice (no unrelated PII)
- Final distribution files
- Evidence panel
- Return or request fresh review

## ASCII wireframe

```text

[Your status: signing pending]
[Assignment] [Envelope] [Job]
[Pending reconciliation / waiting others]
[Final authorized files] [Download]
[Evidence] [Back]

```

## Data inventory (logical, not DTO)

Own action/job state, envelope state, unknown/reconcile outcome and safe next action, final allowed item name/digest and permitted evidence references. Terminal read access expiry separately from action invite. Full evidence package/export when S07 released.

## Browser API mapping — current S01 only
No mounted contract for this roadmap screen. Define minimal API at relevant slice; previous D04 candidates in historical snapshot.

## Interactions

- After authorization poll durable status with bounded backoff
- Show CONFIRMED/AUTHORIZED separate from SIGNED and envelope COMPLETED
- unknown/reconcile state no retry sign
- only if canRequestFreshReview return S23
- if completed and canDownloadFinal query scoped distribution and download exact allowlisted items
- partial results clearly marked; A whose action invite was consumed can reauthenticate by a fresh readonly entry once B completes if still entitled, no new sign permission
- read own manifest entries, P1 export explicit selection
- attachment coverage displayed

## Form validation and state guards

- Live grant
-  no final file without canDownloadFinal + server distribution ACL
-  no guessed signing job state
-  no email delivery success inference

## States

- **loading:** Checking durable result
- **empty:** No final distribution yet
- **error:** Unknown/reconcile show wait/contact path; expired grant no content until fresh authorized readonly access, explicit revoke remains denied
- **success:** Own SIGNED or APPROVED shown only backend durable state; final ready separately
- **disabled:** No download if incomplete or unauthorized; no re-sign pending
- **conditional:** P1 evidence export; P3 embedded same-grant behavior

## Responsive behavior

Mobile-first single card stacks, downloads in labeled list

## Accessibility

Live status region polite; error status readable and no auto focus on polls; labels state distinctions

## Security surface

- No broad sender API
-  no peer PII
-  no replay signing after uncertain result
-  file link nonpersistent/scoped
-  evidence read scoped only

## Review amendments / unresolved decisions

No screen-specific review override; shared D03 review/gates apply.

## Acceptance criteria (proposed, NOT_RUN)

- UIAC-S25-01: After timeout no retry CTA — NOT_RUN

- UIAC-S25-02:  own SIGNED with envelope IN_PROGRESS shows waiting — NOT_RUN

- UIAC-S25-03:  declined/cancelled/expired are distinct — NOT_RUN

- UIAC-S25-04:  cross-assignment download denied — NOT_RUN

- UIAC-S25-05:  allowed final item bytes only — NOT_RUN

## Source basis (static, observation, proposed)

- OBS: D01 supplied screenshot document workspace with AI side panel, prior visual evidence, not reopened
- DOC: D01 product/research-sources.md DM-04 pinned Documenso EnvelopeEditor, static reference
- DOC: https://www.docusign.com/products/electronic-signature/features
- PROPOSED: screens/S25_recipient-result/spec.md + D03 operation registry, no live test
- DOC official excerpt 24/12/2026: https://support.docusign.com/s/document-item?_LANG=dede&bundleId=yca1573855023892&language=en_US&topicId=uwx1573854978359.html — finish result UX static.

## OPEN / scope notes

- F18-01 mail distribution only status from authoritative recipient-visible result, no provider delivery exposure; F12 revisions backend-only. P0 no P1 export.
- OPEN UI scope/contract: F09-03 — Hủy, hết hạn yêu cầu; backend-only, related screen or later-phase read-only until exact UI contract approved.
- OPEN UI scope/contract: F12-02 — Tạo CMS/PAdES, multi-sign incremental; backend-only, related screen or later-phase read-only until exact UI contract approved.
- OPEN UI scope/contract: F12-03 — Verify output, commit và retry an toàn; backend-only, related screen or later-phase read-only until exact UI contract approved.
- OPEN UI scope/contract: F18-01 — Email sự kiện ký/hoàn tất; backend-only, related screen or later-phase read-only until exact UI contract approved.

No claim actual UI rendered or tested, no Stitch call. D04 design tokens [canonical JSON](../../system/design-tokens.json).

D05 AI concept: optional local-only gated product upload capability, demo synthetic, never auto hosted fallback. Prototype is not privacy evidence.
