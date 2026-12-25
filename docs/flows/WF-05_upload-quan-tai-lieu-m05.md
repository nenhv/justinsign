# WF-05 — Upload quản tài liệu / M05

> D05: business workflow retained. Future physical API/table names, if shown, are historical examples; freeze contracts only at slice activation.

**Feature links:** [F03-04](../features/F03-04_acl-tai-lieu-va-kiem-soat-quyen-chia-se/technical-spec.md), [F05-01](../features/F05-01_tai-len-pdf-va-tao-documentversion-dau-tien/technical-spec.md), [F05-02](../features/F05-02_danh-sach-tim-kiem-va-to-chuc-tai-lieu/technical-spec.md), [F05-03](../features/F05-03_xem-truoc-va-tai-xuong-phien-ban-cu-the/technical-spec.md), [F05-04](../features/F05-04_them-phien-ban-va-lich-su-thay-doi/technical-spec.md)

**Business workflow:**

| WF-05 | Upload quản tài liệu / M05 | MEMBER có create | Chọn PDF → validate → persist version/digest → preview → thư viện | Lỗi file/storage, duplicate theo policy; upload version mới không đổi bản gửi. (BR-03,BR-05) |

## Execution sequence and verification (logical)

1. Authenticated workspace actor with live create permission uploads bounded PDF; server validates bytes/pages/magic, safe filename, unsupported/active content policy. Stage private artifact and compute hash/length, verify readback before visible DB publication.
2. Atomic Document + immutable source DocumentVersion v1 + current pointer + initial ACL/audit. Crash after staging leaves orphan, not listed. New version v2 repeats validation and CAS expected current pointer; v1 bytes retained. No sign or AI dependency.
3. Version detail/download authorized before metadata or file response. Workspace/ACL revoke denies next read; hash/URL not access proof. SEND later pins exact source version and independent item R0; signing never mutates document's source pointer. Unsafe/pre-signed inputs have signing preflight restrictions, independent verifier separately accepts supported signed PDF.
4. P03: denied wrong-tenant list/download, bad file, stage crash, concurrent versions and restored identical digest. NOT_RUN.

For transition/state guard, trust boundary and durable consistency see [state design](../system/states.md), [architecture](../system/architecture-detail.md), [canonical business rules](../system/business-rules.md). Do not assume physical API or enum yet.

## D04 related UI (proposed)
- [S11 Kho tài liệu](../screens/S11_kho-tai-lieu/spec.md) — /w/:workspaceId/documents
- [S12 Chi tiết Document](../screens/S12_chi-tiet-document/spec.md) — /w/:workspaceId/documents/:documentId
- [S15 New/draft step Files](../screens/S15_new-draft-step-files/spec.md) — /w/:workspaceId/envelopes/:envelopeId/edit/files
Backend is authoritative; UI labels follow state guard; no direct key action or AI sensitive action.
