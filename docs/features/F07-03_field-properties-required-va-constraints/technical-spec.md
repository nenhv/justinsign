# F07-03 — Field properties, required và constraints

<!-- BEGIN FEATURE CONTEXT -->
Rank 16 · M07 Document Editor · P0 · Slice S04 · [DETAILED](../../system/implementation-status.md#design-readiness)

- Phụ thuộc F07-02 · [gate](../../system/vertical-slices.md) P04 · [support](../../system/dependency-graph.md) —
- [BR](../../system/business-rules.md) BR-07, BR07-01, BR07-02, BR06-02 · [Security](../../system/security-invariants.md) SEC-02, SEC-03, SEC-04, SEC-10 · [quyền](../../system/permissions.md) · [WF-07](../../flows/WF-07_recipient-field-m06-m07.md)
- [Mô hình logic](../../system/domain-model.md#logical-erd) · BE dự kiến apps/api/src/modules/envelope/editor/. Chưa mở DDL, HTTP mới hoặc code cho toàn feature.
<!-- END FEATURE CONTEXT -->

## Quyết định nghiệp vụ

- Chủ thể và quyền: Editor có ENV_EDIT trên nháp hoặc TMP_EDIT khi kích hoạt mẫu. Chỉ recipient hợp lệ được điền giá trị của mình ở M10.
- Lệnh và dữ liệu: M07 · `configureField` nhận field ID, label, required, default, giới hạn typed và expected revision, trả định nghĩa chuẩn hóa.
- Chuyển trạng thái: Kiểm tổ hợp loại và thuộc tính tại server rồi CAS nháp. Đổi kiểu phải gỡ default không tương thích và làm cũ preview. M10 kiểm lại khi hoàn tất.
- Từ chối: Từ chối cấu hình không hỗ trợ, HTML thực thi, regex tùy ý và default tự gán chữ ký.
- Cần chốt: Quy ước ngày không có giờ, timezone hiển thị và độ dài text Unicode.

## Kịch bản nghiệp vụ

**Phạm vi** · Required và geometry/type validation P0; nâng cao constraint SHOULD.

- Mô tả/giá trị: Định nghĩa trường phải điền, label, validation, đảm bảo nghiệp vụ rõ.
- Actor/quyền: MEMBER/SENDER ENV_EDIT hoặc TMP_EDIT. Pre: draft có field.
- Main: chọn field → chỉnh label, recipient, required flag, type-compatible constraint (text length, checkbox boolean, date format, default text nếu phù hợp) → preview label/required. Alt: reset property; read-only prefilled text SHOULD, dropdown nâng cao COULD. Exception: default/type mismatch, required signer field thiếu, expression không hỗ trợ; error tại field và tổng hợp preflight.
- Post: normalized configuration saved; không thay người ký nhập giá trị hoặc ký; client và server dùng cùng ruleset.
- Rules BR06-02, BR07-01/02; security: không cho HTML/script, cấm regex tùy ý gây ReDoS trong MVP, required validate server khi completion.
- Dep F07-02, M10 field completion. field properties.

## Stable acceptance criteria
| AC ID | Kết quả cần quan sát | Phạm vi |
|---|---|---|
| AC-F07-03-01 | required label hiện đúng portal; bỏ trống required field chặn hoàn thành; invalid input rejected server-side; date timezone rõ; signature must be thực hiện ở signing flow. | P0 slice; phase expanded AC review |

## Logical implementation context

### Intent and acceptance linkage
- Capability: Edit a draft field type-specific properties and required constraints.

### Decision logic and guard
Check expected draft revision and owned field/recipient. Validate label/type/required/default constraints on server; only supported bounded types/values; no arbitrary executable expression. Required signer field consistency part of preflight.

### Request, state and data flow
1. Resolve actor, authoritative resource version/state, permission and scope from server; validate inputs and relevant current policy (not UI authority).
2. Normalize properties and update draft revision atomically; if type changes drop incompatible defaults rather than misrepresent user input; preview invalidated, no FieldValue or signature created by sender.
3. Inspector only allowed controls for current type; errors inline + preflight summary; unsupported dropdown/conditional logic deferred.
4. Failure path must not publish a transition or expose forbidden resource facts; show bounded safe result. Evaluate stale inputs explicitly. Verify exact state/effect inside relevant owner boundary.

### Failure/edge verification and user story
Set required text limit and invalid default -> reject; change type resets incompatible config with clear indication; required missing signer field blocks preflight; no execution of label text.


## Slice S04 activation and implementation sequence (proposed, NOT_RUN)
**Gate:** P04; **AC:** AC-F07-03-01. No implementation until prerequisite minimum capabilities and mandatory PoC evidence.

| Task | Target / observable result | Verification |
|---|---|---|
| F07-03-A | Inspect actual source, current scope/permissions, compare dependencies; record P04 proof and selected logical design. | Reconciled plan/paths, no future physical contracts. |
| F07-03-B | Edit a draft field type-specific properties and required constraints. Freeze only needed current-slice contracts and add owner guard/command. | Real positive and denial/validation test per technical spec. |
| F07-03-C | Implement transaction/state transitions and relevant integrations; validate fault/retry/revocation behavior without speculative infrastructure. | Set required text limit and invalid default -> reject; change type resets incompatible config with clear indication; required missing signer field blocks preflight; no execution of label text. |
| F07-03-D | Wire only applicable approved UI/real API or worker boundary; demonstrate expected state/errors and update docs from actual code. | AC-F07-03-01; actual integration and browser/technical evidence, no mock completion. |

## Giao diện

<!-- BEGIN SCREEN CONTEXT -->
| Màn hình | Route | Operation thuộc vùng | Thiết kế |
| --- | --- | --- | --- |
| [Screen S17 · Field editor](../../screens/S17_field-editor/spec.md) | /w/:workspaceId/envelopes/:envelopeId/edit/fields | Chưa mở | NOT_DESIGNED |
<!-- END SCREEN CONTEXT -->

## Ca kiểm thử

### Kiểm chứng theo tình huống

TC-F07-03-01 → AC-F07-03-01 · NOT_RUN. Tạo field ngày required. Gửi default ngày không tồn tại, kiểm API từ chối và definition không đổi. Với cấu hình hợp lệ, kiểm tại M10 rằng bỏ trống giá trị chặn hoàn tất, DB không ghi hành động thành công.
