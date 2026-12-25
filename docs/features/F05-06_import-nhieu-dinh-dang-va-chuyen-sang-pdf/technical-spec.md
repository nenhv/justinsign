# F05-06 — Import nhiều định dạng và chuyển sang PDF

<!-- BEGIN FEATURE CONTEXT -->
Rank 52 · M05 Document Management · P1 · Slice S09 · [LOGICAL](../../system/implementation-status.md#design-readiness)

- Phụ thuộc F05-01, F05-03, F05-04, F06-01, F14-01 · [gate](../../system/vertical-slices.md) P09 · [support](../../system/dependency-graph.md) —
- [BR](../../system/business-rules.md) BR-03, BR-05, BR-25, BR-38 · [Security](../../system/security-invariants.md) SEC-02, SEC-03, SEC-10, SEC-13 · [quyền](../../system/permissions.md) · [WF-29](../../flows/WF-29_import-normalize.md)
- [Mô hình logic](../../system/domain-model.md#logical-erd) · BE dự kiến apps/api/src/modules/documents/. Chưa mở DDL, HTTP mới hoặc code cho toàn feature.
<!-- END FEATURE CONTEXT -->

## Quyết định nghiệp vụ

- Chủ thể và quyền: Sender có quyền tạo document, xác nhận đầu ra sau preview.
- Lệnh và dữ liệu: M05 · `convertImport` nhận dãy nguồn có thứ tự và phiên bản converter, trả PDF ứng viên kèm digest tách nguồn.
- Chuyển trạng thái: Stage nguồn → chuyển đổi cô lập → duyệt preview → công bố DocumentVersion theo F05-01. PDF đã ký giữ nguyên nếu hỗ trợ passthrough.
- Từ chối: Quá giới hạn pixel, macro hoặc thiếu font gây sai nội dung thì dừng, không tự công bố bản thiếu trang.
- Cần chốt: Danh sách định dạng, giới hạn giải nén và profile converter theo phase.

## Kịch bản nghiệp vụ

- Phase: P1 PDF/image JPEG/PNG, P2 office DOCX/XLSX/PPTX/TXT fixture chuyển đổi có sandbox; chỉ hỗ trợ format đã test.
- Actor: SENDER có document.create. Main: upload/drag nhiều file, sniff MIME, scan/limit/resolution, conversion async, preview kết quả và người gửi xác nhận version PDF chính thức; nguồn import riêng, no mutation. Alt PDF passthrough; exc encrypted, macro/malware/zip-bomb, font thiếu/lỗi hoặc converter fail → quarantine/reject; không gửi.
- Perm/security: resource limits, no network/macros trong converter, tenant-scoped temp path, safe deletion, dữ liệu chuyển trước ký. Original/converted digest và converter version khác nhau; không chuyển lại file signed rồi gọi là nguyên bản.
- Dependencies: F05-01, F05-03, F05-04, F06-01, F14-01. Screen: S11, S15, S12. Workflow: WF-29.


- Source: DS-E (file types, import).

## Stable acceptance criteria
| AC ID | Kết quả cần quan sát | Phạm vi |
|---|---|---|
| AC-F05-06-01 | kết quả 2-page fixture preview đúng thứ tự; source/normalized hashes phân biệt; failed conversion không tạo version READY; deny macro ZIP bomb; signed PDF unchanged. | P1 proposed |

## Backend logical implementation (activation-gated)

1. **Stage source.** Actor document.create uploads supported input within file count/size/type/pixel/page limits. F05-01 validation and scoped private staging re-used. MIME sniff, structured parser check; reject encrypted, macro, active content/decompression bomb and unsupported formats. P1 PDF/image; office conversion only after tested sandbox P2. Source immutable digest never labeled signed.
2. **Convert/confirm.** For image sequence preserve order/orientation, deterministic layout; PDF validate passthrough. Heavy conversion bounded and isolated without network/macros, release transaction before conversion. Record source digest, converter/version, normalized output digest and validation result as necessary; readback and parse resulting PDF. Publish candidate preview only after verified artifact and live authorization; user confirm exact normalized candidate digest and base revision through F05-01/F05-04 owner transaction creates new immutable READY DocumentVersion + audit. Cancel/fail preserves existing version; unknown output commit resolved before retry/cleanup, not guessed by path.
3. **Data/edge.** Reuse document version/artifact paths; source→normalized relation and durable conversion state only if async proof needs it, no general worker/job schema yet. Recheck scope after I/O; malformed output or missing font rejected/warn per validated converter policy. Signed PDF never re-normalized into a "signed" derivative.
4. **AC-F05-06-01 fixture (NOT_RUN).** Two image pages preserve order and preview, source/output hashes distinct; converter timeout, macro/zip-bomb and revoked scope cannot create READY; signed original unchanged.
Product reference: [DocuSign document source/file support](https://developers.docusign.com/docs/esign-rest-api/esign101/concepts/documents/).

## Giao diện

<!-- BEGIN SCREEN CONTEXT -->
| Màn hình | Route | Operation thuộc vùng | Thiết kế |
| --- | --- | --- | --- |
| [Screen S11 · Kho tài liệu](../../screens/S11_kho-tai-lieu/spec.md) | /w/:workspaceId/documents | Chưa mở | NOT_DESIGNED |
| [Screen S15 · New/draft step Files](../../screens/S15_new-draft-step-files/spec.md) | /w/:workspaceId/envelopes/:envelopeId/edit/files | Chưa mở | NOT_DESIGNED |
| [Screen S12 · Chi tiết Document](../../screens/S12_chi-tiet-document/spec.md) | /w/:workspaceId/documents/:documentId | Chưa mở | NOT_DESIGNED |
<!-- END SCREEN CONTEXT -->

## Ca kiểm thử

### Kiểm chứng theo tình huống

TC-F05-06-01 → AC-F05-06-01 · NOT_RUN. Dùng hai ảnh đánh số 1,2. Kiểm thứ tự bằng parser PDF và digest nguồn/đích sau xác nhận. Lặp với converter chết giữa trang 2, kiểm DB không có version công bố từ lần lỗi.
