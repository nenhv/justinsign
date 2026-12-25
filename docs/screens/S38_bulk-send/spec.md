# S38 — Bulk send

> D05: UI pattern retained; only active S01 operation IDs in current OpenAPI are contract candidates. Future regions/endpoints are roadmap illustrations, not frozen implementation.

**Status:** D04 PROPOSED, NOT_RENDERED, not READY_FOR_IMPLEMENTATION. **Route:** /w/:workspaceId/envelopes/batches/:batchId. Frontend only, not API route.

**Actor:** Sender/delegate with batch and template source grants

**Purpose:** Tạo hàng loạt envelope qua preview dry-run, kiểm soát quota và trạng thái từng dòng.

**Phase:** - **P2:** ["F06-06"]

**Related features:** [F06-06](../../features/F06-06_bulk-send-va-quan-ly-batch/technical-spec.md)

**Related workflows:** [WF-31](../../flows/WF-31_batch-send-manage.md)

## Permissions and access boundary

- listTemplateVersions: template.read; MEMBER or scoped SENDER/delegate
- createEnvelopeBatch: batch.create; MEMBER or scoped SENDER/delegate
- listEnvelopeBatchRows: batch.read; MEMBER or scoped SENDER/delegate
- getEnvelopeBatch: batch.read; MEMBER or scoped SENDER/delegate
- dispatchEnvelopeBatch: batch.dispatch; MEMBER or scoped SENDER/delegate
- retryEnvelopeBatchRow: batch.dispatch; MEMBER or scoped SENDER/delegate

## Layout regions / components

- AppShell wizard mode CSV + template/version chooser, map/preview
- Table row ordinal/validation/status/errors; counts valid/invalid and quota
- Confirmation exact manifest/count, explicit dispatch
- JobProgress and per-row retry drawer

## ASCII wireframe

```text

[Bulk send P2]
[Template version] [CSV artifact]
[Preview: valid N / invalid M]
[Rows | Issues | Status | Retry]
[Confirm dispatch] [Progress]

```

## Data inventory

- {"field": "items/nextCursor", "origin": "listTemplateVersions; chỉ projection DTO được phép"}
- {"field": "batchId/state/manifestSha256/validCount/invalidCount/createdCount/sentCount/failedCount/unknownCount", "origin": "createEnvelopeBatch; chỉ projection DTO được phép"}
- {"field": "items/nextCursor", "origin": "listEnvelopeBatchRows; chỉ projection DTO được phép"}
- {"field": "batchId/state/manifestSha256/validCount/invalidCount/createdCount/sentCount/failedCount/unknownCount", "origin": "getEnvelopeBatch; chỉ projection DTO được phép"}
- {"field": "batchId/state/manifestSha256/validCount/invalidCount/createdCount/sentCount/failedCount/unknownCount", "origin": "dispatchEnvelopeBatch; chỉ projection DTO được phép"}
- {"field": "rowId/state/envelopeId", "origin": "retryEnvelopeBatchRow; chỉ projection DTO được phép"}
- {"field": "screen state, focus, pending action, validation, filters; không thay domain state", "origin": "UI transient"}

## Browser API mapping — current S01 only
No mounted contract for this roadmap screen. Define minimal API at relevant slice; previous D04 candidates in historical snapshot.

## Interactions

- New mode select published authorized template version and validated CSV artifact; createEnvelopeBatch dry-run; no child send before dispatch
- Fetch rows/cursor, align valid count/manifest digest; if invalid rows restrict dispatch plan to VALID only and explicit confirmation; dispatch expected manifest/current count
- Poll status; distinguish row failure vs unknown/reconcile; retry only retriable failed known row, never duplicate children; link permitted child envelope S19

## Form validation and state guards

- Template/version/source grants, size/quota, valid row plan; current digest count, no dispatch if stale
- Scope row data/masking; unknown must reconcile before retry
- FINISHED batch not equivalent all envelopes signed

## States

- **loading:** Skeleton validation job/list
- **empty:** No CSV rows or zero valid
- **error:** Invalid mapping/quota/current source revoked, mixed results and UNKNOWN
- **success:** Dispatch accepted, row status separate
- **disabled:** No dispatch until validated+confirmed, no retry UNKNOWN
- **conditional:** P2 only, no P0 bulk

## Responsive behavior

Mobile preview summary/cards and table scroll; desktop preferred CSV mapping; confirmation focus.

## Accessibility

Row error text/ordinal, keyboard mapping selectors, count summary and progress aria-live.

## Security surface

- No bulk hidden send, dry-run must not create/send child; exact manifest and idempotency; mask recipient info; ACL rechecked on retry.

## Review amendments / unresolved decisions

No screen-specific review override; shared D03 review/gates apply.

## Acceptance criteria (proposed, NOT_RUN)

- UIAC-S38-01: Invalid manifest blocks dispatch — NOT_RUN

- UIAC-S38-02: Confirm displays exact count and digest; duplicate dispatch not duplicate children — NOT_RUN

- UIAC-S38-03: UNKNOWN disables retry; FAILED retry requires allowed status — NOT_RUN

- UIAC-S38-04: FINISHED label never "all signed". — NOT_RUN

## Source basis (static, observation, proposed)

- Tài liệu chính thức DocuSign eSignature: https://www.docusign.com/products/electronic-signature/features (khảo sát tính năng, không xác nhận UI live). D01 static pins (không test): Documenso UXS01 https://github.com/documenso/documenso/blob/1af80278910157ec04783552cfeafd2ce017fbad/apps/remix/app/components/general/app-nav-desktop.tsx#L30-L108 (nav/team), UXS04 https://github.com/documenso/documenso/blob/1af80278910157ec04783552cfeafd2ce017fbad/apps/remix/app/components/general/document/document-page-view-recipients.tsx#L48-L231 (recipient status); multi-PDF official docs https://github.com/documenso/documenso/blob/main/apps/docs/content/docs/developers/api/documents.mdx.
- D03 screens/S38_bulk-send/spec.md và registry API/feature; wireframe đề xuất TrustSign, chưa triển khai/test.

## OPEN / scope notes

- OPEN: CSV input artifact creation contract and dry-run mapping schema need explicit resolution; batchId=new sentinel for pre-create route. No arbitrary CSV upload via PDF endpoint.
- F06-06 → createEnvelopeBatch, listEnvelopeBatchRows, getEnvelopeBatch, dispatchEnvelopeBatch, retryEnvelopeBatchRow

No claim actual UI rendered or tested, no Stitch call. D04 design tokens [canonical JSON](../../system/design-tokens.json).
