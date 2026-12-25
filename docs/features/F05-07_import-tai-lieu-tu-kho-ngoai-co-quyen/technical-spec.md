# F05-07 — Import tài liệu từ kho ngoài có quyền

<!-- BEGIN FEATURE CONTEXT -->
Rank 139 · M05 Document Management · P3 · Slice S09 · [LOGICAL](../../system/implementation-status.md#design-readiness)

- Phụ thuộc F03-04, F05-01, F05-06, F06-01 · [gate](../../system/vertical-slices.md) P09 · [support](../../system/dependency-graph.md) —
- [BR](../../system/business-rules.md) BR-03, BR-05, BR-25, BR-38 · [Security](../../system/security-invariants.md) SEC-02, SEC-03, SEC-10, SEC-13 · [quyền](../../system/permissions.md) · [WF-29](../../flows/WF-29_import-normalize.md), [WF-36](../../flows/WF-36_external-adapter.md)
- [Mô hình logic](../../system/domain-model.md#logical-erd) · BE dự kiến apps/api/src/modules/documents/. Chưa mở DDL, HTTP mới hoặc code cho toàn feature.
<!-- END FEATURE CONTEXT -->

## Quyết định nghiệp vụ

- Chủ thể và quyền: Thành viên được đọc đúng file qua connector và có quyền tạo document đích.
- Lệnh và dữ liệu: M05 · `importSourceSnapshot` nhận identity nguồn, file và version đã chọn, trả DocumentVersion riêng sau validation M05.
- Chuyển trạng thái: Đọc có điều kiện ngoài transaction, đối chiếu version và digest, kiểm lại quyền rồi lưu bản sao. Link ngoài không đi vào snapshot gửi.
- Từ chối: Nguồn không pin được hoặc thay giữa chừng thì dừng để chọn lại. Credential bị revoke không làm mất bản sao trước.
- Cần chốt: Khả năng khóa version của từng adapter và quyền truy cập tối thiểu, trước tiên chỉ mock P3.

## Kịch bản nghiệp vụ

- Phase: P3 adapter khung và mock, provider không cam kết. Actor: MEMBER/SENDER chọn file được cấp phép.
- Main: chọn connector authorized, browse/file picker, xác nhận snapshot import và source version, copy qua validation F05-06; alt upload thủ công; exc authorization expired, source removed/version changed, size/type mismatch.
- Perm/security: integration.read scope file selected, token lưu secret store; không truy cập toàn drive vô cớ, không link trực tiếp mutable cloud source vào envelope frozen; không ingest sang AI nếu provider/data policy chưa duyệt.
- Dependencies: F05-01, F05-06, F03-04, F06-01. Screen: S11, S15. Workflow: WF-29, WF-36.


- Source: DS-E (cloud storage integration).

## Stable acceptance criteria
| AC ID | Kết quả cần quan sát | Phạm vi |
|---|---|---|
| AC-F05-07-01 | nhập snapshot độc lập; source v2 thay đổi không đổi frozen v1; token revoke fail import nhưng artifact hợp lệ trước đó nguyên; mock connector test không gọi provider thật. | P3 proposed |

## Backend logical implementation (activation-gated)

1. **Select external snapshot.** P3 approved provider adapter or fixture only, active same-tenant member with connector/file-read permission and document.create picks authorized single source item/version. Resolve grant scope and allowlisted provider endpoints from server configuration; no arbitrary URL/drive scan. Stale/expired grant, path or version mismatch deny/fail safely; secret refs outside DB.
2. **Copy/verify/commit.** Read exact source version with bounded size/type/time, avoid provider network within transaction. Verify provider version token/etag if reliable and downloaded digest; if provider cannot pin/detect concurrent change, reject or require re-confirmation; never treat mutable cloud URL as immutable document. Stage bytes through F05-06 validation; final owner commit rechecks current actor/document scope and applicable connector grant before publish. Keep minimum sanitized provenance source version/time and local digest, not credentials. No automatic send or AI egress.
3. **Data/edge.** Reuse provider config/approved secret refs and local document version; no synced mirror, provider-specific service or poller before proof. Manual upload fallback. Connector revoke blocks new copies, does not change already-valid local snapshot or signed evidence. Retry/unknown upload uses existing staged publication fence.
4. **AC-F05-07-01 fixture (NOT_RUN).** Synthetic provider gives v1 then v2; local frozen v1 unaffected; change mid-copy, revoked token, wrong tenant and oversized source rejected; mock adapter tests no real external calls/provider parity.
Product reference: [DocuSign external document sources](https://developers.docusign.com/docs/esign-rest-api/esign101/concepts/documents/).

## Giao diện

<!-- BEGIN SCREEN CONTEXT -->
| Màn hình | Route | Operation thuộc vùng | Thiết kế |
| --- | --- | --- | --- |
| [Screen S11 · Kho tài liệu](../../screens/S11_kho-tai-lieu/spec.md) | /w/:workspaceId/documents | Chưa mở | NOT_DESIGNED |
| [Screen S15 · New/draft step Files](../../screens/S15_new-draft-step-files/spec.md) | /w/:workspaceId/envelopes/:envelopeId/edit/files | Chưa mở | NOT_DESIGNED |
<!-- END SCREEN CONTEXT -->

## Ca kiểm thử

### Kiểm chứng theo tình huống

TC-F05-07-01 → AC-F05-07-01 · NOT_RUN. Dùng mock connector chọn v1, đổi ETag trước khi tải. Kiểm không có version mới. Nhập thành công ở ETag ổn định rồi thay nguồn và revoke. Đối chiếu digest bản sao còn nguyên, lần nhập tiếp theo bị chặn.
