# D01.03 — Actors, Personas & quyền nghiệp vụ

Các actor là vai trò theo ngữ cảnh, không phải tất cả là một loại tài khoản. Một người có thể vừa MEMBER vừa là SENDER ở hồ sơ mình sở hữu; RECIPIENT/APPROVER là assignment của envelope; VERIFIER là vai trò của người kiểm tra độc lập, không mặc định có tài khoản.

| Actor | Persona/nhu cầu | Quyền mặc định | Không được cấp mặc định |
|---|---|---|---|
| GUEST | Người mới, chưa xác minh email | Đăng ký/đăng nhập/xác minh email, dùng public verifier | Doc library, nội dung envelope |
| MEMBER | Nhân viên hoặc cá nhân | Workspace được cấp; đọc tài liệu theo ACL, tạo nháp nếu có quyền | Tài liệu tenant khác, admin |
| SENDER | Người khởi tạo yêu cầu ký | Tạo/sửa nháp, gửi, theo dõi, hủy nếu đủ điều kiện, tải bản mình được cấp | Dùng private key recipient, sửa bản đã gửi |
| RECIPIENT | Người ký nội bộ hoặc bên ngoài | Chỉ tài liệu và field được gán, đọc/điền/ký/từ chối đúng lượt; tải bản sau hoàn tất theo chính sách | Toàn bộ workspace, kho AI, field của người khác |
| APPROVER | Người rà soát trước ký | Xem hồ sơ được gán; chấp thuận/từ chối ở bước nghiệp vụ | Ký số thay người khác; approval không tự là chữ ký |
| OWNER | Chủ workspace, giữ quyền transfer theo quy tắc | Quản trị phạm vi được phép; owner cá nhân immutable; org giữ owner active cuối | Key, nội dung ngoài ACL, self-cert |
| ORG_ADMIN | Quản trị thành viên được phân quyền, không đồng nhất OWNER | Quản membership, vai trò, ACL trong tenant; audit có phạm vi | Private key và tài liệu ngoài quyền, vượt tenant |
| SYSTEM_ADMIN | Vận hành ứng dụng | Chính sách, vận hành, khóa tài khoản, xử lý sự cố theo quyền riêng | Đọc hàng loạt hợp đồng, truy xuất khóa, ký thay |
| VERIFIER | Người nhận bản ký/kiểm tra viên | Cung cấp PDF và trust profile để kiểm tra chữ ký; không cần tham gia tenant | Rò rỉ thông tin ngoài bản đã cung cấp, truy vấn kho nội bộ |
| SERVICE | Tiến trình được cấp quyền tối thiểu (notification, AI, signing, verification) | Chỉ chức năng và đối tượng trong phạm vi job | Quyền người dùng bao quát, quyền dùng khóa của AI |

## Permission model đề xuất
Phân quyền theo capability + tài nguyên trước khi truy cập, không dựa vào ẩn button. Workspace cá nhân là một phạm vi sở hữu riêng; org là workspace có membership. ACL áp dụng tại document/envelope và quyền đọc phiên bản. Recipient assignment chỉ cấp truy cập phiên bản đã gán; sau khi kết thúc, truy cập lịch sử theo chính sách riêng, không đồng nghĩa chia sẻ thư viện.

| Capability | Cấp quyền đề xuất | Điều kiện kiểm tra |
|---|---|---|
| workspace.manage | ORG_ADMIN | active membership cùng workspace |
| member.invite / role.manage | ORG_ADMIN | không tự vượt quyền; bảo vệ OWNER ACTIVE cuối; emergency disable recovery OPEN |
| document.create / read / edit / share | MEMBER/SENDER theo ACL | tenant + quyền cụ thể + trạng thái |
| envelope.create / send / cancel | SENDER hoặc delegated manager | owner/delegated + trạng thái hợp lệ |
| assigned_document.read / field.fill | RECIPIENT/APPROVER | token/session đúng assignment, version, trạng thái |
| signature.authorize | RECIPIENT | định danh/cert phù hợp, MFA mới, consent, đúng lượt |
| certificate.request | MEMBER/RECIPIENT có danh tính phù hợp | người được cấp, quy trình xác minh |
| certificate.issue / revoke | quản trị PKI được ủy quyền riêng | danh tính/ lý do và audit; không ORG_ADMIN mặc nhiên |
| verification.run | VERIFIER | không làm lộ kho tenant; file và trust inputs |
| ai.document.query | MEMBER/RECIPIENT theo ACL | phiên bản đã được phép đọc; không vượt tenant |
| ai.repository.query | MEMBER có capability | filter ACL trước retrieval, recheck trước trả lời |
| audit.read | tài nguyên owner/ORG_ADMIN được phép | chỉ dữ liệu trong phạm vi và redaction |
| admin.operate | SYSTEM_ADMIN | least privilege; không quyền ký/đọc nội dung mặc định |

Persona ưu tiên: sinh viên/cá nhân gửi tài liệu, nhân viên phụ trách hợp đồng, bên đối tác bên ngoài, auditor/giảng viên thử verifier. Không đồng nhất role nghiệp vụ với danh tính pháp lý, MFA hoặc certificate subject. Quy trình enrollment đối tác cần chọn phương án tại DEC-03.

## D01 v1.0 amendment — role/permission boundaries
- PKI_OPERATOR: tách khỏi sender/signer; duyệt fixture identity và revoke theo lifecycle, không sign thay hoặc dùng generic Transit credential. User/GVHD chưa chọn cách triển khai KYC thực tế; synthetic only.
- RECIPIENT bên ngoài có account riêng, verified email và scoped grant; invite token không phải session hoặc signature grant, no implicit membership. Đọc trước cert theo scope; ký phải enrollment+active cert+fresh MFA+explicit consent.
- Advanced viewer/CC/approver/carbon-copy, signing group, delegator, template admin, bulk sender, workflow designer, integrator service principal là role/assignment/capability đề xuất, không cấp implicit quyền ký. Mỗi action kiểm tenant/resource, policy, invite/assignment/route và current state; role nâng cao không tương đương CA admin.
- AI: S12 owner/reviewer có ai.metadata.review mới confirm metadata; S23 recipient read-only summary/Q&A exact snapshot; API permissions enforced ngoài model. No auto signing/ACL/email/transitions.
