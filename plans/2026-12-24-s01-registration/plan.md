---
feature: F01-01
slice: S01
status_source: ../../docs/development-roadmap.md
priority: P0
scope: foundation_and_iam_mvp
---

# S01 — Tạo tài khoản, đăng nhập và quản lý phiên trên web

Bắt đầu từ checkout application mới của Nên; giữ nguyên checkout cũ và database cũ, không merge code, migration, trạng thái PASS hoặc ảnh cũ vào bản này. Design hiện hành: **Express 5 + Node.js LTS + TypeScript + PostgreSQL + Mailpit synthetic**, React/TS/Vite/Tailwind/shadcn/ui/Lucide React theo từng luồng [MVP](../../docs/mvp.md). S01 candidate 10 bảng nghiệp vụ, 10 HTTP operations; typed `delivery_intents` là transactional outbox, không tạo thêm `ops.outbox_events`, không duplicate queue. Tiến độ lấy từ [roadmap](../../docs/development-roadmap.md) và [journal theo phạm vi](../../docs/system/implementation-status.md). Áp dụng [coding conventions](../../docs/system/engineering.md#backend) cho phần còn thiếu.

## Read only the linked context

- [AGENTS](../../AGENTS.md) · [Architecture](../../ARCHITECTURE.md) · [Engineering](../../docs/system/engineering.md) · [Roadmap](../../docs/development-roadmap.md)
- [Schema](../../docs/system/database-schema.md) · [OpenAPI](../../docs/system/openapi.yaml) · [IAM account/OTP/worker/MFA protocol](../../docs/system/iam-account-delivery.md) · [P01](../../docs/system/vertical-slices.md)
- F01-01 [technical spec](../../docs/features/F01-01_dang-ky-va-xac-minh-email-bang-otp/technical-spec.md) + [tests](../../docs/features/F01-01_dang-ky-va-xac-minh-email-bang-otp/technical-spec.md#ca-kiểm-thử)
- F01-02 [technical spec](../../docs/features/F01-02_dang-nhap-va-mfa-totp/technical-spec.md) + [tests](../../docs/features/F01-02_dang-nhap-va-mfa-totp/technical-spec.md#ca-kiểm-thử)
- F01-04 [technical spec](../../docs/features/F01-04_quan-ly-phien-dang-nhap-va-dang-xuat/technical-spec.md) + [tests](../../docs/features/F01-04_quan-ly-phien-dang-nhap-va-dang-xuat/technical-spec.md#ca-kiểm-thử)

## Cách thực hiện

B0/B1 chỉ setup một lần. Sau đó lặp B2 → B3/B4 theo từng vùng, ưu tiên S01/S02 ngay khi có đăng ký. Các dòng dưới mô tả phạm vi bằng chứng. Không đợi xong toàn bộ B2 mới nối web. Chạy thử trước, gom kiểm thử sau mỗi luồng. PoC riêng cần qua gate trước khi mở route thật.

| Checkpoint | Work | Evidence to close checkpoint |
|---|---|---|
| B0 / 01-00 | Setup one backend workspace and local services | actual pinned runtime/package lock, PostgreSQL and Mailpit reachable, project start/typecheck/test scripts work |
| B1 / 01-01 | Candidate DB, migrations and P01a | 10-table constraint/negative/rollback-reapply evidence, explicit writer/worker scope and audit controls in isolated DB |
| B2 / 02-01 F01-01 | register → resend → verify proof; use actual narrow owner functions and worker in isolated proof | P01b applicable DB/HTTP/SMTP negatives and AC backend subclaims observed; browser-specific subclaims separate |
| B2 / 02-02 F01-02 | password login, minimal live-session snapshot, TOTP enrollment & login, shared session owner | P01c narrow security cases and AC-F01-02-01..03 backend subclaims observed; no workspace or sign authority |
| B2 / 02-03 F01-04 | full own-session list/revoke/logout, reuse live-session snapshot/guard | AC-F01-04-01 and P01c remaining DB/HTTP/replay/expiry/CSRF/subclaim evidence |
| B3 / 03-01 | Đối chiếu vùng S01/S02 rồi S03/S04/S09 theo API đã mở | Actor, trường, hành động, lỗi và quyền khớp DTO |
| B4 / 03-02 | Nối UI → chạy local → Playwright và test liên quan → duyệt giao diện, nghiệm thu | Bằng chứng browser và UIAC theo vùng |
| 03-03 | Reconcile and promote | P01a/b/c required scoped proofs PASS, all applicable ACs, no blocker, canonical docs/projections match actual source; deferred recovery/PKI/org stay NOT_RUN |

Details: [B0/B1 foundation](phase-01-foundation-proof.md), [B2 three BE feature checkpoints](phase-02-registration.md), [B3/B4 and final review](phase-03-verify-and-promote.md).

P01 gates require executable proof code in an isolated synthetic environment. Build that code once: migrations and minimal real registration/mail/login/session owners and focused tests serve as proofs and are retained when permitted. No duplicate throwaway backend or full login UI merely to obtain P01c. P01a precedes S01 domain proof work; P01b opens dependent **backend** login scope only when registration backend behavior proved; P01c opens remaining backend session work on verified minimum owner capability. Do not mark S01 complete while a mandatory gate or actual browser-required subclaim remains NOT_RUN/FAIL. Do not block backend on approval of visual design. If a browser-only proof is pending, record exact subclaim and manual plan, never promote it from HTTP tests. No S02 application completion/public release before relevant prerequisites; if a mandatory proof cannot be run, report the blocker and affected scope. 

S01 only: account-global OTP before workspace exists → current nonce + OTP + freshly chosen credential → transaction activates account and creates single PERSONAL/OWNER → separate login → MFA enrollment/login → own-session list/revoke/logout. No automatic login or cert by registration. F01-02 recovery AC04 stays P1; F03/F14/F18 support here is not their full feature. Do not add organization, documents, signing, AI, recovery, SSO, generic settings, or future DDL. S00 marketing screen not prerequisite.

## Prompt cho một luồng

> Đọc AGENTS.md và CURRENT STATE. Chạy `python scripts/feature-context.py --mvp`. Làm luồng đang mở với API thật và dữ liệu synthetic. Sau khi chạy được, test theo phạm vi. Báo URL, cách thử, kết quả và điều kiện còn thiếu. Không tự cài, không mở Slice S02.

