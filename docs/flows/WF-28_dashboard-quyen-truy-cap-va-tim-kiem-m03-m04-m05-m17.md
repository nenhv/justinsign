# WF-28 — Dashboard, quyền truy cập và tìm kiếm / M03,M04,M05,M17

> D05: business workflow retained. Future physical API/table names, if shown, are historical examples; freeze contracts only at slice activation.

**Feature links:** [F03-01](../features/F03-01_workspace-ca-nhan-tao-to-chuc-va-chuyen-ngu-canh/technical-spec.md), [F03-03](../features/F03-03_quan-ly-membership-rbac-va-lifecycle/technical-spec.md), [F03-04](../features/F03-04_acl-tai-lieu-va-kiem-soat-quyen-chia-se/technical-spec.md), [F04-01](../features/F04-01_tong-quan-cong-viec-ky-theo-workspace-va-hop-thu-ky/technical-spec.md), [F04-02](../features/F04-02_hoat-dong-gan-day-va-thao-tac-nhanh/technical-spec.md), [F05-02](../features/F05-02_danh-sach-tim-kiem-va-to-chuc-tai-lieu/technical-spec.md), [F05-03](../features/F05-03_xem-truoc-va-tai-xuong-phien-ban-cu-the/technical-spec.md), [F05-05](../features/F05-05_chia-se-noi-bo-quyen-truy-cap-va-luu-tru/technical-spec.md), [F06-05](../features/F06-05_danh-sach-va-chi-tiet-envelope/technical-spec.md), [F17-01](../features/F17-01_kho-hop-dong-hoan-tat-va-metadata/technical-spec.md), [F17-06](../features/F17-06_agreement-sets-smart-filters-va-quyen-chia-se-theo-pham-vi/technical-spec.md)

**Business workflow:**

| WF-28 | Dashboard, quyền truy cập và tìm kiếm / M03,M04,M05,M17 | MEMBER/chủ tài liệu | Chọn workspace → list scope → tìm/lọc → mở hoặc share/archive theo quyền → timeline | Không rò rỉ row count/metadata; thu hồi ACL và membership ngay tại backend (BR-03,BR-04,BR-25) |

For transition/state guard, trust boundary and durable consistency see [state design](../system/states.md), [architecture](../system/architecture-detail.md), [canonical business rules](../system/business-rules.md). Do not assume physical API or enum yet.

## D04 related UI (proposed)
- [S06 Workspace overview](../screens/S06_workspace-overview/spec.md) — /w/:workspaceId
- [S07 Hộp thư ký](../screens/S07_hop-thu-ky/spec.md) — /w/:workspaceId/inbox
- [S10 Tổ chức & thành viên](../screens/S10_to-chuc-thanh-vien/spec.md) — /w/:workspaceId/settings/org
- [S11 Kho tài liệu](../screens/S11_kho-tai-lieu/spec.md) — /w/:workspaceId/documents
- [S12 Chi tiết Document](../screens/S12_chi-tiet-document/spec.md) — /w/:workspaceId/documents/:documentId
- [S14 Envelope list](../screens/S14_envelope-list/spec.md) — /w/:workspaceId/envelopes
- [S19 Envelope detail](../screens/S19_envelope-detail/spec.md) — /w/:workspaceId/envelopes/:envelopeId
- [S31 Agreement inventory/detail](../screens/S31_agreement-inventory-detail/spec.md) — /w/:workspaceId/agreements
- [S62 Import/party/hierarchy/sets](../screens/S62_import-party-hierarchy-sets/spec.md) — /w/:workspaceId/agreements/organization
Backend is authoritative; UI labels follow state guard; no direct key action or AI sensitive action.

## Incremental access and display
S02a selects allowed context only; S02b manages membership, revoke blocks new requests. S03 private owner ACL from first upload and F03-04 grant/revoke, ACL before list/count/search/snippet/download; S04 separately scoped assigned envelope access, no sender repository for recipient. F05-05 reuses same ACL for archive/restore, archive is not revoke. Dashboard and own-assignment inbox wait until live scoped list/filter API (count and drilldown same predicate); don't derive from sender list or inactive tenant cache. S08 repeat exact-version RAG ACL and stale-request suppression. Each slice tests supported subset; future integration checks not marked PASS early.
