# F10-04 — Kết quả và tải bản cuối

<!-- BEGIN FEATURE CONTEXT -->
Rank 36 · M10 Signing Portal · P0 · Slice S06 · [DETAILED](../../system/implementation-status.md#design-readiness)

- Phụ thuộc F09-04, F13-01 · [gate](../../system/vertical-slices.md) P06 · [support](../../system/dependency-graph.md) evidence_commit_subset
- [BR](../../system/business-rules.md) BR-09, BR-14, BR10-04 · [Security](../../system/security-invariants.md) SEC-01, SEC-02, SEC-04, SEC-05, SEC-10, SEC-11, SEC-07, SEC-08 · [quyền](../../system/permissions.md) · [WF-16](../../flows/WF-16_hoan-tat-envelope-m09-m12-m14-m18.md)
- [Mô hình logic](../../system/domain-model.md#logical-erd) · BE dự kiến apps/api/src/modules/signing/portal/. Chưa mở DDL, HTTP mới hoặc code cho toàn feature.
<!-- END FEATURE CONTEXT -->

## Quyết định nghiệp vụ

- Chủ thể và quyền: Người còn quyền đọc kết quả đúng assignment/item sau xác thực lại, hoặc sender có scope.
- Lệnh và dữ liệu: M10 · readFinalReceipt(envelope, item, subject) → tiến độ hoặc receipt chỉ đọc trỏ hash cuối.
- Chuyển trạng thái: Chỉ COMPLETED và manifest đúng mới cấp đọc bản cuối. Kiểm lại quyền, TTL và digest khi tải.
- Từ chối: Không hồi sinh invite, không thay thế bằng candidate nếu bản cuối mất.
- Cần chốt: TTL receipt và điều kiện cấp lại sau khi kết thúc.

## Kịch bản nghiệp vụ

M10. Value: phân biệt ký cá nhân & all complete. Actor Recipient/Approver/Sender; pre scoped session. Main: hiện status và progress; nếu COMPLETED tải final artifact/evidence authorized; nếu SIGNED còn người khác chờ thì ghi partial; terminal decline/cancel/expire hiển thị đúng. Alt reauth để tải; independent verify file. Exception expired session/ACL revoked/artifact unavailable không trả bản khác. Post readonly. Rules BR10-04. Perm recipient.read/download scoped. Security authenticated stream/signed short link. Dep F09-04/F13-01 và receipt tối thiểu của F14-02. Screen Completion, Envelope detail.

## Stable acceptance criteria
| AC ID | Kết quả cần quan sát | Phạm vi |
|---|---|---|
| AC-F10-04-01 | A SIGNED khi B chờ không hiện all signed; final hash khớp manifest; guest khác không tải. | P0 slice; phase expanded AC review |

## Logical implementation context

### Intent and acceptance linkage
- Capability: Show personal action result and retrieve final artifact/evidence.

### Decision logic and guard
Validate live scoped participant or sender permission and exact envelope/item. COMPLETED means required committed actions and confirmed final artifact; A signed while B waiting is not final. Revoked/expired access refuses. If still entitled at completion, the recipient may obtain a newly authorized, scoped terminal **read-only** receipt after logging into the same verified account. Prior invite/action grant is never revived. Explicit revocation remains denied.

### Request, state and data flow
1. Resolve actor, authoritative resource version/state, permission and scope from server; validate inputs and relevant current policy (not UI authority).
2. Read only immutable committed head and matching manifest/digest; use scoped authorized download under policy and recheck current readonly entitlement and receipt/session TTL. Completion notification offers only a fresh authenticated entry to reauthorize final read for that exact assignment/item; possession alone grants no content and no signing authority. No fallback to unsafely newer/different bytes or publish candidate.
3. Show pending/partial/completed/declined/canceled/expired accurately; only final link at true completion; allow independent verify supplied PDF, no guarantee of legal trust.
4. Failure path must not publish a transition or expose forbidden resource facts; show bounded safe result. Evaluate stale inputs explicitly. Verify exact state/effect inside relevant owner boundary.

### Failure/edge verification and user story
A signed B pending UI not all complete; final download matches manifest hash; guest other assignment denied; corrupt/missing artifact not substituted; terminal reason preserved. A consumes invite and signs, logs out while B is pending; after B completes A can authenticate and obtain readonly final access if still entitled, but revoked A/C/old invite denied. Cancel/decline/expire never resurrects action authority.


## Slice S06 activation and implementation sequence (proposed, NOT_RUN)
**Gate:** P06; **AC:** AC-F10-04-01. No implementation until prerequisite minimum capabilities and mandatory PoC evidence.

| Task | Target / observable result | Verification |
|---|---|---|
| F10-04-A | Inspect actual source, current scope/permissions, compare dependencies; record P06 proof and selected logical design. | Reconciled plan/paths, no future physical contracts. |
| F10-04-B | Show personal action result and retrieve final artifact/evidence. Freeze only needed current-slice contracts and add owner guard/command. | Real positive and denial/validation test per technical spec. |
| F10-04-C | Implement transaction/state transitions and relevant integrations; validate fault/retry/revocation behavior without speculative infrastructure. | A signed B pending UI not all complete; final download matches manifest hash; guest other assignment denied; corrupt/missing artifact not substituted; terminal reason preserved. A consumes invite and signs, logs out while B is pending; after B completes A can authenticate and obtain readonly final access if still entitled, but revoked A/C/old invite denied. Cancel/decline/expire never resurrects action authority. |
| F10-04-D | Wire only applicable approved UI/real API or worker boundary; demonstrate expected state/errors and update docs from actual code. | AC-F10-04-01; actual integration and browser/technical evidence, no mock completion. |

## Giao diện

<!-- BEGIN SCREEN CONTEXT -->
| Màn hình | Route | Operation thuộc vùng | Thiết kế |
| --- | --- | --- | --- |
| [Screen S25 · Recipient result](../../screens/S25_recipient-result/spec.md) | /sign/:assignmentId/result | Chưa mở | NOT_DESIGNED |
| [Screen S19 · Envelope detail](../../screens/S19_envelope-detail/spec.md) | /w/:workspaceId/envelopes/:envelopeId | Chưa mở | NOT_DESIGNED |
<!-- END SCREEN CONTEXT -->

## Ca kiểm thử

### Kiểm thử theo quyết định · NOT_RUN

TC-F10-04-01 → AC-F10-04-01 · fixture tổng hợp. A đã SIGNED, B còn chờ. Gọi tải rồi kiểm không byte trả về. Khi đủ chữ ký so hash tải với manifest và thử lại sau thu quyền.
