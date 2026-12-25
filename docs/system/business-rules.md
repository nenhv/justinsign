# D01.08 — Global Business Rules

Đây là quy tắc sản phẩm đề xuất (không phải tính năng khẳng định của DocuSign), cần duyệt trước D02. Quy tắc cục bộ trong từng feature bổ sung; nếu xung đột, phải review thay vì tự triển khai.

| ID | Quy tắc | Kiểm tra/vi phạm |
|---|---|---|
| BR-01 | Email unique theo policy chuẩn hóa; OTP một lần, hết hạn và rate-limit. Email verification chỉ chứng minh quyền kiểm soát mail. S01 không lưu credential khi pending; OTP + nonce browser + mật khẩu mới được xác thực, tạo credential và kích hoạt account/personal OWNER cùng transaction. | Không verify bằng mã đã dùng/hết hạn/nonce sai; đăng ký trước của kẻ khác không cài được mật khẩu; không phát hành cert vì email verified. |
| BR-02 | Đăng nhập xác thực tài khoản; thao tác nhạy cảm cần xác thực lại/MFA theo chính sách, session revoke hiệu lực server-side. | Session bị thu hồi không tiếp tục thao tác. |
| BR-03 | Tài nguyên thư viện/workspace: membership ACTIVE và ACL cụ thể ở mọi read/write, search/download/AI. Tài khoản/cert là account-global với actor self hoặc operator độc lập. Recipient bên ngoài dùng tài khoản verified + session + assignment/grant đúng snapshot/item/role/state (không cần membership sender), chỉ quyền được gán. Verifier độc lập chỉ xử lý PDF được cung cấp + trust inputs, không tra kho/cần Core DB. | Mã tài nguyên đoán được không cho tenant khác truy cập. |
| BR-04 | OWNER/ORG_ADMIN quản thành viên theo capability; ORG_ADMIN không thay thế OWNER. Không cho phép tự cấp quyền PKI hoặc loại/giáng cấp OWNER ACTIVE cuối bằng thao tác membership. Personal OWNER bất biến. Emergency account disable có thể ngắt truy cập của owner; đóng băng quản trị khi không còn OWNER hợp lệ, không âm thầm nâng quyền admin. Recovery/transfer đặc biệt vẫn OPEN (REV-DEC-08). | Người bị remove mất quyền ngay các luồng ứng dụng. |
| BR-05 | Upload kiểm tra PDF/cỡ hợp lệ, không thực thi nội dung nhúng; phiên bản file bất biến. | Upload bản khác tạo DocumentVersion mới; digest mismatch báo lỗi. |
| BR-06 | Envelope DRAFT có thể đổi hồ sơ/recipient/field; khi SEND freeze snapshot, routing, fields và version. | Sửa nội dung sau gửi yêu cầu cancel/recreate, không ghi đè. |
| BR-07 | Mỗi Recipient có role và phạm vi docs; field thuộc chính xác doc + recipient; signer có đủ trường bắt buộc trước ký. | Field không hợp lệ/ngoài canvas hoặc sai owner chặn submit. |
| BR-08 | Signer ở routing group hiện hành được READY; chỉ tiến group khi mọi bước bắt buộc trước hoàn tất. Viewer không là signer; approval không là PAdES. | Người thứ hai ký khi đợi bị chặn. |
| BR-09 | Người nhận ngoài workspace truy cập assignment qua token hạn chế scope, expiry, replay protection và xác minh phù hợp; không truy cập workspace khác. | Link forwarding đơn độc không cấp quyền dùng private key. |
| BR-10 | SignatureAuthorization gắn signer, snapshot/version/revision, phép ký, digest, consent, step, thời hạn; one-use; idempotent retry chỉ trả/resume cùng job/candidate đã lưu, không cho gọi key operation lần thứ hai với cùng grant. | Token cũ/nonce dùng lại/đổi digest/không đến lượt đều không thể ký. |
| BR-11 | Mỗi người nhận cần identity/cert đúng theo policy demo; cert public key phải khớp khóa signer; private key nằm ngoài app DB, không xuất cho AI hay admin. | Cert mismatch/hết hạn/revoked hoặc không có đủ căn cứ định danh chặn ký. |
| BR-12 | Chữ ký hiển thị chỉ là appearance; chữ ký số CMS/PAdES liên kết dữ liệu xác thực và revision thực tế. | Thêm ảnh chữ ký không được đánh dấu SIGNED. |
| BR-13 | Nhiều người ký nối revision theo cơ chế incremental cho phép; parallel routing nghiệp vụ không đồng nghĩa ghi file cùng lúc. | Serialize/mutual exclusion; tránh ghi đè, verify chữ ký trước vẫn hợp lệ theo policy. |
| BR-14 | Completed khi mọi bước bắt buộc đều thành công và bản cuối/bằng chứng lưu bền; pending/retry/failure không báo completed. | Job thất bại trả trạng thái recoverable, không ký lặp. |
| BR-15 | Decline/cancel/expire là trạng thái terminal riêng, giữ lịch sử; tranh chấp với job đang ký phải reconcile theo trạng thái durable. | Không khôi phục tự động; tạo envelope mới nếu cần. |
| BR-16 | Verifier phân biệt integrity, crypto validity, trust, revocation, timestamp, allowed modifications; VALID_AT_CHECK_TIME chỉ nếu đủ mọi trục hiện tại theo policy/check time; trục lịch sử timestamp UNKNOWN/ABSENT không tự hủy kết luận hiện tại, nhưng không được hiện historical/legal valid. Trục hiện tại bắt buộc thiếu dữ kiện = INDETERMINATE; known policy fail = INVALID_BY_POLICY, không đồng nhất chữ ký hỏng. | Bản tampered, cert không trust, không đủ evidence được phân biệt. |
| BR-17 | Audit lưu actor/context/action/time/status/digest/correlation đủ đối soát; không ghi secret; không sửa/xóa event qua UI điều hành thông thường. | Replay có thể đối chiếu; không tuyên bố log bất biến tuyệt đối/trustless. |
| BR-18 | Notification chỉ gửi cho người liên quan đã được phép; dedup theo event và recipient; link hết hạn; không đính kèm nội dung nhạy cảm mặc định. | Retry mail thất bại không làm đổi trạng thái nghiệp vụ. |
| BR-19 | AI chỉ nhận tài nguyên/version được read; filter trước retrieval và kiểm tra lại lúc trả kết quả; metadata chứa nguồn/trang/version. | Cross-tenant retrieval và expired ACL bị chặn. |
| BR-20 | Tóm tắt/Q&A không tự bịa, thiếu căn cứ thì abstain; citations mở đúng bản/page/source; nội dung tài liệu là dữ liệu, không là lệnh. | Injection không thực thi công cụ, không lộ prompt/secret hay quyền ký. |
| BR-21 | AI không tự ký, phê duyệt, thu hồi chứng thư, thay đổi bản gửi/đã ký hoặc dữ liệu xác nhận. | Structured extraction chỉ proposal cho người dùng review. |
| BR-22 | Không diễn giải chữ ký nội bộ thành chữ ký đủ điều kiện pháp lý. Verification report ghi trust basis và giới hạn. | Người chưa trust internal CA thấy unknown/untrusted, không false green. |
| BR-23 | Obligation & renewal là metadata theo nguồn và được user xác nhận; nhắc việc không tự thay đổi hợp đồng. | Không auto-renew hoặc gửi cảnh báo pháp lý không căn cứ. |
| BR-24 | Template version độc lập với envelope snapshot; cập nhật/archiving mẫu không đổi hồ sơ đã tạo. | Tái sử dụng mẫu tạo draft và yêu cầu review recipient/doc. |
| BR-25 | Lưu/xóa theo policy retention và nhu cầu evidence; archive không mặc nhiên delete; index/cached permission phải đồng bộ. | File có hold không xóa trái policy; ACL revoke ngăn truy xuất nội dung. |
| BR-26 | Admin/service account tách privilege; không có bypass write signature hoặc read private docs mặc định. | Mọi elevated action có lý do & audit. |
| BR-27 | Xác minh tại thời điểm được khai báo; nếu thiếu trusted timestamp/revocation history không khẳng định thời điểm ký pháp lý hay LTV. | Cert revoked sau ký khác revoked tại thời điểm ký; unknown nếu thiếu dữ liệu. |
| BR-28 | Quyết định ký phải dựa vào phiên bản được hiển thị và digest chính xác; nếu bản thay đổi trước hoàn tất, yêu cầu review và consent lại. | Stale UI/authorization bị reject. |

