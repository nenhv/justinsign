# Feature index

148 ID theo module. Xem thứ tự và tiến độ ở [roadmap](../development-roadmap.md#current-state). Mỗi ID có một technical-spec chứa quyết định, kịch bản, AC, hướng triển khai, vùng UI và ca kiểm thử. Slice là đợt kỹ thuật, Screen là màn hình.

## M01 — Authentication

| ID | Capability | Phase / slice |
|---|---|---|
| [F01-01](F01-01_dang-ky-va-xac-minh-email-bang-otp/technical-spec.md) | Đăng ký và xác minh email bằng OTP | P0 / S01 |
| [F01-02](F01-02_dang-nhap-va-mfa-totp/technical-spec.md) | Đăng nhập và MFA/TOTP | P0 / S01 |
| [F01-03](F01-03_khoi-phuc-mat-khau-quan-ly-credential/technical-spec.md) | Khôi phục mật khẩu / quản lý credential | P1 / S09 |
| [F01-04](F01-04_quan-ly-phien-dang-nhap-va-dang-xuat/technical-spec.md) | Quản lý phiên đăng nhập và đăng xuất | P0 / S01 |
| [F01-05](F01-05_dang-nhap-federated-sso-to-chuc/technical-spec.md) | Đăng nhập federated/SSO tổ chức | P3 / S09 |

## M02 — Personal Account

| ID | Capability | Phase / slice |
|---|---|---|
| [F02-01](F02-01_ho-so-ca-nhan-va-anh-dai-dien/technical-spec.md) | Hồ sơ cá nhân và ảnh đại diện | P1 / S09 |
| [F02-02](F02-02_thiet-lap-chu-ky-hien-thi/technical-spec.md) | Thiết lập chữ ký hiển thị | P1 / S09 |
| [F02-03](F02-03_tuy-chon-ca-nhan-va-truy-cap-bao-mat/technical-spec.md) | Tùy chọn cá nhân và truy cập bảo mật | P1 / S09 |
| [F02-04](F02-04_so-dia-chi-va-nhom-lien-he/technical-spec.md) | Sổ địa chỉ và nhóm liên hệ | P1 / S09 |

## M03 — Organization & Workspace

| ID | Capability | Phase / slice |
|---|---|---|
| [F03-01](F03-01_workspace-ca-nhan-tao-to-chuc-va-chuyen-ngu-canh/technical-spec.md) | Workspace cá nhân, tạo tổ chức và chuyển ngữ cảnh | P0 / S02 |
| [F03-02](F03-02_moi-va-chap-nhan-thanh-vien/technical-spec.md) | Mời và chấp nhận thành viên | P1 / S02 |
| [F03-03](F03-03_quan-ly-membership-rbac-va-lifecycle/technical-spec.md) | Quản lý membership, RBAC và lifecycle | P1 / S02 |
| [F03-04](F03-04_acl-tai-lieu-va-kiem-soat-quyen-chia-se/technical-spec.md) | ACL tài liệu và kiểm soát quyền chia sẻ | P0 / S03 |
| [F03-05](F03-05_nhom-nguoi-dung-permission-profile-va-phan-quyen-linh-hoat/technical-spec.md) | Nhóm người dùng, permission profile và phân quyền linh hoạt | P2 / S09 |
| [F03-06](F03-06_shared-access-quan-ly-gui-envelope-thay-owner-khong-ky-thay/technical-spec.md) | Shared access quản lý/gửi envelope thay owner (không ký thay) | P2 / S09 |
| [F03-07](F03-07_chuyen-chu-so-huu-quan-ly-ho-so-sau-ky/technical-spec.md) | Chuyển chủ sở hữu/quản lý hồ sơ sau ký | P2 / S09 |
| [F03-08](F03-08_branding-workspace-va-ho-so-gui-ky/technical-spec.md) | Branding workspace và hồ sơ gửi/ký | P1 / S09 |

## M04 — Dashboard & Reports

| ID | Capability | Phase / slice |
|---|---|---|
| [F04-01](F04-01_tong-quan-cong-viec-ky-theo-workspace-va-hop-thu-ky/technical-spec.md) | Tổng quan công việc ký theo workspace và hộp thư ký | P1 / S09 |
| [F04-02](F04-02_hoat-dong-gan-day-va-thao-tac-nhanh/technical-spec.md) | Hoạt động gần đây và thao tác nhanh | P1 / S09 |
| [F04-03](F04-03_bao-cao-van-hanh-ky-va-xuat-du-lieu/technical-spec.md) | Báo cáo vận hành ký và xuất dữ liệu | P1 / S09 |

## M05 — Document Management

| ID | Capability | Phase / slice |
|---|---|---|
| [F05-01](F05-01_tai-len-pdf-va-tao-documentversion-dau-tien/technical-spec.md) | Tải lên PDF và tạo DocumentVersion đầu tiên | P0 / S03 |
| [F05-02](F05-02_danh-sach-tim-kiem-va-to-chuc-tai-lieu/technical-spec.md) | Danh sách, tìm kiếm và tổ chức tài liệu | P0 / S03 |
| [F05-03](F05-03_xem-truoc-va-tai-xuong-phien-ban-cu-the/technical-spec.md) | Xem trước và tải xuống phiên bản cụ thể | P0 / S03 |
| [F05-04](F05-04_them-phien-ban-va-lich-su-thay-doi/technical-spec.md) | Thêm phiên bản và lịch sử thay đổi | P0 / S03 |
| [F05-05](F05-05_chia-se-noi-bo-quyen-truy-cap-va-luu-tru/technical-spec.md) | Chia sẻ nội bộ, quyền truy cập và lưu trữ | P1 / S09 |
| [F05-06](F05-06_import-nhieu-dinh-dang-va-chuyen-sang-pdf/technical-spec.md) | Import nhiều định dạng và chuyển sang PDF | P1 / S09 |
| [F05-07](F05-07_import-tai-lieu-tu-kho-ngoai-co-quyen/technical-spec.md) | Import tài liệu từ kho ngoài có quyền | P3 / S09 |
| [F05-08](F05-08_thung-rac-logic-khoi-phuc-va-chinh-sach-an/technical-spec.md) | Thùng rác logic, khôi phục và chính sách ẩn | P1 / S09 |
| [F05-09](F05-09_watermark-ban-nhap-va-xem-kiem-soat/technical-spec.md) | Watermark bản nháp và xem kiểm soát | P1 / S09 |

## M06 — Envelope Management

| ID | Capability | Phase / slice |
|---|---|---|
| [F06-01](F06-01_khoi-tao-nhap-chon-tai-lieu-va-thu-tu-hien-thi/technical-spec.md) | Khởi tạo nháp, chọn tài liệu và thứ tự hiển thị | P0 / S04 |
| [F06-02](F06-02_nguoi-nhan-vai-tro-tai-lieu-va-signing-order/technical-spec.md) | Người nhận, vai trò, tài liệu và signing order | P0 / S04 |
| [F06-03](F06-03_cau-hinh-yeu-cau-ky-va-luu-nhap/technical-spec.md) | Cấu hình yêu cầu ký và lưu nháp | P1 / S09 |
| [F06-04](F06-04_preflight-khoa-snapshot-va-gui-yeu-cau/technical-spec.md) | Preflight, khóa snapshot và gửi yêu cầu | P0 / S04 |
| [F06-05](F06-05_danh-sach-va-chi-tiet-envelope/technical-spec.md) | Danh sách và chi tiết envelope | P0 / S04 |
| [F06-06](F06-06_bulk-send-va-quan-ly-batch/technical-spec.md) | Bulk send và quản lý batch | P2 / S09 |
| [F06-07](F06-07_metadata-nghiep-vu-cau-hinh-tren-envelope/technical-spec.md) | Metadata nghiệp vụ cấu hình trên envelope | P1 / S09 |
| [F06-08](F06-08_correct-reissue-ho-so-dang-gui-theo-revision-an-toan/technical-spec.md) | Correct/reissue hồ sơ đang gửi theo revision an toàn | P2 / S09 |
| [F06-09](F06-09_tai-lieu-bo-sung-per-document-visibility-va-acknowledgement/technical-spec.md) | Tài liệu bổ sung, per-document visibility và acknowledgement | P1 / S09 |
| [F06-10](F06-10_khoa-chinh-sua-va-kiem-soat-cong-tac/technical-spec.md) | Khóa chỉnh sửa và kiểm soát cộng tác | P2 / S09 |

## M07 — Document Editor

| ID | Capability | Phase / slice |
|---|---|---|
| [F07-01](F07-01_pdf-canvas-dieu-huong-va-chon-recipient-item/technical-spec.md) | PDF Canvas, điều hướng và chọn recipient/item | P0 / S04 |
| [F07-02](F07-02_dat-va-gan-truong-ky-nhap-lieu/technical-spec.md) | Đặt và gán trường ký/nhập liệu | P0 / S04 |
| [F07-03](F07-03_field-properties-required-va-constraints/technical-spec.md) | Field properties, required và constraints | P0 / S04 |
| [F07-04](F07-04_luu-nhap-va-preview-truoc-gui/technical-spec.md) | Lưu nháp và preview trước gửi | P0 / S04 |
| [F07-05](F07-05_thu-vien-truong-esign-va-nhap-lieu-mo-rong/technical-spec.md) | Thư viện trường eSign và nhập liệu mở rộng | P1 / S09 |
| [F07-06](F07-06_truong-prefill-read-only-custom-field-library/technical-spec.md) | Trường prefill/read-only, custom field library | P1 / S09 |
| [F07-07](F07-07_vi-tri-anchor-tu-dong-theo-van-ban/technical-spec.md) | Vị trí anchor tự động theo văn bản | P2 / S09 |
| [F07-08](F07-08_phat-hien-truong-acroform-va-de-xuat-chuyen-doi/technical-spec.md) | Phát hiện trường AcroForm và đề xuất chuyển đổi | P2 / S09 |
| [F07-09](F07-09_conditional-calculated-linked-field-rules/technical-spec.md) | Conditional, calculated, linked field rules | P2 / S09 |
| [F07-10](F07-10_field-document-markup-co-kiem-soat-va-phe-duyet-sua/technical-spec.md) | Field/document markup có kiểm soát và phê duyệt sửa | P2 / S09 |

## M08 — Template Management

| ID | Capability | Phase / slice |
|---|---|---|
| [F08-01](F08-01_tao-mau-danh-sach-va-quan-ly-metadata/technical-spec.md) | Tạo mẫu, danh sách và quản lý metadata | P1 / S09 |
| [F08-02](F08-02_thiet-ke-mau-role-slots-va-xuat-ban-phien-ban/technical-spec.md) | Thiết kế mẫu, role slots và xuất bản phiên bản | P1 / S09 |
| [F08-03](F08-03_dung-mau-tao-envelope-moi/technical-spec.md) | Dùng mẫu tạo envelope mới | P1 / S09 |
| [F08-04](F08-04_archive-phuc-hoi-va-pham-vi-su-dung-mau/technical-spec.md) | Archive, phục hồi và phạm vi sử dụng mẫu | P1 / S09 |
| [F08-05](F08-05_ghep-nhieu-template-va-tai-lieu-thanh-nhap/technical-spec.md) | Ghép nhiều template và tài liệu thành nháp | P2 / S09 |
| [F08-06](F08-06_xuat-ban-mau-dung-chung-co-quan-ly-version-va-constraints/technical-spec.md) | Xuất bản mẫu dùng chung có quản lý version và constraints | P1 / S09 |

## M09 — Signing Workflow

| ID | Capability | Phase / slice |
|---|---|---|
| [F09-01](F09-01_dieu-phoi-thu-tu-va-song-song/technical-spec.md) | Điều phối thứ tự và song song | P0 / S04 |
| [F09-02](F09-02_phe-duyet-hoac-tu-choi/technical-spec.md) | Phê duyệt hoặc từ chối | P0 / S04 |
| [F09-03](F09-03_huy-het-han-yeu-cau/technical-spec.md) | Hủy, hết hạn yêu cầu | P0 / S04 |
| [F09-04](F09-04_hoan-thanh-va-phan-phoi/technical-spec.md) | Hoàn thành và phân phối | P0 / S06 |
| [F09-05](F09-05_vai-tro-recipient-mo-rong-cc-can-xem-dien-dieu-phoi/technical-spec.md) | Vai trò recipient mở rộng: CC, cần xem, điền/điều phối | P1 / S09 |
| [F09-06](F09-06_dieu-kien-lich-gui-delay-va-pause-resume-buoc/technical-spec.md) | Điều kiện, lịch gửi, delay và pause/resume bước | P2 / S09 |
| [F09-07](F09-07_nhom-nguoi-ky-any-one-of-group/technical-spec.md) | Nhóm người ký (any-one-of group) | P2 / S09 |
| [F09-08](F09-08_doi-nguoi-chiu-trach-nhiem-delegated-signer-co-bang-chung/technical-spec.md) | Đổi người chịu trách nhiệm/delegated signer có bằng chứng | P2 / S09 |

## M10 — Signing Portal

| ID | Capability | Phase / slice |
|---|---|---|
| [F10-01](F10-01_truy-cap-invite-va-xac-thuc-recipient/technical-spec.md) | Truy cập invite và xác thực recipient | P0 / S04 |
| [F10-02](F10-02_doc-va-dien-truong/technical-spec.md) | Đọc và điền trường | P0 / S04 |
| [F10-03](F10-03_xac-nhan-y-chi-ky-va-step-up/technical-spec.md) | Xác nhận ý chí ký và step-up | P0 / S06 |
| [F10-04](F10-04_ket-qua-va-tai-ban-cuoi/technical-spec.md) | Kết quả và tải bản cuối | P0 / S06 |
| [F10-05](F10-05_signer-attachments-va-drawing-co-kiem-soat/technical-spec.md) | Signer attachments và drawing có kiểm soát | P2 / S09 |
| [F10-06](F10-06_trao-doi-comment-tren-ho-so-ky/technical-spec.md) | Trao đổi comment trên hồ sơ ký | P1 / S09 |
| [F10-07](F10-07_tu-ky-ho-so-va-trai-nghiem-host-ky-truc-tiep/technical-spec.md) | Tự ký hồ sơ và trải nghiệm host ký trực tiếp | P1 / S09 |
| [F10-08](F10-08_guided-responsive-signing-accessibility-va-offline-draft/technical-spec.md) | Guided/responsive signing, accessibility và offline draft | P1 / S09 |
| [F10-09](F10-09_access-code-bo-sung-theo-risk-policy/technical-spec.md) | Access-code bổ sung theo risk policy | P2 / S09 |
| [F10-10](F10-10_dieu-khoan-su-dung-ho-so-ky-va-tai-chap-thuan/technical-spec.md) | Điều khoản sử dụng hồ sơ ký và tái chấp thuận | P1 / S09 |
| [F10-11](F10-11_embedded-portal-trong-ung-dung-ngoai/technical-spec.md) | Embedded portal trong ứng dụng ngoài | P3 / S09 |

## M11 — PKI & Key Management

| ID | Capability | Phase / slice |
|---|---|---|
| [F11-01](F11-01_identity-enrollment-noi-bo/technical-spec.md) | Identity enrollment nội bộ | P0 / S05 |
| [F11-02](F11-02_sinh-khoa-va-cap-chung-thu/technical-spec.md) | Sinh khóa và cấp chứng thư | P0 / S05 |
| [F11-03](F11-03_trang-thai-thu-hoi-va-gia-han/technical-spec.md) | Trạng thái, thu hồi và gia hạn | P0 / S05 |
| [F11-04](F11-04_trust-anchors-va-public-metadata/technical-spec.md) | Trust anchors và public metadata | P0 / S05 |
| [F11-05](F11-05_hang-doi-enrollment-renewal-va-duyet-danh-tinh-noi-bo/technical-spec.md) | Hàng đợi enrollment/renewal và duyệt danh tính nội bộ | P1 / S09 |
| [F11-06](F11-06_adapter-nha-cung-cap-dinh-danh-chung-thu-ngoai/technical-spec.md) | Adapter nhà cung cấp định danh/chứng thư ngoài | P3 / S09 |

## M12 — Digital Signature

| ID | Capability | Phase / slice |
|---|---|---|
| [F12-01](F12-01_signature-authorization-signing-gateway/technical-spec.md) | Signature Authorization & Signing Gateway | P0 / S06 |
| [F12-02](F12-02_tao-cms-pades-multi-sign-incremental/technical-spec.md) | Tạo CMS/PAdES, multi-sign incremental | P0 / S06 |
| [F12-03](F12-03_verify-output-commit-va-retry-an-toan/technical-spec.md) | Verify output, commit và retry an toàn | P0 / S06 |
| [F12-04](F12-04_timestamp-chuan-va-nang-cap-bang-chung-dai-han-conditional/technical-spec.md) | Timestamp chuẩn và nâng cấp bằng chứng dài hạn (conditional) | P2 / S09 |

## M13 — Document Verification

| ID | Capability | Phase / slice |
|---|---|---|
| [F13-01](F13-01_verify-doc-lap-tu-pdf/technical-spec.md) | Verify độc lập từ PDF | P0 / S06 |
| [F13-02](F13-02_chi-tiet-cert-revision-trust-time/technical-spec.md) | Chi tiết cert, revision, trust, time | P0 / S06 |
| [F13-03](F13-03_xuat-report-kiem-tra/technical-spec.md) | Xuất report kiểm tra | P1 / S09 |
| [F13-04](F13-04_xac-minh-bang-bo-cong-cu-doc-lap-offline-va-package/technical-spec.md) | Xác minh bằng bộ công cụ độc lập/offline và package | P1 / S09 |

## M14 — Evidence & Audit

| ID | Capability | Phase / slice |
|---|---|---|
| [F14-01](F14-01_audit-trail-nghiep-vu-va-an-toan/technical-spec.md) | Audit Trail nghiệp vụ và an toàn | P0 / S07 |
| [F14-02](F14-02_signing-evidence-va-completion-manifest/technical-spec.md) | Signing Evidence và completion manifest | P0 / S07 |
| [F14-03](F14-03_doi-soat-integrity-retention-va-dieu-tra/technical-spec.md) | Đối soát integrity, retention và điều tra | P1 / S09 |
| [F14-04](F14-04_goi-tai-ho-so-ky-chung-tu-va-du-lieu-form-theo-lo/technical-spec.md) | Gói tải hồ sơ ký, chứng từ và dữ liệu form theo lô | P1 / S09 |
| [F14-05](F14-05_retention-purge-hold-noi-bo-va-export-truoc-xoa/technical-spec.md) | Retention/purge, hold nội bộ và export trước xóa | P2 / S09 |
| [F14-06](F14-06_authoritative-internal-reference-va-doi-soat-ban-sao/technical-spec.md) | Authoritative internal reference và đối soát bản sao | P2 / S09 |

## M15 — Document Intelligence

| ID | Capability | Phase / slice |
|---|---|---|
| [F15-01](F15-01_trich-van-ban-pdf-theo-trang/technical-spec.md) | Trích văn bản PDF theo trang | P0 / S08 |
| [F15-02](F15-02_ocr-du-phong/technical-spec.md) | OCR dự phòng | P1 / S09 |
| [F15-03](F15-03_tom-tat-phan-loai-trich-xuat-co-xac-nhan/technical-spec.md) | Tóm tắt, phân loại, trích xuất có xác nhận | P0 / S08 |
| [F15-04](F15-04_so-sanh-noi-dung-giua-hai-phien-ban/technical-spec.md) | So sánh nội dung giữa hai phiên bản | P2 / S09 |
| [F15-05](F15-05_schema-trich-xuat-truong-tuy-chinh-va-batch-reprocess/technical-spec.md) | Schema trích xuất trường tùy chỉnh và batch reprocess | P2 / S09 |
| [F15-06](F15-06_ai-de-xuat-field-loai-agreement-cho-editor-va-template-builder/technical-spec.md) | AI đề xuất field/loại agreement cho Editor và Template Builder | P2 / S09 |
| [F15-07](F15-07_ai-review-contract-theo-playbook-phien-ban-hoa/technical-spec.md) | AI review contract theo playbook phiên bản hóa | P2 / S09 |
| [F15-08](F15-08_goi-y-sua-clause-redline-co-nguon-va-duyet-tung-thay-doi/technical-spec.md) | Gợi ý sửa clause/redline có nguồn và duyệt từng thay đổi | P2 / S09 |

## M16 — AI Assistant

| ID | Capability | Phase / slice |
|---|---|---|
| [F16-01](F16-01_hoi-dap-theo-mot-tai-lieu/technical-spec.md) | Hỏi đáp theo một tài liệu | P0 / S08 |
| [F16-02](F16-02_ai-trong-signing-portal/technical-spec.md) | AI trong Signing Portal | P0 / S08 |
| [F16-03](F16-03_tim-kiem-ngu-nghia-tren-kho-duoc-phep/technical-spec.md) | Tìm kiếm ngữ nghĩa trên kho được phép | P2 / S09 |
| [F16-04](F16-04_hoi-dap-nhieu-tai-lieu/technical-spec.md) | Hỏi đáp nhiều tài liệu | P2 / S09 |
| [F16-05](F16-05_in-context-assistant-cho-request-related-agreements-va-brief/technical-spec.md) | In-context assistant cho request/related agreements và brief | P2 / S09 |
| [F16-06](F16-06_action-proposal-va-handoff-cho-human-follow-up/technical-spec.md) | Action proposal và handoff cho human follow-up | P2 / S09 |

## M17 — Agreement Management

| ID | Capability | Phase / slice |
|---|---|---|
| [F17-01](F17-01_kho-hop-dong-hoan-tat-va-metadata/technical-spec.md) | Kho hợp đồng hoàn tất và metadata | P1 / S09 |
| [F17-02](F17-02_theo-doi-nghia-vu-da-xac-nhan/technical-spec.md) | Theo dõi nghĩa vụ đã xác nhận | P2 / S09 |
| [F17-03](F17-03_theo-doi-ngay-het-han-gia-han/technical-spec.md) | Theo dõi ngày hết hạn/gia hạn | P2 / S09 |
| [F17-04](F17-04_import-hop-dong-da-thuc-hien-tu-ben-ngoai-duplicate-ingestion/technical-spec.md) | Import hợp đồng đã thực hiện từ bên ngoài, duplicate & ingestion jobs | P1 / S09 |
| [F17-05](F17-05_party-registry-agreement-hierarchies/technical-spec.md) | Party registry & agreement hierarchies | P2 / S09 |
| [F17-06](F17-06_agreement-sets-smart-filters-va-quyen-chia-se-theo-pham-vi/technical-spec.md) | Agreement sets, smart filters và quyền chia sẻ theo phạm vi | P2 / S09 |
| [F17-07](F17-07_worksheets-phan-tich-danh-muc-hop-dong-ai-generated-columns/technical-spec.md) | Worksheets phân tích danh mục hợp đồng (AI generated columns) | P2 / S09 |
| [F17-08](F17-08_portfolio-dashboards-saved-reports-va-csv-export-co-quyen/technical-spec.md) | Portfolio dashboards, saved reports và CSV/export có quyền | P2 / S09 |
| [F17-09](F17-09_calendar-milestone-view-va-reminder-subscriptions/technical-spec.md) | Calendar/milestone view và reminder subscriptions | P2 / S09 |

## M18 — Notification

| ID | Capability | Phase / slice |
|---|---|---|
| [F18-01](F18-01_email-su-kien-ky-hoan-tat/technical-spec.md) | Email sự kiện ký/hoàn tất | P0 / S07 |
| [F18-02](F18-02_nhac-ky-va-canh-bao-het-han/technical-spec.md) | Nhắc ký và cảnh báo hết hạn | P1 / S09 |
| [F18-03](F18-03_hop-thong-bao-va-thiet-lap-ca-nhan/technical-spec.md) | Hộp thông báo và thiết lập cá nhân | P1 / S09 |
| [F18-04](F18-04_theo-doi-delivery-bounce-va-xu-ly-gui-lai-an-toan/technical-spec.md) | Theo dõi delivery, bounce và xử lý gửi lại an toàn | P1 / S09 |
| [F18-05](F18-05_delivery-nhieu-kenh-sms-whatsapp-va-fallback-email/technical-spec.md) | Delivery nhiều kênh SMS/WhatsApp và fallback email | P3 / S09 |
| [F18-06](F18-06_luu-tru-email-co-kiem-soat/technical-spec.md) | Lưu trữ email có kiểm soát | P3 / S09 |

## M19 — System Administration

| ID | Capability | Phase / slice |
|---|---|---|
| [F19-01](F19-01_quan-tri-trang-thai-tai-khoan/technical-spec.md) | Quản trị trạng thái tài khoản | P1 / S09 |
| [F19-02](F19-02_theo-doi-van-hanh-va-xu-ly-su-co-toi-thieu/technical-spec.md) | Theo dõi vận hành và xử lý sự cố tối thiểu | P1 / S09 |
| [F19-03](F19-03_thiet-lap-chinh-sach-an-toan-toan-he-thong/technical-spec.md) | Thiết lập chính sách an toàn toàn hệ thống | P2 / S09 |
| [F19-04](F19-04_phan-cap-quan-tri-va-feature-access-policy/technical-spec.md) | Phân cấp quản trị và feature access policy | P2 / S09 |
| [F19-05](F19-05_quan-ly-nhieu-workspace-account-duoc-uy-quyen-va-thao-tac-quan/technical-spec.md) | Quản lý nhiều workspace/account được ủy quyền và thao tác quản trị theo lô | P2 / S09 |
| [F19-06](F19-06_trang-trang-thai-cong-khai-va-thong-bao-su-co/technical-spec.md) | Trang trạng thái công khai và thông báo sự cố | P2 / S09 |

## M20 — Advanced Automation

| ID | Capability | Phase / slice |
|---|---|---|
| [F20-01](F20-01_quy-tac-chuyen-buoc-nghiep-vu-co-cau-hinh/technical-spec.md) | Quy tắc chuyển bước nghiệp vụ có cấu hình | P2 / S09 |
| [F20-02](F20-02_tu-dong-hoa-hau-ky-tich-hop-webhook/technical-spec.md) | Tự động hóa hậu ký/ tích hợp webhook | P3 / S09 |
| [F20-03](F20-03_no-code-designer-agent-thao-tac-tu-dong/technical-spec.md) | No-code designer/agent thao tác tự động | P3 / S09 |
| [F20-04](F20-04_workflow-instance-monitoring-pause-resume-cancel-reconcile/technical-spec.md) | Workflow instance monitoring, pause/resume/cancel/reconcile | P2 / S09 |
| [F20-05](F20-05_workflow-trigger-va-step-data-mapping-allowlist/technical-spec.md) | Workflow trigger và step data mapping/allowlist | P2 / S09 |
| [F20-06](F20-06_agent-studio-mo-phong-cau-hinh-playbook-multi-step-proposal-hu/technical-spec.md) | Agent Studio mô phỏng: cấu hình playbook, multi-step proposal, human review | P3 / S09 |
| [F20-07](F20-07_automation-execution-analytics-va-audit-reliability-views/technical-spec.md) | Automation execution analytics và audit/reliability views | P2 / S09 |

## M21 — Web Forms & Document Generation

| ID | Capability | Phase / slice |
|---|---|---|
| [F21-01](F21-01_web-forms-builder-schema-nhieu-trang-va-dieu-kien-hien-thi/technical-spec.md) | Web Forms builder, schema nhiều trang và điều kiện hiển thị | P2 / S09 |
| [F21-02](F21-02_tao-form-tu-template-native-pdf-va-ai-schema-proposal/technical-spec.md) | Tạo form từ template/native PDF và AI schema proposal | P2 / S09 |
| [F21-03](F21-03_form-instances-link-email-prefill-va-standalone-submissions/technical-spec.md) | Form instances, link/email, prefill và standalone submissions | P2 / S09 |
| [F21-04](F21-04_map-du-lieu-form-sang-envelope-template-draft-va-handoff-signi/technical-spec.md) | Map dữ liệu form sang envelope/template draft và handoff signing | P2 / S09 |
| [F21-05](F21-05_dynamic-document-generation-template-typed-placeholders-va-tab/technical-spec.md) | Dynamic Document Generation template, typed placeholders và tables | P2 / S09 |
| [F21-06](F21-06_docgen-render-jobs-preview-to-immutable-version/technical-spec.md) | DocGen render jobs & preview to immutable version | P2 / S09 |

## M22 — Agreement Desk, CLM & Integrations

| ID | Capability | Phase / slice |
|---|---|---|
| [F22-01](F22-01_agreement-desk-request-intake-task-board-va-assignment/technical-spec.md) | Agreement Desk request intake, task board và assignment | P2 / S09 |
| [F22-02](F22-02_clause-library-versioned-review-playbooks/technical-spec.md) | Clause library & versioned review playbooks | P2 / S09 |
| [F22-03](F22-03_negotiation-workspace-comment-redline-va-revision-comparison/technical-spec.md) | Negotiation workspace, comment/redline và revision comparison | P2 / S09 |
| [F22-04](F22-04_human-approvals-finalization-handoff-to-signing-lifecycle/technical-spec.md) | Human approvals, finalization & handoff to signing lifecycle | P2 / S09 |
| [F22-05](F22-05_connector-connected-fields-extension-adapter-source-data-snaps/technical-spec.md) | Connector/Connected Fields & extension adapter (source data snapshot + export control) | P3 / S09 |
| [F22-06](F22-06_scoped-agreement-apis-mcp-compatible-read-proposal-adapter/technical-spec.md) | Scoped Agreement APIs / MCP-compatible read/proposal adapter | P3 / S09 |

