# TrustSign · Bản đồ tài liệu

[Chạy local](run.md) · [Mục tiêu MVP](mvp.md) · [Tiến độ và việc tiếp theo](development-roadmap.md#current-state) · [Từ API đến Stitch](system/stitch-workflow.md) · [Cách làm với AI](ai-workflow.md)

## Chỉ mở theo việc đang làm

| Cần biết | Nguồn |
|---|---|
| Đang làm gì | [AGENTS](../AGENTS.md) → `python scripts/feature-context.py --mvp` → [roadmap](development-roadmap.md). Chỉ roadmap theo dõi tiến độ. |
| Ai làm gì, thành công và lỗi | [Feature theo module](features/README.md) → một `technical-spec.md` cho mỗi ID. Tra [luồng](generated/flow-list.md), [actor](system/actors.md), [quyền](system/permissions.md), [BR](system/business-rules.md), [trạng thái](system/states.md) theo ID khi cần. |
| Code ở đâu | [Kiến trúc](../ARCHITECTURE.md) · [Quy ước code](system/engineering.md) · [Plan S01](../plans/2026-12-24-s01-registration/plan.md) |
| API và DB | [Tóm tắt DTO](generated/api-map.md) · [OpenAPI](system/openapi.yaml) · [Quy ước HTTP](system/api-contract.md) · [Schema](system/database-schema.md) · [Migration](../apps/api/migrations) |
| Màn hình | [Danh sách và route](generated/screen-list.md) → spec từng màn · [DESIGN](../DESIGN.md) · [Token](system/design-tokens.json) · [Thành phần UI](system/ui-contract.md) |
| An toàn | [SEC](system/security-invariants.md) · [IAM](system/iam-account-delivery.md) · [PKI](system/pki-and-signing.md) · [AI/RAG trong sản phẩm](system/ai-rag.md) · [Mô hình đe dọa](system/threat-model.md) |
| Khi được phép triển khai hoặc đóng | [Phụ thuộc](system/dependency-graph.md) · [Slice](system/vertical-slices.md) · [Gate](system/quality-gates.md) · [Trạng thái và bằng chứng](system/implementation-status.md) |
| Tra cứu đồ án | [Đối chiếu feature, màn hình, AC](generated/traceability.md) · [Mô hình nghiệp vụ](system/domain-model.md) · [Chi tiết từng miền](system/domain-details.md) · [Nguồn khảo sát](system/research-sources.md) · [Quyết định](system/decisions.md) · [Thuật ngữ](system/glossary.md) |

## Nếu nguồn khác nhau

Quyết định đã duyệt, SEC và nghiệp vụ ràng buộc thiết kế. Đối chiếu schema/API hiện hành với migration, route, validator và test. Sai lệch phải được giải quyết tại nguồn. Chỉ code thực chạy và journal đúng revision chứng minh hành vi. Trạng thái dự kiến, hình minh họa và tài liệu lịch sử không cấp quyền triển khai.

JSON trong `generated/` là đầu vào có biên tập. [Manifest](generated/feature-context-manifest.json) giữ rank, vùng active và bằng chứng. [Screens](generated/screens.json) giữ route và mapping. Khi chỉnh contract, đồng bộ [operation](system/operation-registry.json) và [schema registry](system/schema-registry.json) liên quan. Các bảng Markdown sinh tự động và đoạn giữa marker CONTEXT do `scripts/docs-index.py` quản lý. Không sửa tay.