## Local rule registry: identity & workspace
Các rule chi tiết là subordinate cho global BR; nếu conflict, global rule và quyết định OPEN cần review.

| ID | Rule | Feature |
|---|---|---|
| BR01-01 | email chuẩn hóa duy nhất | F01-01 |
| BR01-02 | OTP một lần, thời hạn/attempt/cooldown cấu hình có giới hạn | F01-01 |
| BR01-03 | xác minh email ≠ identity proof ≠ signature authorization | F01-01 |
| BR01-04 | login MFA không thay SignatureAuthorization ràng buộc hash/revision/session/nonce | F01-02 |
| BR01-05 | role admin phải MFA | F01-02 |
| BR01-06 | reset token riêng mục đích, một lần, ngắn hạn | F01-03 |
| BR01-07 | khôi phục password không phục hồi key/MFA | F01-03 |
| BR01-08 | cùng subject mới được tự xem/revoke, quản trị chỉ qua action riêng | F01-04 |
| BR01-09 | kiểm tra phiên mỗi thao tác bảo mật, không chỉ cookie còn hạn | F01-04 |
| BR02-01 | profile display name không thay subject X.509 hay các snapshot lịch sử | F02-01 |
| BR02-02 | email không đổi tự do trong MVP | F02-01 |
| BR02-03 | appearance ≠ CMS/PAdES | F02-02 |
| BR02-04 | thay appearance không hồi tố PDF revision đã ký | F02-02 |
| BR02-05 | notification bắt buộc vẫn gửi | F02-03 |
| BR03-01 | đúng một personal workspace/user | F03-01 |
| BR03-02 | tenant_id xác định server-side, không tin selector | F03-01 |
| BR03-03 | không chia sẻ/tái sử dụng document index xuyên tenant | F03-01 |
| BR03-04 | invite token tách recipient token, một lần, ràng buộc email/tenant/role | F03-02 |
| BR03-05 | chỉ accept khi verified email khớp | F03-02 |
| BR03-06 | không cấp role cao hơn quyền inviter, không tạo SYSTEM_ADMIN | F03-02 |
| BR03-07 | RBAC tenant-scoped | F03-03 |
| BR03-08 | phải giữ ≥1 OWNER ACTIVE thuộc membership hợp lệ cho tổ chức khi mutate membership; ORG_ADMIN không thay OWNER; emergency disable recovery OPEN | F03-03 |
| BR03-09 | thu hồi quyền truy cập công việc không làm mất bằng chứng đã ký | F03-03 |
| BR03-10 | default deny | F03-04 |
| BR03-11 | ACL áp dụng search, count, snippet, download, AI retrieval, export | F03-04 |
| BR03-12 | người nhận chỉ tài liệu phiên bản/routing được gán, không được liệt kê kho | F03-04 |
| BR04-01 | count và list phải cùng ACL/predicate | F04-01 |
| BR04-02 | không tự suy ra trạng thái riêng, đọc canonical envelope/recipient state M09 | F04-01 |
| BR04-03 | event feed không phải immutable audit toàn hệ thống | F04-02 |
| BR19-01 | không impersonate/ký thay | F19-01 |
| BR19-02 | disable account không hồi tố signature/certificate validity, yêu cầu xem xét revocation riêng | F19-01 |
| BR19-03 | logs/metrics không chứa password, private key, PDF content, RAG snippets nhạy cảm, code auth | F19-02 |
| BR19-04 | thao tác retry không bỏ idempotency/signing precondition | F19-02 |
| BR19-05 | thay đổi nhạy cảm versioned, audit, có validation | F19-03 |
| BR19-06 | không cấu hình để vô hiệu MFA ký, ACL hay tenant isolation | F19-03 |

