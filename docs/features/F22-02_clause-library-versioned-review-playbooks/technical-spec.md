# F22-02 — Clause library & versioned review playbooks

<!-- BEGIN FEATURE CONTEXT -->
Rank 133 · M22 Agreement Desk, CLM & Integrations · P2 · Slice S09 · [LOGICAL](../../system/implementation-status.md#design-readiness)

- Phụ thuộc F03-03, F05-04, F15-01, F15-03 · [gate](../../system/vertical-slices.md) P09 · [support](../../system/dependency-graph.md) —
- [BR](../../system/business-rules.md) BR-03, BR-32, BR-35, BR-36, BR-37, BR-40 · [Security](../../system/security-invariants.md) SEC-02, SEC-10, SEC-13, SEC-15 · [quyền](../../system/permissions.md) · [WF-57](../../flows/WF-57_agreement-desk.md)
- [Mô hình logic](../../system/domain-model.md#logical-erd) · BE dự kiến apps/api/src/modules/agreement-desk/. Chưa mở DDL, HTTP mới hoặc code cho toàn feature.
<!-- END FEATURE CONTEXT -->

## Quyết định nghiệp vụ

- Chủ thể và quyền: Người có clause.manage soạn, publisher được quyền chốt quy tắc.
- Lệnh và dữ liệu: M22 · publishPlaybook ghim ClauseVersion chính, dự phòng và ngưỡng đã duyệt vào PlaybookVersion.
- Chuyển trạng thái: AI chỉ đề xuất nháp, report cũ giữ ref khi archive phiên bản.
- Từ chối: Không dùng clause tenant khác, rule mâu thuẫn hoặc tham chiếu chưa publish.
- Cần chốt: Quy tắc ưu tiên khi nhiều ngoại lệ cùng áp dụng.

## Kịch bản nghiệp vụ

- **Phase:** P2. **Actor/permission:** MEMBER clause.manage/playbook.publish authorized; separate reviewer capability. **Giá trị:** chuẩn hóa wording chính/fallback theo loại hợp đồng và quy tắc review; AI có thể đề xuất draft playbook từ reference template đã được phép đọc.
- **Pre/Main/alt/exception:** create categories, clause versions, labels main/fallback, scope/approval owner → assemble playbook rule with explicit match conditions/thresholds/reference clauses/exceptions → validate → publish by authorized admin; AI proposal optional reviewed per rule, not automatic policy. Missing clause/version/conflicting rule → invalid/UNKNOWN.
- **Post/security:** published clause/playbook versions immutable with rationale; changes new version, prior reports retain provenance. No claim “legal approved” beyond human recorded role. No cross-tenant clause retrieval.
- **Liên hệ nghiệp vụ, gồm cả nhánh tùy chọn khi dùng:** F03-03/04, F05-04, F15-01; F15-03 optional. Thứ tự triển khai theo hard dependency trong roadmap. Xem Screen và WF ở đầu technical-spec.


- **Nguồn:** [IAM Clause Library](https://support.docusign.com/s/document-item?bundleId=ug02892a1f-85e0-449a-b451-56f3c02a6d72&language=en_US&topicId=conc69dfbc4-7156-4ea0-8d83-4e64279df6e8.html), [AI Contract Review Assistant](https://www.docusign.com/company/news-center/docusign-introduces-ai-contract-review-assistant-to-streamline-agreements-workflows).

## Stable acceptance criteria
| AC ID | Kết quả cần quan sát | Phạm vi |
|---|---|---|
| AC-F22-02-01 | main/fallback clause retrieval only own tenant; user without publish can't change active rules; AI draft rules not applied until human publish; archived playbook referenced by old report retained. | P2 proposed |

## Backend logical implementation (activation-gated)

**Logical owner/design candidate only.** Names below describe use cases, not frozen API paths, DB tables or verified source. Actual physical contract and scoped BE test plan frozen only at activation; current trust rules and existing AC IDs remain authoritative.

- `saveClauseDraft` clause.manage creates versioned wording/category/main/fallback labels with source scope; text plain sanitized and bounded, references only accessible immutable clause versions. `savePlaybookDraft` rules with known match criteria, thresholds, priority/exception/selected version; reject contradictions/dangling version/unsupported expression, missing evidence UNKNOWN. AI proposes DRAFT only via exact authorized source.
- `publishPlaybook` explicit publish capability, reviewed digest and expected revision under transaction, pin all clause versions and rationale + audit; immutable release. Archive marks new use unavailable without deleting versions referenced by old reports. Reviewer retrieval rechecks workspace ACL/version, no role "legal authority" claim; human policy decision remains recorded.
- Data logical clause/version + playbook/version/rule payload; existing source/version and approval audit; don't generate generic legal ontology or enterprise policy engine.
- Tests AC-F22-02-01: main/fallback retrieval allowed tenant only, unauthorized publish/new AI rule doesn't affect active review, conflicting rule invalid, archived old report retains provenance. NOT_RUN. Ref [AI contract review](https://www.docusign.com/company/news-center/docusign-introduces-ai-contract-review-assistant-to-streamline-agreements-workflows).

## Giao diện

<!-- BEGIN SCREEN CONTEXT -->
| Màn hình | Route | Operation thuộc vùng | Thiết kế |
| --- | --- | --- | --- |
| [Screen S66 · Clause library/playbook admin](../../screens/S66_clause-library-playbook-admin/spec.md) | /w/:workspaceId/settings/playbooks | Chưa mở | NOT_DESIGNED |
<!-- END SCREEN CONTEXT -->

## Ca kiểm thử

### Kiểm chứng với dữ liệu giả lập · NOT_RUN

- TC-F22-02-01 → AC-F22-02-01. Archive playbook v1 đang được report tham chiếu rồi thử publish v2 với clause tenant khác. Kiểm không có v2 hoạt động, report cũ còn tra nguồn v1 theo ACL.
