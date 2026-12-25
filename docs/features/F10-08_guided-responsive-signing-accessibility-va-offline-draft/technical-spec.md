# F10-08 — Guided/responsive signing, accessibility và offline draft

<!-- BEGIN FEATURE CONTEXT -->
Rank 66 · M10 Signing Portal · P1 · Slice S09 · [LOGICAL](../../system/implementation-status.md#design-readiness)

- Phụ thuộc F07-04, F07-05, F10-02, F10-03 · [gate](../../system/vertical-slices.md) P09 · [support](../../system/dependency-graph.md) —
- [BR](../../system/business-rules.md) BR-09, BR-10, BR-41 · [Security](../../system/security-invariants.md) SEC-01, SEC-02, SEC-04, SEC-05, SEC-10, SEC-11 · [quyền](../../system/permissions.md) · [WF-09](../../flows/WF-09_ky-mot-nguoi-m09m12.md), [WF-12](../../flows/WF-12_nguoi-nhan-ben-ngoai-m10-m11.md)
- [Mô hình logic](../../system/domain-model.md#logical-erd) · BE dự kiến apps/api/src/modules/signing/portal/. Chưa mở DDL, HTTP mới hoặc code cho toàn feature.
<!-- END FEATURE CONTEXT -->

## Quyết định nghiệp vụ

- Chủ thể và quyền: Signer dùng bàn phím hoặc mobile trên field có quyền.
- Lệnh và dữ liệu: M10 · guideNextField(visibleAssignments, page) → vị trí focus từ dữ liệu F10-02, P1 chỉ UI.
- Chuyển trạng thái: Chuyển focus theo thứ tự, online mới nộp và kiểm lại preview. Offline draft chỉ xét P2.
- Từ chối: Mất mạng khi confirm không báo ký xong. Không lưu PDF hoặc proof mặc định.
- Cần chốt: Danh sách giá trị được lưu tạm nếu người dùng opt-in P2.

## Kịch bản nghiệp vụ

- Phase: P1 responsive browser, accessible keyboard, step-to-next-field; P2 PWA draft save offline only; native apps/offline cryptographic signing P3 research, no promise.
- Actor: RECIPIENT/SENDER. Main: mobile layout form sheet next required field, PDF byte preview with page refs, keyboard navigation/labels/contrast, local disconnected draft inputs opt-in safe storage then online revalidate scope/current preview; alt desktop; exc offline during auth/completion, stale snapshot → reject draft sync/review again.
- Perm/security: no cache of restricted PDF/secrets by default, no offline signature, online account+fresh MFA+cert status+digest required. Responsive form is input view not signed bytes; prevent mismatch.
- Dependencies: F10-02, F10-03, F07-05, F07-04. Screen: S17, S23, S24. Workflow: WF-09, WF-12.


- Source: DS-E (responsive signing, mobile, accessibility, offline).

## Stable acceptance criteria
| AC ID | Kết quả cần quan sát | Phạm vi |
|---|---|---|
| AC-F10-08-01 | keyboard completes fields; mobile/read order preserves document reference; offline cannot authorize/commit signature; sync stale input invalidates consent. | P1 proposed |

## Backend logical implementation (activation-gated)

- **P1 UI-only:** responsive guided field order and keyboard use existing F10-02 field definitions, visible authorized ordered item/page references, not a distinct BE endpoint or signature workflow. Server validates input and visible byte/digest version exactly independent of layout. Mobile form view ≠ signed content; focus/labels/read order via manual acceptance B4.
- **P2 gated offline draft:** no offline signature/consent/approval/key or offline account authority. Opt-in only allowed non-sensitive field inputs; don't persist restricted PDF/tokens/keys by default; no cross-session storage. On reconnect reauthenticate account/exact assignment and live preview/base revision; use existing value-save CAS and recompute rule/required validation. Stale snapshot rejects draft sync, show explicit conflict/new review; local draft no durable server history unless existing save succeeded. Retention/revoke policy tested before offline use.
- **Test / AC-F10-08-01:** BE synthetic stale/unauthorized reconnect denied, no offline authorization/commit path; manual B4 keyboard/read order/mobile field-to-document references match; no unnecessary API for presentation.

## Giao diện

<!-- BEGIN SCREEN CONTEXT -->
| Màn hình | Route | Operation thuộc vùng | Thiết kế |
| --- | --- | --- | --- |
| [Screen S17 · Field editor](../../screens/S17_field-editor/spec.md) | /w/:workspaceId/envelopes/:envelopeId/edit/fields | Chưa mở | NOT_DESIGNED |
| [Screen S23 · Signing/approval portal](../../screens/S23_signing-approval-portal/spec.md) | /sign/:assignmentId/review | Chưa mở | NOT_DESIGNED |
| [Screen S24 · Confirm intent & authorization](../../screens/S24_confirm-intent-authorization/spec.md) | /sign/:assignmentId/confirm | Chưa mở | NOT_DESIGNED |
<!-- END SCREEN CONTEXT -->

## Ca kiểm thử

### Kiểm thử theo quyết định · NOT_RUN

TC-F10-08-01 → AC-F10-08-01 · fixture tổng hợp. Đi hết form bằng Tab rồi ngắt mạng trước xác nhận. Kiểm tay focus đúng field, DB không phát grant hoặc chữ ký.