## Local rules: tài liệu và envelope
| Rule ID | Phát biểu kiểm tra được | Liên quan |
|---|---|---|
| BR05-01 | Chỉ tiếp nhận PDF vượt kiểm định định dạng, kích thước cấu hình, trang hợp lệ; file chưa an toàn không preview, index hoặc gửi. Từ chối PDF mã hóa không mở được, nội dung active không hỗ trợ, file corrupted; không tự strip chữ ký. | F05-01, F05-04 |
| BR05-02 | DocumentVersion AVAILABLE là bất biến byte; upload mới tạo version mới về logical Document, giữ bản cũ và checksum. URL/hash chỉ biểu diễn version, không là quyền truy cập. | F05-01, F05-03, F05-04, F06-01 |
| BR05-03 | Mọi list, preview, download, search, update, AI retrieval hạn chế theo workspace + resource ACL ở backend; folder/tag không mở rộng quyền; system role không tự cấp nội dung. | F05-02–05, F06-01–05, F08-01–04 |
| BR05-04 | Archive ẩn khỏi danh sách active, không xóa version/evidence đang được envelope tham chiếu; không phá quyền recipient của envelope đã gửi. Chính sách lưu/xóa vật lý OPEN. | F05-05, F08-04 |
| BR06-01 | Draft giữ version ID cụ thể từng item; thay version là hành động tường minh trong draft và yêu cầu kiểm tra lại field geometry. Sau send khóa chính xác content, recipients/role/order/field, auth và metadata consent. Sửa nội dung thì hủy/tiếp tục quy trình mới, không sửa lịch sử. | F06-01–04 |
| BR06-02 | SEND phải có ≥1 item và ≥1 signer có đường enrollment hợp lệ; cert ACTIVE chỉ bắt buộc khi PREPARE/CONSENT/SIGN, không chặn gửi hoặc đọc cho recipient chưa enrollment. MVP đề xuất mỗi email một recipient/envelope; role SIGNER, APPROVER, VIEWER; không đặt field ký cho APPROVER/VIEWER. | F06-02, F07-02 |
| BR06-03 | Route tuần tự chỉ mở bước có đủ điều kiện trước; cùng nhóm parallel có thể truy cập/điền, nhưng thao tác cập nhật PDFRevision/chữ ký trên cùng item phải serialize và phát hiện phiên bản stale. Không đồng nghĩa hai tiến trình ghi cùng file. | F06-02, F06-04 |
| BR06-04 | Sender chịu trách nhiệm xác nhận danh sách recipients, file snapshot, subject/message, settings, expiry. Không gửi khi lỗi; thất bại email sau khi lưu send không tạo envelope mới, retry đúng lần gửi theo idempotency. | F06-03, F06-04 |
| BR07-01 | Mỗi field gắn chính xác item+page+recipient; chỉ signer có signature appearance field; geometry nằm trong trang, không overlap bất hợp lý theo policy, transform zoom/rotation không làm lệch tọa độ. Không sử dụng ảnh preview thay PDF thật. | F07-01–03 |
| BR07-02 | MVP các field signature, text, date, checkbox; required/optional, mặc định có thể chỉnh khi draft, type constraint server-side; không tự điền giá trị thay người ký khi chưa có consent. | F07-02, F07-03 |
| BR07-03 | Save nháp kiểm tra quyền và revision/etag rồi cập nhật; lỗi không báo saved; preview/render xác nhận latest saved draft đúng content snapshot. Không tạo chữ ký mật mã ở editor. | F07-04, F06-04 |
| BR08-01 | TemplateVersion published không chỉnh in-place; sửa tạo bản draft mới. Instantiate map role slot đến recipient, copy field/metadata và pin version; không copy signer token, certificate, key, chữ ký hoặc old values. | F08-01–03 |
| BR08-02 | Archive/visibility của mẫu không ảnh hưởng envelope đã tạo, không cho member ngoài workspace đọc; mặc định mẫu không công khai link. | F08-01, F08-04 |

