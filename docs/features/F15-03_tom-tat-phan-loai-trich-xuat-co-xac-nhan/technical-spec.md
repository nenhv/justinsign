# F15-03 — Tóm tắt, phân loại, trích xuất có xác nhận

<!-- BEGIN FEATURE CONTEXT -->
Rank 41 · M15 Document Intelligence · P0 · Slice S08 · [DETAILED](../../system/implementation-status.md#design-readiness)

- Phụ thuộc F15-01 · [gate](../../system/vertical-slices.md) P08 · [support](../../system/dependency-graph.md) local_data_activation_policy
- [BR](../../system/business-rules.md) BR-19, BR-20, BR-21, BR-39, BR-42, BR-AI-01, BR-AI-02, BR-AI-03, BR-AI-04, BR-AI-05, BR-AI-06, BR-AI-07, BR-AI-08 · [Security](../../system/security-invariants.md) SEC-02, SEC-03, SEC-12, SEC-13 · [quyền](../../system/permissions.md) · [WF-19](../../flows/WF-19_ai-truoc-ky-m15-m16.md), [WF-20](../../flows/WF-20_q-a-trong-portal-m10-m16.md)
- [Mô hình logic](../../system/domain-model.md#logical-erd) · BE dự kiến apps/api/src/modules/intelligence/extraction/, Specialized trust/local-analysis boundary: exact existing or proposed path resolved at activation. Chưa mở DDL, HTTP mới hoặc code cho toàn feature.
<!-- END FEATURE CONTEXT -->

## Quyết định nghiệp vụ

- Chủ thể và quyền: Thành viên có quyền đọc và ai.analyze, chỉ ai.metadata.review được xác nhận từng trường.
- Lệnh và dữ liệu: M15 · reviewCandidate(artifactRef, field, revision, decision, value) trả ReviewDecision gồm nguồn gốc và người duyệt.
- Chuyển trạng thái: Phân tích ngoài lock. Validate schema, đơn vị, nguồn và quyền trước lưu AnalysisArtifact. Khi duyệt, CAS revision cùng audit M14, giữ nguyên đề xuất gốc. M17 chưa tham gia P0.
- Từ chối: Hai người sửa cùng revision chỉ một commit. Nguồn phủ không đủ dẫn đến UNKNOWN, không tạo nghĩa vụ.
- Cần chốt: Danh sách trường MVP và giới hạn schema khi chạy P08.

## Canonical scope amendment
P0 grounded summary 3–5 bullets + 4 candidate groups fields parties/amount+unit/time/obligation; ai.metadata.review owner confirms, recipient read-only; OCR is P1 only; S08 native text.

## Kịch bản nghiệp vụ

**Phạm vi** · P0 grounded summary 3–5 bullets + 4 candidate groups fields parties/amount+unit/time/obligation; ai.metadata.review owner confirms, recipient read-only; OCR optional.

- Mô tả/giá trị: summary các phần chính, các bên, giá trị tiền tệ, thời hạn, nghĩa vụ nổi bật và loại tài liệu đề xuất; không tự đưa ra khuyến nghị pháp lý. Chỉ đưa tối đa bộ trường xác định trước cho MVP. Phân loại và cờ nội dung cần xem thêm là SHOULD phụ, không có bộ chấm điểm rủi ro pháp lý.
- Actor/quyền: MEMBER/SENDER read + ai.analyze; chỉ người có ai.metadata.review xác nhận dữ liệu. Điều kiện F15-01 READY/PARTIAL có trang chứng cứ; policy cho phép.
- Luồng: chọn loại phân tích → tạo output cấu trúc, mỗi trường/claim có citation hoặc null kèm UNKNOWN → xem cạnh PDF → chấp nhận/sửa/bác từng trường → lưu giá trị xác nhận với reviewer, thời điểm và nguồn. Thay thế: chạy lại sinh artifact mới không đè xác nhận cũ. Ngoại lệ: model timeout, schema sai, citation không khớp, native extraction bị thiếu/không rõ → lỗi có thể retry/abstain, không publish metadata.
- Hậu điều kiện: summary draft và metadata confirmed/rejected riêng; không sửa tài liệu, recipient, trạng thái ký. Quy tắc BR-AI-01 đến 08. Dependency F15-01; narrow audit capability M14. F15-02 P1 optional extension, not required in S08. UI: Document Detail / AI Analysis / Extracted Fields.
- AC: (1) fixture ghi phí 15 triệu VND ở trang 2, trường amount có đơn vị và dẫn trang 2; (2) thiếu điều khoản gia hạn phải ghi UNKNOWN; (3) chỉ confirm mới chuyển metadata sang confirmed, log actor và revision; (4) sửa 15 thành 16 triệu trên UI chỉ làm metadata review, không sửa PDF hay chữ ký và giữ nguồn/giá trị gốc; (5) API từ chối người không có quyền review.

## Stable acceptance criteria
| AC ID | Kết quả cần quan sát | Phạm vi |
|---|---|---|
| AC-F15-03-01 | fixture ghi phí 15 triệu VND ở trang 2, trường amount có đơn vị và dẫn trang 2 | P0 slice; phase expanded AC review |
| AC-F15-03-02 | thiếu điều khoản gia hạn phải ghi UNKNOWN | P0 slice; phase expanded AC review |
| AC-F15-03-03 | chỉ confirm mới chuyển metadata sang confirmed, log actor và revision | P0 slice; phase expanded AC review |
| AC-F15-03-04 | sửa 15 thành 16 triệu trên UI chỉ làm metadata review, không sửa PDF hay chữ ký và giữ nguồn/giá trị gốc | P0 slice; phase expanded AC review |
| AC-F15-03-05 | API từ chối người không có quyền review. | P0 slice; phase expanded AC review |

## D05 data profile clarification
[AI local data policy and release gate](../../system/ai-rag.md#release-boundary-dec-07) governs this feature/screen. Demo and PoCs synthetic-only; approved local product path accepts eligible new uploads and freeform questions; no automatic hosted fallback.

## Logical implementation context

### Intent and acceptance linkage
- Capability: Extract/summarize/classify candidate metadata from exact parsed version and confirm.

### Decision logic and guard
Require scoped AI analyze and separate human metadata-review permission; local approved policy. Candidate claims tied to authorized evidence page/span/version. Missing or unsupported evidence -> UNKNOWN; never assertion of legal obligation/validity.

### Request, state and data flow
1. Resolve actor, authoritative resource version/state, permission and scope from server; validate inputs and relevant current policy (not UI authority).
2. Extract structured candidates with source and unit; validate citations and provenance. Human confirm/edit via M15 ReviewDecision after rechecking source ACL/version and concurrent decision; append reviewer/time, original candidate/source and override/reason. P0 does not create AgreementRecord, obligations or reminders; M17 later may import only explicitly authorized confirmed facts with valid source binding; do not alter PDF bytes or signature. Stale extraction cannot overwrite new version.
3. Show extracted vs confirmed and unknown fields; citation opens allowed page; review controls only authorized. Model failure no signing dependency.
4. Failure path must not publish a transition or expose forbidden resource facts; show bounded safe result. Evaluate stale inputs explicitly. Verify exact state/effect inside relevant owner boundary.

### Failure/edge verification and user story
15m VND fixture cited page 2; absent renewal unknown; user confirms/edits metadata with audit, source value unchanged; unauthorized review denied; pre-sign confirmation with no AgreementRecord succeeds; no reminder/obligation created; PDF digest same; concurrent re-review kept separate.


## Slice S08 activation and implementation sequence (proposed, NOT_RUN)
**Gate:** P08; **AC:** AC-F15-03-01, AC-F15-03-02, AC-F15-03-03, AC-F15-03-04, AC-F15-03-05. No implementation until prerequisite minimum capabilities and mandatory PoC evidence.

| Task | Target / observable result | Verification |
|---|---|---|
| F15-03-A | Inspect actual source, current scope/permissions, compare dependencies; record P08 proof and selected logical design. | Reconciled plan/paths, no future physical contracts. |
| F15-03-B | Extract/summarize/classify candidate metadata from exact parsed version and confirm. Freeze only needed current-slice contracts and add owner guard/command. | Real positive and denial/validation test per technical spec. |
| F15-03-C | Implement transaction/state transitions and relevant integrations; validate fault/retry/revocation behavior without speculative infrastructure. | 15m VND fixture cited page 2; absent renewal unknown; user confirms/edits metadata with audit, source value unchanged; unauthorized review denied; pre-sign confirmation with no AgreementRecord succeeds; no reminder/obligation created; PDF digest same; concurrent re-review kept separate. |
| F15-03-D | Wire only applicable approved UI/real API or worker boundary; demonstrate expected state/errors and update docs from actual code. | AC-F15-03-01, AC-F15-03-02, AC-F15-03-03, AC-F15-03-04, AC-F15-03-05; actual integration and browser/technical evidence, no mock completion. |

## Giao diện

<!-- BEGIN SCREEN CONTEXT -->
| Màn hình | Route | Operation thuộc vùng | Thiết kế |
| --- | --- | --- | --- |
| [Screen S12 · Chi tiết Document](../../screens/S12_chi-tiet-document/spec.md) | /w/:workspaceId/documents/:documentId | Chưa mở | NOT_DESIGNED |
| [Screen S23 · Signing/approval portal](../../screens/S23_signing-approval-portal/spec.md) | /sign/:assignmentId/review | Chưa mở | NOT_DESIGNED |
| [Screen S30 · AI assistant](../../screens/S30_ai-assistant/spec.md) | /w/:workspaceId/ai | Chưa mở | NOT_DESIGNED |
<!-- END SCREEN CONTEXT -->

## Ca kiểm thử

### Kiểm chứng với dữ liệu giả lập · NOT_RUN

- TC-F15-03-01 → AC-F15-03-01. Trích xuất trang 2 ghi 15 triệu VND. Đối chiếu số, đơn vị và vị trí câu nguồn.
- TC-F15-03-02 → AC-F15-03-02. Xóa điều khoản gia hạn trong fixture. Kiểm output UNKNOWN và không có ngày nhắc.
- TC-F15-03-03 → AC-F15-03-03. Hai reviewer xác nhận một revision. Kiểm chỉ một thay đổi và một audit thành công, rollback cả hai khi audit lỗi.
- TC-F15-03-04 → AC-F15-03-04. Sửa metadata từ 15 thành 16 triệu. So bản gốc, quyết định và hash PDF, chỉ giá trị review đổi.
- TC-F15-03-05 → AC-F15-03-05. Người chỉ có ai.analyze gửi confirm. Kiểm từ chối, không phát sinh ReviewDecision.
