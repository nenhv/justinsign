# F08-05 — Ghép nhiều template và tài liệu thành nháp

<!-- BEGIN FEATURE CONTEXT -->
Rank 95 · M08 Template Management · P2 · Slice S09 · [LOGICAL](../../system/implementation-status.md#design-readiness)

- Phụ thuộc F06-01, F06-02, F07-04, F08-02, F08-03 · [gate](../../system/vertical-slices.md) P09 · [support](../../system/dependency-graph.md) —
- [BR](../../system/business-rules.md) BR-24, BR-33 · [Security](../../system/security-invariants.md) SEC-02, SEC-03, SEC-04, SEC-10 · [quyền](../../system/permissions.md) · [WF-30](../../flows/WF-30_compose-template.md), [WF-24](../../flows/WF-24_template-m08-m07.md)
- [Mô hình logic](../../system/domain-model.md#logical-erd) · BE dự kiến apps/api/src/modules/template/. Chưa mở DDL, HTTP mới hoặc code cho toàn feature.
<!-- END FEATURE CONTEXT -->

## Quyết định nghiệp vụ

- Chủ thể và quyền: Sender có quyền dùng tất cả template version và tài liệu trong cùng workspace.
- Lệnh và dữ liệu: M08 · `previewTemplateMerge` nhận thứ tự item, mapping role theo ID nguồn và cấu hình field. Trả xung đột cùng provenance từng bản.
- Chuyển trạng thái: Sau xác nhận mapping rõ ràng và kiểm lại nguồn, gọi F08-03 tạo một nháp với ID mới và tham chiếu đã remap.
- Từ chối: Không hợp nhất theo tên role. Nếu vị trí trùng hoặc scope không tương thích chưa xử lý, không công bố nháp.
- Cần chốt: Chính sách ưu tiên cấu hình mặc định khi hai mẫu cùng gán một trường.

## Kịch bản nghiệp vụ

- Phase: P2. Actor: authorized SENDER.
- Main: select published template revisions and draft documents, map role keys qua explicit merge plan, namespace field IDs, set item order/prefill defaults, resolve role/order/geometry conflicts, preview → F08-03 tạo envelope mới. Alt single template; exc incompatible role/type, template stale/archived, missing ACL.
- Perm/security: original templates immutable, không tự merge theo tên/email trùng nếu không xác nhận, no prior signer values/hash/signature reuse; preflight validate whole assembled graph trước send.
- Dependencies: F08-02, F08-03, F06-01, F06-02, F07-04. Screen: S41, S20, S15. Workflow: WF-30, WF-24.


- Source: DS-COMPOSITE, DS-TEMPLATE.

## Stable acceptance criteria
| AC ID | Kết quả cần quan sát | Phạm vi |
|---|---|---|
| AC-F08-05-01 | 2 templates cùng role name không tự map sai; conflict explicit; artifacts preserve template revision provenance; cross-workspace template denied. | P2 proposed |

## Backend logical implementation (activation-gated)

- **Lệnh:** SENDER plans merge chosen immutable template versions and docs, each source accessible/nonarchived at use; explicit mapping source role IDs to new slot IDs, item order, conflict resolution for field positions/type/default, routing references. Duplicate role display names never auto-merge; reject unresolved collisions and incompatible roles, include source version digest in preview.
- **Durable/transaction:** transient merge proposal derived from versions, then explicit confirm/CAS and existing F08-03 instantiate owner transaction materializes one independent draft, namespaced new IDs and mapped references. Record minimal provenance by source revision; no new merge schema for each feature and no copy old signer/evidence; preflight whole graph and revalidate current ACL. If source changed/archived/revoked, stale conflict before draft publish.
- **Test / AC-F08-05-01:** templates with same role name remain unmapped until explicit choice; geometry conflict rejected; mixed-source provenance preserved; cross-workspace/archived denial; no source mutation. [Vendor composite templates](https://developers.docusign.com/docs/esign-rest-api/esign101/concepts/templates/composite/).

## Giao diện

<!-- BEGIN SCREEN CONTEXT -->
| Màn hình | Route | Operation thuộc vùng | Thiết kế |
| --- | --- | --- | --- |
| [Screen S41 · Template composition](../../screens/S41_template-composition/spec.md) | /w/:workspaceId/templates/compositions | Chưa mở | NOT_DESIGNED |
| [Screen S20 · Template list](../../screens/S20_template-list/spec.md) | /w/:workspaceId/templates | Chưa mở | NOT_DESIGNED |
| [Screen S15 · New/draft step Files](../../screens/S15_new-draft-step-files/spec.md) | /w/:workspaceId/envelopes/:envelopeId/edit/files | Chưa mở | NOT_DESIGNED |
<!-- END SCREEN CONTEXT -->

## Ca kiểm thử

### Kiểm chứng theo tình huống

TC-F08-05-01 → AC-F08-05-01 · NOT_RUN. Hai mẫu có slot cùng tên Đại diện nhưng role lần lượt là signer và viewer. So API preview không tự ghép, DB chưa tạo nháp. Map riêng và xác nhận, kiểm cả hai provenance đã được giữ.
