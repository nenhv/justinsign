# F17-01 — Kho hợp đồng hoàn tất và metadata

<!-- BEGIN FEATURE CONTEXT -->
Rank 74 · M17 Agreement Management · P1 · Slice S09 · [LOGICAL](../../system/implementation-status.md#design-readiness)

- Phụ thuộc F09-04 · [gate](../../system/vertical-slices.md) P09 · [support](../../system/dependency-graph.md) —
- [BR](../../system/business-rules.md) BR-19, BR-25, BR-AGR-01, BR-AI-01, BR-AGR-02 · [Security](../../system/security-invariants.md) SEC-02, SEC-10, SEC-13 · [quyền](../../system/permissions.md) · [WF-21](../../flows/WF-21_q-a-kho-m16-m17.md), [WF-28](../../flows/WF-28_dashboard-quyen-truy-cap-va-tim-kiem-m03-m04-m05-m17.md)
- [Mô hình logic](../../system/domain-model.md#logical-erd) · BE dự kiến apps/api/src/modules/agreement/. Chưa mở DDL, HTTP mới hoặc code cho toàn feature.
<!-- END FEATURE CONTEXT -->

## Quyết định nghiệp vụ

- Chủ thể và quyền: Thành viên có agreement.read và ACL tới đúng tài liệu hoàn tất.
- Lệnh và dữ liệu: M17 · listAgreements(filters, cursor) trả AgreementRecord tham chiếu bản cuối từ M09 và M12.
- Chuyển trạng thái: Chỉ chiếu envelope COMPLETED có nguồn đã commit, AI tùy chọn, metadata chưa xác nhận là UNKNOWN.
- Từ chối: Loại bản chưa hoàn tất và bản mất ACL trước tính số lượng hay facet.
- Cần chốt: Chính sách hiển thị hồ sơ nhiều item khi chỉ đọc được một phần.

## Kịch bản nghiệp vụ

**Phạm vi** · P1 complete signed agreement repository; P0 completed signed list M05/M06, advanced graph/worksheet obligations P2.

- Giá trị: tìm lại hồ sơ đã ký từ M05/M06, không thêm bản sao PDF. Actor/quyền MEMBER/SENDER agreement.read + document ACL; điều kiện envelope completed, reference tới revision hoàn tất được xác thực.
- Luồng: vào danh sách hợp đồng → lọc đã hoàn tất/loại/đối tác/ngày ký → mở chi tiết source PDF, envelope, metadata confirmed, report xác minh. Thay thế: chưa có completed → empty state; metadata thiếu → hiển thị UNKNOWN. Ngoại lệ: link file đã bị hạn chế/ẩn quyền → không lộ metadata/snippet, chỉ lỗi truy cập chung.
- Hậu điều kiện chỉ view/reference; BR-AGR-01, BR-AI-01,08. Dependency M05/M06/M09/M13; F15-03 optional enrichment, missing/unconfirmed metadata UNKNOWN, repo works with AI disabled. UI: Repository, Agreement Detail.
- AC: (1) envelope draft không vào danh sách completed; (2) lọc metadata đã xác nhận; (3) revoke ACL loại cả result/detail; (4) PDF signed y nguyên hash.

## Stable acceptance criteria
| AC ID | Kết quả cần quan sát | Phạm vi |
|---|---|---|
| AC-F17-01-01 | envelope draft không vào danh sách completed | P1 proposed |
| AC-F17-01-02 | lọc metadata đã xác nhận | P1 proposed |
| AC-F17-01-03 | revoke ACL loại cả result/detail | P1 proposed |
| AC-F17-01-04 | PDF signed y nguyên hash. | P1 proposed |

## Backend logical implementation (activation-gated)

**Candidate flow only.** Freeze concrete schema/API and runtime limits after applicable slice gate; follow existing dependency order and [AI/RAG contract](../../system/ai-rag.md). All proofs NOT_RUN.

- **Read model:** agreement.read + current workspace membership AND ACL to exact completed envelope/document artifacts (no blanket access via role). Eligibility by actual F09 completion and verified committed final revision refs/evidence; exclude drafts/in-progress/partial/failed/voided. Expose completion provenance/state independently of present signature verification verdict; do not infer legal validity from completed state. Imported external records handled F17-04; no automatic unverified external completion.
- **List/details:** allowlisted type/party/date filters, bounded pagination, scope-filter before joins/counts/metadata facets; confirmed metadata only, absent/unconfirmed = UNKNOWN; AI optional. Detail resolves canonical final document/version(s), envelope/evidence/report references with fresh permission, returns authorized artifacts/hash/metadata; no duplicate signed PDF or independent "completed" state. If hidden record/artifact, safe denied/no snippet/count; download through M05 verified read path.
- **Persistence:** prefer projection/query over persistent duplicate agreement inventory; only create durable reference identity if needed for downstream manual metadata/obligation relations, unique logical source identity and current owner ACL; no copy of signing bytes/evidence. On retry logically same record; re-evaluate live scope before list/export/data reveal, retained metadata cannot resurrect access.
- **Tests:** AC-F17-01-01 draft excluded, repeated completed projection no duplicates; AC-F17-01-02 confirmed fields filter and UNKNOWN distinguish; AC-F17-01-03 revoke removes row/detail/download all; AC-F17-01-04 exact final PDF hash unchanged, AI unavailable list still works. NOT_RUN.

Product reference: [Agreement Manager concepts](https://developers-p.docusign.com/docs/agreement-manager-api/concepts/) (completed and uploaded documents, human-reviewed metadata); TrustSign preserves distinct local/external completion.

## Giao diện

<!-- BEGIN SCREEN CONTEXT -->
| Màn hình | Route | Operation thuộc vùng | Thiết kế |
| --- | --- | --- | --- |
| [Screen S31 · Agreement inventory/detail](../../screens/S31_agreement-inventory-detail/spec.md) | /w/:workspaceId/agreements | Chưa mở | NOT_DESIGNED |
<!-- END SCREEN CONTEXT -->

## Ca kiểm thử

### Kiểm chứng với dữ liệu giả lập · NOT_RUN

- TC-F17-01-01 → AC-F17-01-01. Đưa một draft và một envelope hoàn tất vào cùng workspace. So danh sách chỉ có bản hoàn tất.
- TC-F17-01-02 → AC-F17-01-02. Đặt hai ngày khác nhau ở draft và confirmed. Lọc theo ngày draft, kiểm không khớp.
- TC-F17-01-03 → AC-F17-01-03. Thu hồi ACL sau khi mở danh sách. Tải lại detail và facet, kiểm không lộ metadata hoặc số lượng.
- TC-F17-01-04 → AC-F17-01-04. Mở PDF từ hồ sơ khi AI tắt. So hash với revision cuối, không tạo bản sao hoặc chỉnh bytes.
