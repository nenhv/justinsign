# WF-19 — AI trước ký / M15,M16

> D05: business workflow retained. Future physical API/table names, if shown, are historical examples; freeze contracts only at slice activation.

**Feature links:** [F05-04](../features/F05-04_them-phien-ban-va-lich-su-thay-doi/technical-spec.md), [F15-01](../features/F15-01_trich-van-ban-pdf-theo-trang/technical-spec.md), [F15-02](../features/F15-02_ocr-du-phong/technical-spec.md), [F15-03](../features/F15-03_tom-tat-phan-loai-trich-xuat-co-xac-nhan/technical-spec.md), [F15-04](../features/F15-04_so-sanh-noi-dung-giua-hai-phien-ban/technical-spec.md), [F16-01](../features/F16-01_hoi-dap-theo-mot-tai-lieu/technical-spec.md)

## Business workflow — S08 native PDF (P0)
**Trigger:** MEMBER/SENDER selects a single version in S12 (S30 reuses same panel); exact document read plus operation-specific AI privilege, workspace opt-in and approved deployment data profile.
1. Core resolves authenticated principal, tenant via membership, document ACL and selected immutable version object; confirms whole bytes SHA-256/limits (native VN PDF 1–10 pages ≤10 MiB). Deny before any source read if authorization/policy absent.
2. Broker issues bounded scoped work; parser sandbox reads exact bytes only, preserves 1-based physical page and mapped normalized spans. Build exact-source logical chunk set (in-memory by default), publish complete scoped metadata/coverage atomically if retained; no persistent index required. No OCR in S08, no rewrite PDF.
3. Summary/extraction or one-document Q&A ranks only authorized exact-scope chunks. Local model receives minimal untrusted text/question with server cite IDs, no keys, tools or external actions. Buffer entire response; only job progress/status visible while working.
4. Validate shape, claims, citation IDs/page/spans; recheck live ACL, policy/version before publish and every read/citation. Missing or conflicting evidence returns insufficient/conflict; never claim absence from partial extraction.
5. Authorized human with separate review capability may append M15 ReviewDecision preserving original candidate/source, reviewer/time and override/reason; no AgreementRecord/obligation/reminder in S08. Re-run creates independent analysis, never overwrites reviewed history. F17 later imports only explicit eligible confirmed facts.
6. New version selection requires new exact derivative scope; prior owner result only explicit historical mode if still authorized. Revocation/cancel drops late result, no cached access. No-store; no persistent browser result cache.
**Outcome:** read-only analysis with provenance or explicit unavailable/partial/unsupported state. PDF hash/signing/ACL unchanged; signing works independently for otherwise valid document. OCR F15-02 P1 and compare F15-04 P2 not S08 requirements.
**Evidence:** P08 / PG-AI-01..14 / relevant AI-N tests, old/new versions and unauthorized actor denial; no model test claimed.

For transition/state guard, trust boundary and durable consistency see [state design](../system/states.md), [architecture](../system/architecture-detail.md), [canonical business rules](../system/business-rules.md). Do not assume physical API or enum yet.

## D04 related UI (proposed)
- [S11 Kho tài liệu](../screens/S11_kho-tai-lieu/spec.md) — /w/:workspaceId/documents
- [S12 Chi tiết Document](../screens/S12_chi-tiet-document/spec.md) — /w/:workspaceId/documents/:documentId
- [S13 So sánh phiên bản](../screens/S13_so-sanh-phien-ban/spec.md) — /w/:workspaceId/documents/:documentId/compare
- [S23 Signing/approval portal](../screens/S23_signing-approval-portal/spec.md) — /sign/:assignmentId/review
- [S30 AI assistant](../screens/S30_ai-assistant/spec.md) — /w/:workspaceId/ai
Backend is authoritative; UI labels follow state guard; no direct key action or AI sensitive action.


See [AI scope, policy and evaluation](../system/ai-rag.md).
