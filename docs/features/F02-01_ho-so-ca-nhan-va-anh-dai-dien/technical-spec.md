# F02-01 — Hồ sơ cá nhân và ảnh đại diện

<!-- BEGIN FEATURE CONTEXT -->
Rank 45 · M02 Personal Account · P1 · Slice S09 · [LOGICAL](../../system/implementation-status.md#design-readiness)

- Phụ thuộc F01-01, F01-04 · [gate](../../system/vertical-slices.md) P09 · [support](../../system/dependency-graph.md) —
- [BR](../../system/business-rules.md) BR-02, BR-11, BR02-01, BR02-02 · [Security](../../system/security-invariants.md) SEC-01, SEC-02, SEC-10, SEC-13 · [quyền](../../system/permissions.md) · [WF-23](../../flows/WF-23_tai-khoan-phien-m01-m02.md)
- [Mô hình logic](../../system/domain-model.md#logical-erd) · BE dự kiến apps/api/src/modules/account/. Chưa mở DDL, HTTP mới hoặc code cho toàn feature.
<!-- END FEATURE CONTEXT -->

## Quyết định nghiệp vụ

- Chủ thể và quyền: Chính chủ account còn phiên sống, chỉ sửa metadata hiển thị.
- Lệnh và dữ liệu: M02 · updateProfile(expectedRevision, fields, avatarRef) trả Profile mới. Avatar là dẫn chiếu ảnh đã kiểm định.
- Chuyển trạng thái: Stage và decode ảnh giới hạn trước. Kiểm lại self và revision khi cập nhật, ghi audit chỉ tên trường. Không sửa subject chứng thư.
- Từ chối: Ảnh thực thi, decompression quá ngưỡng hay stale revision giữ nguyên profile, dọn riêng blob không tham chiếu.
- Cần chốt: Chốt hạn mức ảnh, TTL dọn ảnh và chính sách hiển thị.

## Kịch bản nghiệp vụ

**Phạm vi** · Hồ sơ/ảnh đại diện UI SHOULD; tên hiển thị tối thiểu lưu từ F01-01, avatar COULD.

- Giá trị: nhận diện sender/recipient và cá nhân hóa UI. Actor MEMBER/ORG_ADMIN/SYSTEM_ADMIN (self). Pre: ACTIVE + login. Screen Profile.
- Main: xem tên, email đã xác minh, thông tin liên hệ tối thiểu; sửa tên hiển thị, tải avatar định dạng/giới hạn hợp lệ; lưu, hiển thị trên app shell; ghi audit trường nhạy cảm.
- Alternative: xóa avatar về ký tự đại diện; MVP email chỉ đọc; yêu cầu đổi email là SHOULD riêng sau quy trình xác minh + tác động chứng thư.
- Exception: avatar sai loại/quá lớn, input lỗi, phiên hết hạn; không thay dữ liệu cũ khi upload lỗi.
- Post: profile cập nhật, chứng thư và bằng chứng cũ không đổi. Rules BR02-01 profile display name không thay subject X.509 hay các snapshot lịch sử; BR02-02 email không đổi tự do trong MVP. Permissions account.self.read/update. Security: sanitize tên/avatar, MIME sniffing và size, loại nội dung SVG/script, ACL avatar, không hiển thị PII không cần. Dependencies F01-01, F01-04, M11.

## Stable acceptance criteria
| AC ID | Kết quả cần quan sát | Phạm vi |
|---|---|---|
| AC-F02-01-01 | chỉ self cập nhật; sửa tên không thay certificate subject/audit cũ; file trái phép bị từ chối. | P1 proposed |

## Backend logical implementation (activation-gated)

1. **Read/modify self.** Derive account ID from active session; return allowlisted display name, verified email read-only and avatar reference. Normalize display text, len/control validation and no HTML. Patch only mutable profile values against expected current revision if concurrent same-field edit matters; user lock/live session check prior write, emit only safe changed-field audit. No email/credential/cert subject modification.
2. **Avatar.** Owner uploads bounded raster file using existing private artifact path; sniff type, reject SVG/script and image decompression bombs; decode/reencode to remove embedded metadata before publication. Store unpublished derived image outside DB transaction, verify digest/readback, then under user lock recheck permission and replace current reference atomically. On failure old avatar retained; delete means clear reference and defer safe orphan cleanup. Other-user access only purpose-limited display ACL, not unrestricted file GET.
3. **Data/edge.** Existing user display data plus optional private artifact reference, with old evidence snapshots untouched. No separate profile table just for one optional field. Revoke mid-upload denies publication; unknown file reference hidden, invalid shape 422, stale revision conflict, dependency failure no partial update.
4. **AC-F02-01-01 fixture (NOT_RUN).** A changes name/avatar; B cannot write/read raw private asset by ID; failed oversized/script upload and storage error preserve previous avatar; evidence/CMS cert subject and old document metadata digest unchanged. UI initials fallback needs no endpoint.

## Giao diện

<!-- BEGIN SCREEN CONTEXT -->
| Màn hình | Route | Operation thuộc vùng | Thiết kế |
| --- | --- | --- | --- |
| [Screen S08 · Hồ sơ & preferences](../../screens/S08_ho-so-preferences/spec.md) | /settings/profile | Chưa mở | NOT_DESIGNED |
<!-- END SCREEN CONTEXT -->

## Ca kiểm thử

### Kiểm chứng với dữ liệu giả lập · NOT_RUN

- TC-F02-01-01 → AC-F02-01-01. Sửa avatar bằng ảnh hỏng sau khi đã có profile và chứng thư. Kiểm API, kho ảnh và DB không đổi tham chiếu hoặc subject.
