# F17-06 — Agreement sets, smart filters và quyền chia sẻ theo phạm vi

<!-- BEGIN FEATURE CONTEXT -->
Rank 111 · M17 Agreement Management · P2 · Slice S09 · [LOGICAL](../../system/implementation-status.md#design-readiness)

- Phụ thuộc F03-03, F15-03, F16-03, F17-01 · [gate](../../system/vertical-slices.md) P09 · [support](../../system/dependency-graph.md) —
- [BR](../../system/business-rules.md) BR-19, BR-23, BR-36, BR-38, BR-AGR-01, BR-AGR-02 · [Security](../../system/security-invariants.md) SEC-02, SEC-10, SEC-13 · [quyền](../../system/permissions.md) · [WF-53](../../flows/WF-53_agreement-graph-sets-access.md), [WF-28](../../flows/WF-28_dashboard-quyen-truy-cap-va-tim-kiem-m03-m04-m05-m17.md)
- [Mô hình logic](../../system/domain-model.md#logical-erd) · BE dự kiến apps/api/src/modules/agreement/. Chưa mở DDL, HTTP mới hoặc code cho toàn feature.
<!-- END FEATURE CONTEXT -->

## Quyết định nghiệp vụ

- Chủ thể và quyền: Người quản AgreementSet chỉ chia sẻ định nghĩa trong phạm vi cho phép.
- Lệnh và dữ liệu: M17 · resolveSet(definitionRevision) lọc bản được đọc bằng metadata confirmed.
- Chuyển trạng thái: Pin filter hoặc tập ID, tính lại kết quả với ACL người xem tại thời điểm truy vấn.
- Từ chối: Quyền đọc set không cấp quyền đọc hồ sơ, bộ lọc tùy ý bị chặn.
- Cần chốt: Toán tử lọc cho trường thiếu và kiểu dữ liệu mở rộng.

## Kịch bản nghiệp vụ

- **Phase:** P2. **Actor/permission:** MEMBER có agreement.set.create/manage và read từng tài liệu; delegated set manager không mặc định quyền toàn tenant. **Giá trị:** tổ chức kho theo dự án/phòng ban/đối tác và lưu bộ lọc metadata/clause.
- **Pre/Main/alt/exception:** tạo set gồm explicit IDs hoặc filter typed trên confirmed metadata → preview trên ACL hiện tại → save sharing proposal; chọn users/groups, xác nhận scope → domain ACL grant riêng nếu có quyền chia sẻ từng resource; set membership alone không grant doc. ACL mất hoặc filter stale → recompute theo quyền/chặn export.
- **Post/security:** set-version và grants audit; count/facets/snippets filter before ranking, no dynamic filter privilege expansion, default deny.
- **Liên hệ nghiệp vụ, gồm cả nhánh tùy chọn khi dùng:** F17-01, F03-03/04, F15-03, F16-03 optional. Thứ tự triển khai theo hard dependency trong roadmap. Xem Screen và WF ở đầu technical-spec.


- **Nguồn:** [Create an Agreement Set](https://support.docusign.com/s/document-item?bundleId=pqz1702943441912&language=en_US&topicId=jay1736181359265.html).

## Stable acceptance criteria
| AC ID | Kết quả cần quan sát | Phạm vi |
|---|---|---|
| AC-F17-06-01 | member có set mà thiếu doc ACL không thấy title/count; filter chỉ confirmed metadata; thay đổi ACL hiệu lực ngay, re-run không resurrect; unauthorized share fail closed. | P2 proposed |

## Backend logical implementation (activation-gated)

**Candidate flow only.** Freeze concrete schema/API and runtime limits after applicable slice gate; follow existing dependency order and [AI/RAG contract](../../system/ai-rag.md). All proofs NOT_RUN.

- **Set definition:** scoped manager agreement.set.create/manage, typed mode explicit authorized agreement IDs or bounded allowlisted filter on confirmed metadata (validate field types/operators, not raw SQL/model-generated expression). Pin workspace and definition revision; preview and resolve each result with live read ACL before count/snippet. Missing or UNKNOWN metadata follows explicit filter semantics, never guessed. Save only set identity/definition/owner, no separate document copies or ACL inference.
- **Change/share:** edit/delete with expected revision, audit; explicit IDs deduped and rechecked. Grant to users/groups only through authorized existing membership/document ACL owner; set sharing grants access to set definition at most, NOT contents. Materialize proposed exact authorized grants, validate every resource has actor share permission, explicit confirmation with current revision/scope then commit via canonical grant owner (no wildcard grants for dynamic saved filter; deny unauthorized targets). No future auto-sharing when filter matches new agreement.
- **Read/re-run:** recompute filtered membership from current authorized records; revoke hidden record or changed set revision invalidates cached result and export. Never leak hidden counts even to other managers. Optional no persistence of membership projection; use existing queries.
- **Tests:** AC-F17-06-01 user has set but no doc ACL sees no title/count; confirmed-only filter excludes unconfirmed metadata; revoked result not resurrected via rerun; unsupported filter and unauthorized share/target denied, new dynamic member not auto-granted. NOT_RUN.

## Giao diện

<!-- BEGIN SCREEN CONTEXT -->
| Màn hình | Route | Operation thuộc vùng | Thiết kế |
| --- | --- | --- | --- |
| [Screen S62 · Import/party/hierarchy/sets](../../screens/S62_import-party-hierarchy-sets/spec.md) | /w/:workspaceId/agreements/organization | Chưa mở | NOT_DESIGNED |
| [Screen S31 · Agreement inventory/detail](../../screens/S31_agreement-inventory-detail/spec.md) | /w/:workspaceId/agreements | Chưa mở | NOT_DESIGNED |
<!-- END SCREEN CONTEXT -->

## Ca kiểm thử

### Kiểm chứng với dữ liệu giả lập · NOT_RUN

- TC-F17-06-01 → AC-F17-06-01. Cấp quyền xem set có hai hợp đồng nhưng chỉ cho đọc một. So hit và count chỉ còn một, revoke bản cuối rồi chạy lại không thấy bản nào.
