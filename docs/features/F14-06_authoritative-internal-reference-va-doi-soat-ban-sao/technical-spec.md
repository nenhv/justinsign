# F14-06 — Authoritative internal reference và đối soát bản sao

<!-- BEGIN FEATURE CONTEXT -->
Rank 102 · M14 Evidence & Audit · P2 · Slice S09 · [LOGICAL](../../system/implementation-status.md#design-readiness)

- Phụ thuộc F03-07, F12-03, F13-01, F14-02, F14-03 · [gate](../../system/vertical-slices.md) P09 · [support](../../system/dependency-graph.md) —
- [BR](../../system/business-rules.md) BR-17, BR-38 · [Security](../../system/security-invariants.md) SEC-02, SEC-07, SEC-08, SEC-09, SEC-10, SEC-13 · [quyền](../../system/permissions.md) · [WF-35](../../flows/WF-35_report-export-archive-retention.md), [WF-17](../../flows/WF-17_xac-minh-pdf-m13.md)
- [Mô hình logic](../../system/domain-model.md#logical-erd) · BE dự kiến apps/api/src/modules/audit/. Chưa mở DDL, HTTP mới hoặc code cho toàn feature.
<!-- END FEATURE CONTEXT -->

## Quyết định nghiệp vụ

- Chủ thể và quyền: Custodian quản lý tham chiếu nội bộ. Người đối chiếu cần quyền đọc ref cụ thể.
- Lệnh và dữ liệu: M14 · compareRecordCopy(recordRef, suppliedFile) → đối chiếu digest trên đúng phiên bản.
- Chuyển trạng thái: Giữ một ref hiện hành cho artifact đã commit. Đổi người quản lý ghi lịch sử riêng, không sửa bytes.
- Từ chối: Thiếu anchor độc lập trả chưa đủ cơ sở, không mở tra cứu công khai bằng hash.
- Cần chốt: Nguồn xác thực ref khi có tranh chấp chuyển giao.

## Kịch bản nghiệp vụ

- Phase: P2. Actor: authorized records custodian, verifier with file if allowed. Main: mark current immutable final artifact reference and digest/version, controlled custody transfer via F03-07, report copies that match or differ; optional signed manifest/checkpoint once D02 selected trust design, alt reference read-only. Exc disputed current ref, missing baseline, outdated receipt, unsupported status.
- Perm/security: unique internal record reference not legal exclusive title/negotiable instrument; no claim cannot copy bytes or tamper-proof against admin rewriting all anchors; manifest signature separate from signer signature; preserve recipient original evidence.
- Dependencies: F03-07, F12-03, F13-01, F14-02, F14-03. Screen: S29, S44, S28. Workflow: WF-35, WF-17.


- Source: DS-E (authoritative copy), regulated eOriginal/eVault not supported.

## Stable acceptance criteria
| AC ID | Kết quả cần quan sát | Phạm vi |
|---|---|---|
| AC-F14-06-01 | wrong file digest mismatch, original matches trusted reference; transfer metadata doesn't invalidate PDF; no public disclosure through hash enumeration; missing independent trusted anchor yields inconclusive. | P2 proposed |

## Backend logical implementation (activation-gated)

**P2; activation-gated; NOT_RUN.** Internal named reference to final immutable artifact, not legally exclusive copy/negotiable title/eVault. No blockchain, no copying prohibition or claim tamper-proof against admin who rewrites all anchors.

- **Commands:** assigned records custodian creates or reads authoritative reference for exact final artifact already committed/verified by F12-03/F13-01/F14-02; derive whole-file SHA256, version/revision, scope, manifest/evidence reference and policy from server; validate no disputed competing current reference. Unique active internal reference per authorized record; compare expected revision and CAS under owner lock, append creation/change/custody audit with reason, keep superseded historical references/version/linkage. F03-07 custody transfer changes metadata only under its ownership guard; never modify PDF bytes, signer certificate/identity/authorization or imply transfer of private key/legal title. No silent replacing baseline after discrepancy or missing original.
- **Compare:** authorized account or verifier with supplied bytes and independently supplied trusted reference computes exact digest/length locally and compares to selected reference; validate trust/anchor provenance first. No public existence/search/lookup by hash or arbitrary reference ID; scope checked before read/share, external verification only supplied reference+file. Separate DIGEST_MATCH/MISMATCH from signature/trust/time evaluation; digest-match not legal force or proof of sole copy. If baseline absent, untrusted, stale/disputed, anchor/seal unknown, output inconclusive and reason; optional platform-signed manifest/checkpoint separate from signer signature only after selected independent proof. Preserve immutable original evidence and audit discrepancies; reference updates require fresh authorized action, not repair.
- **Minimum data:** one logical current reference attached to existing finalized record with revision/history via audit/immutable manifest where sufficient; no separate vault, duplicate blob, ledger or legal custody system. No new physical schema until specific activation proof.
- **AC-F14-06-01 proof:** original with independent pinned trusted ref matches, byte-modified wrong file mismatches; absent/untrusted ref gives inconclusive even if bundled hashes self-consistent. Concurrent reference/CAS changes or dispute cannot overwrite prior immutable evidence; custody transfer leaves PDF hash and independent signature verdict unchanged; unauthorized ref/hash enumeration returns safe denial without existence metadata. No legal/regulated authoritative-copy claim.

## Giao diện

<!-- BEGIN SCREEN CONTEXT -->
| Màn hình | Route | Operation thuộc vùng | Thiết kế |
| --- | --- | --- | --- |
| [Screen S29 · Evidence & audit](../../screens/S29_evidence-audit/spec.md) | /w/:workspaceId/envelopes/:envelopeId/evidence | Chưa mở | NOT_DESIGNED |
| [Screen S44 · Retention, trust & workspace policy](../../screens/S44_retention-trust-workspace-policy/spec.md) | /w/:workspaceId/settings/policies | Chưa mở | NOT_DESIGNED |
| [Screen S28 · Verification report](../../screens/S28_verification-report/spec.md) | /verify/:verificationId | Chưa mở | NOT_DESIGNED |
<!-- END SCREEN CONTEXT -->

## Ca kiểm thử

### Kiểm thử theo quyết định · NOT_RUN

TC-F14-06-01 → AC-F14-06-01 · fixture tổng hợp. Chuyển quản lý A sang B, so file gốc và file sửa với baseline tin cậy. Kiểm một match, một mismatch và hash PDF gốc không đổi.