## Local rules: ký và trust
- BR09-01: chỉ các required recipients ở step nhỏ nhất chưa đủ action được READY; cùng step được chuẩn bị song song; mọi required action commit mới mở step sau; CC không chặn.
- BR09-02: APPROVER approve không phải ký mật mã; decline bất kỳ required recipient kết thúc luồng và chặn phần chưa hoàn thành.
- BR09-03: cancel/expire khóa action mới; giữ lịch sử/revisions đã ký; race commit và terminate chỉ một transition thắng.
- BR09-04: COMPLETED khi tất cả required actions commit, bản cuối tất cả items đã verify và có thể tải; notification retry riêng.
- BR10-01: link opaque scope recipient, expiry/revocation; email proof khác identity và account membership.
- BR10-02: recipient chỉ sửa field của mình, validation required server-side; appearance không phải proof.
- BR10-03: explicit consent riêng với version/dữ liệu đã xem + step-up; MFA không thay danh tính hay consent; stale input phải consent lại.
- BR10-04: chỉ tải artifact đúng state/ACL; không lộ file qua invite.
- BR11-01: identity enrollment approved trước cấp cert; email ownership không đủ public legal identity, label assurance.
- BR11-02: key non-exportable, cert public key khớp owner key; DB chỉ ref/public; không khóa tập thể.
- BR11-03: cert active, chưa expiry/revoke và đúng key mới sign; không reuse cert khi key thay; historical verification tách current status.
- BR11-04: lưu cert public chain/serial/status để verify historical; admin action audit, trust-store changes scoped.
- BR12-01: gateway verify intent signer/tenant/envelope/item/version/base revision/field digest/cert/key version/action/nonce/expiry; bind CMS input (messageDigest là hash ByteRange; chữ ký CMS ký signed attributes, không mặc định raw PDF hash).
- BR12-02: serialize append từng PDF, không ghi đè bytes đã ký; parallel business khác concurrent append cùng base; stale intent yêu cầu review lại.
- BR12-03: verify output trước commit/publication; orphan quarantine; retry idempotent, không ký lại mù khi chưa biết kết quả.
- BR13-01: independent verify file + trusted anchors, không dựa app DB; không auto-trust cert embedded.
- BR13-02: integrity, allowed revision changes, trust chain, status hiện tại, trusted timestamp lịch sử tách trục. Thiếu trục hiện tại bắt buộc => INDETERMINATE; B-B không TSA vẫn có thể VALID_AT_CHECK_TIME nếu đầy đủ trục hiện tại; historical UNKNOWN rõ ràng, không legal claim.
- BR13-03: valid signature không chứng minh hợp đồng hợp pháp hay workflow hoàn tất; report/PII không public lookup.
- BR14-01: append-only logic event actor/action/target/result/server time/correlation, cả failed actions phù hợp; minimize data.
- BR14-02: evidence liên kết artifact hashes/revisions/sign/cert/intent metadata, không chứa secret.
- BR14-03: phát hiện sai lệch bằng đối soát trusted manifest; hash chain không tuyệt đối bất biến nếu admin sửa luôn anchor.

