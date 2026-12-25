# F17-05 — Party registry & agreement hierarchies

<!-- BEGIN FEATURE CONTEXT -->
Rank 110 · M17 Agreement Management · P2 · Slice S09 · [LOGICAL](../../system/implementation-status.md#design-readiness)

- Phụ thuộc F03-04, F15-03, F17-01, F17-04 · [gate](../../system/vertical-slices.md) P09 · [support](../../system/dependency-graph.md) —
- [BR](../../system/business-rules.md) BR-19, BR-23, BR-36, BR-38, BR-AGR-01, BR-AGR-02 · [Security](../../system/security-invariants.md) SEC-02, SEC-10, SEC-13 · [quyền](../../system/permissions.md) · [WF-53](../../flows/WF-53_agreement-graph-sets-access.md)
- [Mô hình logic](../../system/domain-model.md#logical-erd) · BE dự kiến apps/api/src/modules/agreement/. Chưa mở DDL, HTTP mới hoặc code cho toàn feature.
<!-- END FEATURE CONTEXT -->

## Quyết định nghiệp vụ

- Chủ thể và quyền: Quản lý agreement được truy cập từng nút ở hai đầu quan hệ.
- Lệnh và dữ liệu: M17 · linkAgreement(parent, child, relation) tạo AgreementRelation có nguồn và PartyReference cục bộ.
- Chuyển trạng thái: Xác nhận quan hệ, kiểm vòng trên đồ thị cùng tenant khi commit, giữ nguyên văn bản đã ký.
- Từ chối: Không merge party do trùng tên, không cho link ngược tạo chu trình.
- Cần chốt: Quy tắc cho phép nhiều parent theo loại quan hệ.

## Kịch bản nghiệp vụ

- **Phase:** P2. **Actor/permission:** MEMBER agreement.manage plus both records ACL. **Giá trị:** nhóm MSA, SOW, phụ lục, sửa đổi bằng graph/hierarchy trong một workspace, tra thông tin bên liên quan.
- **Pre/Main/alt/exception:** tạo tenant-local party metadata hoặc link party đã xác nhận → chọn các AgreementRecord → gán cạnh relates_to/amends/under/parent → validate no cycle cho cây parent (cạnh related không làm hierarchy effective), optional AI suggests family từ cùng scope → người dùng confirm/reject. Mơ hồ party trùng tên → review, không auto merge.
- **Post/security:** relation có actor/time/source; không mặc định xác định hiệu lực theo thời gian hoặc ghi đè bản cũ. ACL từng node trước render, traversal và citation; nếu node hidden thì không lộ tên/đếm.
- **Liên hệ nghiệp vụ, gồm cả nhánh tùy chọn khi dùng:** F17-01, F17-04 optional, F15-03 optional, F03-04. Thứ tự triển khai theo hard dependency trong roadmap. Xem Screen và WF ở đầu technical-spec.


- **Nguồn:** [Agreement hierarchies](https://support.docusign.com/s/document-item?_LANG=enus&bundleId=pqz1702943441912&language=en_US&topicId=con1b654754-bd6d-4fbd-ac0c-8c44a9b1d666.html), [Party management](https://support.docusign.com/s/document-item?_LANG=enus&bundleId=mjn1643378694283&language=en_US&topicId=kkx1602086130522.html).

## Stable acceptance criteria
| AC ID | Kết quả cần quan sát | Phạm vi |
|---|---|---|
| AC-F17-05-01 | MSA→SOW được gắn source; tạo cycle parent bị chặn; party A tenant không merge party B; amendment relation không tự đổi PDF hoặc nghĩa vụ; revoked node không truy xuất. | P2 proposed |

## Backend logical implementation (activation-gated)

**Candidate flow only.** Freeze concrete schema/API and runtime limits after applicable slice gate; follow existing dependency order and [AI/RAG contract](../../system/ai-rag.md). All proofs NOT_RUN.

- **Party command:** agreement.manage scoped workspace, bounded validated party display metadata and optional confirmed source/provenance; exact party/record ACL before matching. Similar names are suggestions only, user explicitly creates/links confirmed tenant-local party, no cross-tenant/global party match or automatic merges. No authoritative legal identity inferred from text/name.
- **Relations:** manager read/edit on both exact agreement records, input parent/under/amends/relates-to pair, expected graph/resource revision and evidence reason. Validate same workspace, distinct nodes, allowed edge kind, duplicate edge idempotent; for parent hierarchy acquire scoped graph/affected ancestor locks or equivalent transaction isolation and check reachability before edge insert with audit; concurrent reverse-edge attempts cannot create cycle. Related edge not parent/inheritance; no automatic precedence, expiry or document ACL inheritance.
- **Read/data:** traverse only authorized nodes/edges and associated parties; do not expose hidden path/title/relationship count, use ACL-filter before aggregation. Remove/link change explicit owner command with revision/audit; committed agreement/evidence untouched. Minimal tenant-local party references and typed relation edges if necessary, not generic graph database.
- **Tests:** AC-F17-05-01 MSA→SOW source-linked, reverse-edge concurrent cycle fails; same-name parties in different tenants not merged; amendment relation doesn't modify PDF/obligations; node revoke removes traversal/count; stale relation change denied. NOT_RUN.

## Giao diện

<!-- BEGIN SCREEN CONTEXT -->
| Màn hình | Route | Operation thuộc vùng | Thiết kế |
| --- | --- | --- | --- |
| [Screen S62 · Import/party/hierarchy/sets](../../screens/S62_import-party-hierarchy-sets/spec.md) | /w/:workspaceId/agreements/organization | Chưa mở | NOT_DESIGNED |
| [Screen S31 · Agreement inventory/detail](../../screens/S31_agreement-inventory-detail/spec.md) | /w/:workspaceId/agreements | Chưa mở | NOT_DESIGNED |
<!-- END SCREEN CONTEXT -->

## Ca kiểm thử

### Kiểm chứng với dữ liệu giả lập · NOT_RUN

- TC-F17-05-01 → AC-F17-05-01. Thêm MSA → SOW rồi link ngược. So đồ thị chỉ còn cạnh đầu, thu hồi quyền SOW thì không thấy tiêu đề qua MSA.
