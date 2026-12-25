# F07-06 — Trường prefill/read-only, custom field library

<!-- BEGIN FEATURE CONTEXT -->
Rank 60 · M07 Document Editor · P1 · Slice S09 · [LOGICAL](../../system/implementation-status.md#design-readiness)

- Phụ thuộc F07-02, F07-03, F07-05, F08-02 · [gate](../../system/vertical-slices.md) P09 · [support](../../system/dependency-graph.md) —
- [BR](../../system/business-rules.md) BR-07, BR-12, BR-31, BR-33 · [Security](../../system/security-invariants.md) SEC-02, SEC-03, SEC-04, SEC-10 · [quyền](../../system/permissions.md) · [WF-07](../../flows/WF-07_recipient-field-m06-m07.md), [WF-24](../../flows/WF-24_template-m08-m07.md)
- [Mô hình logic](../../system/domain-model.md#logical-erd) · BE dự kiến apps/api/src/modules/envelope/editor/. Chưa mở DDL, HTTP mới hoặc code cho toàn feature.
<!-- END FEATURE CONTEXT -->

## Quyết định nghiệp vụ

- Chủ thể và quyền: Sender có env.edit và quyền dùng preset, chỉ người có quyền quản lý mới phát hành preset dùng chung.
- Lệnh và dữ liệu: M07 · `applyFieldPreset` nhận revision preset, field đích và giá trị được phép điền trước, trả cấu hình nháp.
- Chuyển trạng thái: CAS definition trước freeze. Khóa prefill theo policy, chỉ mang cấu hình cho lần tái dùng sau, không sao chép PII.
- Từ chối: Preset đã retire, thuộc workspace khác hoặc sai kiểu không được áp dụng. M10 chặn ghi đè giá trị đã khóa.
- Cần chốt: Danh sách nguồn prefill hợp lệ và thuộc tính được chuyển sang preset chung.

## Kịch bản nghiệp vụ

- Phase: P1 sender prefill; P2 shared presets/versioned custom fields. Actor: SENDER/ORG_ADMIN.
- Main: chọn field template, default/prefill từ explicit typed input hoặc known profile/template values; prefill trước freeze, khóa quyền edit, lưu field preset không chứa signer PII; alt nhập trống; exc type mismatch, preset version retired, missing permissions.
- Perm/security: field.preset.manage/use and env.edit; preset revision scoped workspace, required validation tại send/fill; không tự đọc CRM hoặc AI ghi; no overwrite recipient value after consent.
- Dependencies: F07-02, F07-03, F07-05, F08-02. Screen: S17, S21, S42. Workflow: WF-07, WF-24.


- Source: DS-TABREF, DS-TABS.

## Stable acceptance criteria
| AC ID | Kết quả cần quan sát | Phạm vi |
|---|---|---|
| AC-F07-06-01 | recipient không đổi prefill locked qua API; preset không sao chép data A vào B; change after send phải F06-08; role reuse pinned version. | P1 proposed |

## Backend logical implementation (activation-gated)

- **Lệnh:** sender env.edit cấu hình explicit prefill/default values từ manual typed input hoặc source trusted profile/template values trước freeze; orgAdmin field.preset.manage phát revision preset shared allowlisted. Input preset ID+revision, field type/config/default policy; check workspace and access, incompatible types reject, retire preset blocks new use.
- **Durable/guard:** existing draft definitions carry prefill value and edit policy (recipient read-only); reusable preset logical entity chỉ P2 có actual shared use, template clone pins config revision. Không copy signer-specific PII, secret, old values; default from profile resolves only current authorized actor/source. CAS save; F06-04 validates required and lock; post-send update only via correction F06-08, recipient forged value rejected even API.
- **Test / AC-F07-06-01:** locked prefill API overwrite deny; template A preset no value leakage to B; version retired stale use deny; update v2 does not modify pinned clone; no default without explicit allowed source. [Vendor tab concept](https://developers.docusign.com/docs/esign-rest-api/esign101/concepts/tabs/).

## Giao diện

<!-- BEGIN SCREEN CONTEXT -->
| Màn hình | Route | Operation thuộc vùng | Thiết kế |
| --- | --- | --- | --- |
| [Screen S17 · Field editor](../../screens/S17_field-editor/spec.md) | /w/:workspaceId/envelopes/:envelopeId/edit/fields | Chưa mở | NOT_DESIGNED |
| [Screen S21 · Template editor](../../screens/S21_template-editor/spec.md) | /w/:workspaceId/templates/:templateId/versions/:templateVersionId/edit | Chưa mở | NOT_DESIGNED |
| [Screen S42 · Field rules](../../screens/S42_field-rules/spec.md) | /w/:workspaceId/envelopes/:envelopeId/field-rules | Chưa mở | NOT_DESIGNED |
<!-- END SCREEN CONTEXT -->

## Ca kiểm thử

### Kiểm chứng theo tình huống

TC-F07-06-01 → AC-F07-06-01 · NOT_RUN. Tạo nháp A với mã riêng và nháp B từ cùng preset. Kiểm API không có mã A trong B. Thử ghi đè prefill A sau freeze, đối chiếu DB giữ nguyên giá trị.