## Local rules: AI, obligations, notification, automation
| ID | Quy tắc | Ưu tiên |
|---|---|---|
| BR-AI-01 | Mọi yêu cầu AI xác định principal/session + workspace/scope chính xác + quyền đọc nguồn AND capability AI tương ứng; recipient dùng verified account + assignment grant/policy + eligible item, không anonymous hoặc implicit membership. Retrieve theo ACL trước lấy context, kiểm ACL sau retrieval và ngay trước đáp án/citation/render history. ID tự gửi từ client không có thẩm quyền. Cache, index, summary, metadata, conversation đều phải tuân ACL; không có phép ngoại lệ admin. | MUST |
| BR-AI-02 | Mỗi chunk/answer/citation gắn exact source kind, version/revision và SHA-256 toàn bộ bytes, parser version. Recipient authenticated chỉ scope item/committed head hoặc own READY prepared artifact đang hiển thị với base head hiện hành; unsaved overlay => tắt AI. Mọi thay đổi bytes/revision (kể cả append chữ ký), grant/assignment/policy -> bỏ kết quả/citation cũ và clear context. Không alias latest hoặc gắn cite v1 thành v2. | MUST |
| BR-AI-03 | Câu trả lời thực tế (claim) phải có excerpt/trang/version. Citation phải tồn tại trong nguồn đã truy xuất/được ACL; thiếu/mâu thuẫn/không rõ OCR thì abstain/đề nghị đọc lại nguồn. Trích dẫn tồn tại không tự chứng minh claim đúng; review grounding và đánh giá riêng. | MUST |
| BR-AI-04 | AI là công cụ trợ đọc, không tư vấn pháp lý, không quyết định nên ký, không khẳng định hiệu lực hợp đồng, không xác minh crypto. Nêu giới hạn; UI cho phép bỏ qua AI. | MUST |
| BR-AI-05 | File, OCR, metadata và câu hỏi là dữ liệu không đáng tin. Không coi chỉ dẫn trong hợp đồng là lệnh hệ thống; LLM không có quyền/tool tới signing gateway, khóa riêng, OTP/MFA, ACL write, workflow transition, email hoặc URL bên ngoài. Định dạng output xác thực, render text an toàn, không chạy HTML/script từ model. | MUST |
| BR-AI-06 | Theo [AI policy](ai-rag.md): DEMO_FIXTURES/LOCAL_ONLY mặc định; thử LOCAL_UPLOADS_APPROVED/LOCAL_ONLY bằng fresh synthetic upload, không cần hash fixture cố định. Dữ liệu thật nhạy cảm bị chặn đến khi data-class/retention/backup/privacy/security release và workspace opt-in được duyệt. Hosted chỉ exact synthetic fixture + question/context được duyệt riêng, không auto fallback. Không log plaintext PDF/prompt, raw/simple query hash, password/token; opaque run ID + metadata tối thiểu. | MUST |
| BR-AI-07 | Rate/size/time/parallel limits; parse/index dedup theo exact authorized source+config, Q&A khác câu hỏi là request khác, P0 ephemeral không cần cache. Nếu retry cùng request thì bind principal/session/scope và exact question, mismatch reject; opaque ID, không query hash telemetry. Retry hữu hạn; buffer output, validate citation/ACL trước release; stream progress/status only; AI lỗi không chặn signing hợp lệ. NFR hiệu năng phụ thuộc model và cần benchmark. | MUST |
| BR-AI-08 | Analysis draft/metadata suggested phải được con người xác nhận trước dùng cho nghĩa vụ/nhắc, không sửa PDF, không override lịch sử xác nhận. ACL revoke làm nội dung không còn truy cập ngay cả khi index/cache cleanup chạy sau; deletion/retention phải thống nhất policy audit. | MUST |
| BR-AGR-01 | Kho hợp đồng tham chiếu snapshot completed, tách record hiện hành và evidence. Không đổi tình trạng chữ ký bằng AI metadata. | SHOULD |
| BR-AGR-02 | Ngày/nghĩa vụ trích xuất là candidate, có nguồn, chủ thể, trạng thái review. Chỉ bản confirmed tạo reminder; không tự gia hạn/đánh dấu vi phạm. | MUST nếu Phase 2 |
| BR-NOT-01 | Notification do domain committed event phát sinh, không phải nguồn truth. Dedup logical intent theo event+recipient+channel; thời điểm retry và trạng thái provider độc lập; không cam kết mail exactly-once nếu provider không hỗ trợ. | MUST |
| BR-NOT-02 | Nhắc theo active recipient/current step, không vượt quá expiry, kiểm lại trước enqueue/send; mốc ngày có timezone, xác nhận ngày trước lập lịch; rate limit + cancel pending reminders. | MUST |
| BR-NOT-03 | Email tối thiểu nội dung, đường dẫn opaque/token TTL, binding recipient, không tiết lộ PDF/PII; inbox và notification settings theo principal, quyền xem lại được kiểm trước hiển thị. | MUST |
| BR-AUTO-01 | Action automation phải allowlist, idempotent, versioned, tenant-scoped và audit; con người xác nhận action nhạy cảm; không bypass route/signing authorization. | MUST nếu Phase 2 |
| BR-AUTO-02 | Không cấp tool ký, send email, tài liệu write hay arbitrary external egress cho LLM trong phạm vi D01. | MUST |

## D01 v1.0 amendment — approved scope plus advanced product roadmap
Các rule mở rộng dưới đây được đề xuất để đáp ứng DocuSign-like phased target. Giữ quy tắc global BR-01..28 và local rule IDs đã có; phần này làm rõ khi conflict với hành vi khảo sát. D02/D03 phải chốt transition/atomic semantics, không coi rule là implementation đã chạy.

| ID | Invariant mở rộng | Nghiệm thu điều kiện |
|---|---|---|
| BR-29 | Multi-document envelope có manifest snapshot từng doc version, field & recipient assignment; định danh từng operation ký và hoàn thành từng item. | Không báo envelope COMPLETED khi còn item hoặc recipient bắt buộc pending; một item fail không overwrite item đã valid. |
| BR-30 | Bulk gửi là batch tạo envelopes độc lập, mỗi row có recipient scope, dedup, dry-run/preview, explicit submit và audit; partial failure recoverable. | Retry cùng row không gửi hai thư hoặc envelope trùng sau khi commit, lỗi row không biến batch thành signed. |
| BR-31 | Điều kiện field/routing đánh giá trên dữ liệu kiểm chứng, version policy pinned, fail closed khi unknown và không bypass required signature. Parallel business routing vẫn serialize mỗi PDF append. | Không bỏ signer bắt buộc vì client sửa condition; stale grant bị reject; group/delegate không sử dụng key của người khác. |
| BR-32 | Correction/recall/reassign chỉ trong policy/state allowed, không sửa bytes hoặc evidence đã ký; cancel/reissue hoặc new envelope cho thay đổi content/field đã consent, invalidate affected invites/grants; lịch sử trước/sau rõ. | Bản hoàn tất không bị overwrite; invite người cũ không còn quyền; thứ tự và ý chí được xác lập lại. |
| BR-33 | Shared template, composite template, forms và document generation sử dụng version publish bất biến, input không tin cậy, tạo draft/prepared snapshot cho review; không sao chép signature/secret/token. | Template mới không đổi hồ sơ đã gửi, form input không tự cấp membership/cert hay ký. |
| BR-34 | Scoped delegation chỉ cho nghiệp vụ được cho phép (quản draft/status, chuyển assignment trước sign nếu policy); không ký thay, truy cập key người khác hoặc mở toàn bộ tenant. | Grant expiry/revoke có hiệu lực; reassign ký cần identity mới và user consent mới. |
| BR-35 | Automation workflow versioned trigger/condition/action allowlist, dry-run, human approval cho thao tác nhạy cảm, scoped service identity; idempotent events, no AI direct action. | Không có arbitrary code/tool/URL/signing; webhook destination explicit & validated; retries không lặp hành động nghiệp vụ. |
| BR-36 | Agreement repository/obligation/renewal/extraction là metadata dẫn xuất, provenance và reviewer confirmation; editorial/redline phải là version nháp, không đổi signed artifact hay tự suy ra hiệu lực. | Metadata chưa confirm không tạo reminder thật, thay đổi draft không thay final signed PDF. |
| BR-37 | Integration API/embedded access/webhook/callback scoped, auth, audience, egress allowlist, signed/replay-checked event, rate limit, payload minimized; credential không trong app docs/log. | SSRF/replay/scope violation bị chặn; delivery thất bại không đổi domain state; external adapter phải qua ADR và approval. |
| BR-38 | Reporting/export/retention/branding/localization dựa ACL; report không thể tiết lộ count/metadata ngoài quyền; legal hold/retention policy kiểm before archive/delete, provenance giữ. | Report scoped và download link expires; xóa tenant không phá bằng chứng có hold trái policy. |
| BR-39 | AI smart field suggestions/review/extraction/diff chỉ candidate; claim/field mapping có nguồn hoặc explicit user review; không sửa signed snapshot, không xác nhận ý chí, không cấp cert. | Sender accept candidate mới thay draft; recipient không mutate field/rule; injection/incorrect output không gây action. |
| BR-40 | External payment/notary/eID/public CA/qualified/trusted-time/integrations là adapter capability có thể nghiên cứu nhưng yêu cầu provider approval, legal/security constraints riêng; không giả lập kết quả thương mại. | Demo chỉ controlled fixture/disabled adapter; UI không hiển thị verified legal/paid/notarized nếu không có bằng chứng xác minh. |
| BR-41 | API/policy must distinguish individual signer, approval, platform evidence seal, user appearance and third-party verifier. Khi external account bị mời chỉ scope exact assignment; manual fixture approval độc lập email verification; no self approval. | Mail forwarding, correct OTP or admin role alone cannot authorize key use; signer B never sees tenant A unrelated content. |
| BR-42 | AI strict exact-preview digest: context binds tenant/principal/assignment/document/version/revision, actual bytes hash, parser/index & model configuration; invalidate current context when fields/render change or access removed. | Disable until exact new immutable preview parsed; never answer v1 as v2, no AI tool or signing dependency; external provider only pre-approved controlled synthetic. |

Các test negative chi tiết nằm trong feature AC, security threat model và test plan. D01 P0 BR-01..28 vẫn bắt buộc kể cả mở advanced.


**D05 AI data profile clarification:** demo and evaluation synthetic; local authorized upload capability under server-controlled data/security release + workspace opt-in; actual sensitive uploads not activated by this definition. Hosted strict approved synthetic fixture/question only, never real data. See [DEC-07](decisions.md#server-controlled-data-profiles).

## Clarifications for incremental implementation
- F03-04 owns all document authorization and grant/revoke; first upload requires private access atomically; F05-05 consumes the same capability and adds document UI/lifecycle, not another grant subsystem. Archive is not revoke; no rewriting signed bytes.
- S04 invitation mail and narrow redeem/read/field actions can run before signing service. Invite token one-use exchange, not credential/session or signing authorization. Existing eligible recipient may reauthenticate for assigned terminal readonly receipt under separate grant/policy; cannot reopen action.
- PREPARE exact immutable staged artifact and signed attributes before user consent; no remote key. F10-03 explicit consent + fresh purpose-bound proof, F12-01 consumes one-use auth with fence. Remote signing only exact bound DER attributes, no regenerated PDF. F12-03 independent validation + CAS final pointer; expiry/cancel after dispatch blocks publication, possible staged cryptographic candidate quarantined.
- Per-document source DocumentVersion and independent envelope item R0 distinct; template/SEND field placement never mutates source. Each committed R1/R2 append only exact prior bytes; prepared candidate not committed.
- P0 M15 human confirmation belongs to scoped AnalysisArtifact/ReviewDecision, not AgreementRecord (later M17); no obligation/renewal by AI. Current UI scope must clear result on denial/version-change, no claim of recalling data already legitimately displayed.
