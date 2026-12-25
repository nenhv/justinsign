# Admin & Account Settings — nguồn giao diện người dùng cung cấp

**REFERENCE_ONLY / SOURCE_INSPECTED / NOT_EXECUTED / NOT_RENDERED / NOT_APPROVED.**
Nguồn tham chiếu để coding agent đọc **khi triển khai vùng UI đúng feature/slice**. Không phải file ứng dụng, hợp đồng API hay bằng chứng TrustSign đã có chức năng. Dùng phần bố cục và tương tác phù hợp để triển khai bằng source/pattern thật trong repo sau khi đủ gate. Không paste cả component vào app, không mở rộng roadmap.

- Nguồn: file người dùng gửi “Văn bản đã dán(4).txt”; bản trích văn bản LF 434 dòng lưu dưới tên admin-reference.tsx, SHA-256 của bản LF: `b7859845046fc34d67debaf40b84fbf12d7e070e002591aebab5ac8a4e941195`. Phần code cuối tài liệu nguyên văn, không sửa mock.
- File “Văn bản đã dán(3).txt”; bản trích văn bản LF 204 dòng lưu dưới tên ui-style.md, SHA-256 của bản LF: `0d05ef8afe377487964ddbc80a9aa83180693b2300ad291236cbfa5f08a0d815`. Các mô tả palette/brand/tokens nguồn được đối chiếu với [DESIGN.md](../../../DESIGN.md) và [token hệ thống](../../system/design-tokens.json). Nguồn có nhãn/brand DocuSign, TrustSign không lấy thương hiệu đó làm tên sản phẩm.
- Đã đọc toàn bộ hai file tĩnh; chưa có ảnh render, xác nhận chính thức, CSS/Tailwind theme, package manifest hay file `../types/docusign`. Nguồn style còn dẫn đến 5 HTML sticker sheets (`components/button.html`, `card.html`, `input-field.html`, `modal.html`, `tabs.html` — các file chứa nhiều biến thể) không được cung cấp; không suy diễn implementation. React, lucide-react, các token utility `bg-surface`, `font-headline` là yêu cầu dependency/pattern nguồn, không chứng minh đã cài ở TrustSign. Không chạy code, không sinh mock type để render.

## 1. Bố cục quan sát từ TSX

- Component `AdminView` nhận `settings`, `teamMembers` cùng callback save/add/remove/billing/reset. Không tự có route, backend hay authentication. Header full-width có giới hạn content 1280px, tiêu đề và mô tả account, nút reset demo (loại bỏ). 
- Main content: 1 cột ở mobile, desktop `grid-cols-12` chia form bên trái 7 phần và khu team bên phải 5 phần, gap 32px. Cards border mảnh, padding 24px, heading 16px; trường form hai cột ở sm+, một cột nhỏ.
- Trái: Account Identity, Signature & Corporate Stamp (preview song song), Sending Defaults, Save Settings. Phải tách vùng theo realm + feature. Phải có save/discard độc lập theo profile/appearance/policy, không gửi một giant settings payload.
- Phải: subscription (loại bỏ khỏi TrustSign) và Team Members (header/count, các row avatar initials, tên, role · status, remove action, invite fields). Lấy row/list pattern, không dùng logic hard-coded.
- Responsive: cards xếp dọc, input không gây overflow, label rõ, nút action có accessible name/target phù hợp; ưu tiên focus-visible thay vì `focus:outline-none` không có focus indicator độc lập. Screen reader báo pending/success/deny có ngữ nghĩa, không chỉ màu.

## 2. Bản đồ giữ lại / điều chỉnh / loại bỏ

| Source region / event | TrustSign canonical owner | Phase / slice | Adaptation bắt buộc |
|---|---|---|---|
| Admin header | [S08](../S08_ho-so-preferences/spec.md), [S10](spec.md), [S37](../S37_workspace-policies-delegation/spec.md) | S02b cho tổ chức; P1/S09 profile/branding | Title theo realm và capability. Không gom account + org + PKI admin thành một màn hình toàn quyền. |
| “Account Identity” fullName, initials | S08/F02-01 (P1) | S09 (future) | Chỉ displayName chính chủ và avatar theo approved contract; initials là presentation fallback, không identity evidence, không hard-coded BB. |
| email field editable | S08/F02-01 | S09 future | Read-only verified email theo spec, không tự thêm email change/reset. Không cho profile đổi credential, verified identity hay certificate subject. Ref khác source. |
| organization and jobTitle fields | S08 profile / S10 org context / S37 branding F03-08 | S02a organization thật, P1/S09 branding | Current personal membership/org display qua realm đúng; không dùng free-text organization để cấp membership. Job title không có contract hiện tại: ẩn, không tự thêm field/schema. |
| Signature Text/Style, previews | S08/F02-02; S23/appearance khi signing | P1/S09 (future); hiện S06 signing path riêng | Lấy typed preview và font option pattern, dùng allowed values + owned artifact; dấu/ảnh chỉ appearance, không tạo signature/authorization/certificate. Thay appearance không sửa PDF đã ký. Không mặc định 3 kiểu font nguồn là schema mới. |
| Stamp Organization/Stamp Label + badge | S08/S37 visual-only nếu feature appearance/branding hiện hữu cho phép | Future optional within existing scope; **exclude corporate stamp/eHanko** | Không có eHanko/institutional seal feature được duyệt. Loại bỏ stamp controls và fallback “VERIFIED”; không dùng con dấu đỏ để tuyên bố chứng thực/qualified/legal. Không tạo entity/endpoint. Có thể mượn layout preview trung tính và label “Xem trước”. |
| Auto-reminder Days and expiry window | S18/F06-03/F06-04; S19/S32/F18-02, F09-03 | S04 base expiry + P1/S09 reminder/advanced config | Nguồn đặt min 1/max30 và 7/max180 chỉ UI demo; không chốt các ngưỡng. Dùng contract/policy server, timezone và revision approved khi activate. Không xây generic editable global defaults nếu feature requirement chưa cần. Không tự bật scheduler. |
| Save Settings `handleSave` | Each owning screen & feature, no combined callback | At each relevant slice | form buffer dirty/pending; validate + expected revision/authorized server mutation; success only after durable ACK, refetch; stale/validation/denial/network errors kept, no false timer success. |
| Team row list/initials/role/status/count | S10/F03-02/F03-03 | S02b minimal P1 pulled forward | Count/list derived from authorized active workspace. Distinguish MEMBERSHIP state vs INVITE state; use server projection. No trailing “Invitation sent” generated locally without durable invite record/delivery evidence. |
| Invite name/email, role, submit | S10/F03-02 | S02b | Required intended verified email, allowed role ceiling from server; optional display text only if spec permits. Validate form without trusting client. Send operation returns durable pending invite, delivery intent/outcome separate; email failure not membership. Accept separate account-shell proof (new/invited verified account). |
| `Sender`, `Viewer`, `Account Admin` options | S10 role control and owner guard | S02b | Source labels loosely suggest UI semantics, not domain constants. Canonical membership OWNER/ORG_ADMIN/MEMBER/VIEWER and capability model; SENDER is contextual business role, not automatically workspace role. Render permitted roles only; never grant OWNER / SYSTEM_ADMIN / PKI_OPERATOR via invite. |
| Delete icon `onRemoveTeamMember` | S10/F03-03 or cancel invite F03-02 | S02b | Confirm effect, exact purpose-bound step-up where required, expected revision/state. Never compare `id !== 'tm-1'` or splice client arrays as authority. Live last-effective-OWNER invariant, server-side tenant guard, audit; no delete evidence or certificate. |
| Subscription plan label and buy CTA | None | OUT | No commercial billing, plans, quota paywall, Stripe or checkout; remove region. Do not replace with fake commercial tier. |
| Reset Sample Data | None in runtime product | OUT | No reset endpoint, no destructive admin control. Synthetic test fixture setup internal only under authorized isolated test. No real data deletion. |

S09 “Tài khoản & bảo mật” hiện tại (S01) **không phải** AdminView từ nguồn: chỉ own account session/MFA/logout với API thật đã định nghĩa, không có profile/team CRUD. S33/S34/S44 khác realm; component không cung cấp PKI identity review, certificate, audit, legal trust, retention, disclosure or policy workflow. Không map trực tiếp mọi region sang admin page.

## 3. Các lỗi nguồn cần phản biện khi chuyển thành TrustSign

1. `onSaveSettings(next): void` synchronous → source `handleSave` bật savedFlag ngay 2s và thông báo “Changes saved to this browser.” Không phải save thực. TrustSign thành công chỉ sau response từ server, persisted revision, refetch; duplicate pending, stale edits, unauthorized và failed delivery là trạng thái riêng.
2. `useEffect(() => setDraft(settings), [settings])` có thể đè dirty edits khi parent refresh. Dùng loaded revision và conflict UX; không overwrite unsaved without confirmation. Initials/name Unicode là presentation; giới hạn và validation server.
3. Nguồn invite chỉ trim kiểm tra nonempty (native required/email browser không đủ); tạo object Invited + lastActive ngay, không one-use proof, không delivery state, không account check. S02b phải kiểm actual account/tenant/role/expiry và replay, không lấy local mock làm bằng chứng.
4. Nút remove chỉ ẩn với tm-1; không permission, owner guard hoặc confirm; giữ icon/action layout nhưng reject logic. S02b current membership check, role ceiling và owner mutation guard atomically; sender recipient assignment permission riêng.
5. Signature font enum cast và stamp free text có thể làm người dùng hiểu nhầm verification. Chỉ visual preview, no legal seal; artifact validation/correct scoped owner; actual signing flow separate review/consent/authorization.
6. Number coercion `Math.max()` chỉ chặn lower bound, `NaN`/out-of-policy vẫn cần server validation; html min/max không phải policy proof. Không freeze demo range, no reminder/expiry loophole.
7. Hard-coded plan subscription/purchase and reset are OUT. Source props and label strings must not leak into TrustSign DB/routes/roles or advertising.
8. Sources mix account profile, org access and sending policy in one component; do not preserve architectural coupling. Reuse validated presentational cards/form/list; real actions owned by correct realm and capability. No placeholder success states, no invented endpoint.
9. Labels source are not all programmatically associated (`htmlFor`/id) and keyboard focus removed; implement proper label/input, visible focus, validation summary/inline errors, disabled pending, empty state, error state; screen/mobile proof requires actual render beyond this file.

## 4. Coding handoff and acceptance

Open [AGENTS.md](../../../AGENTS.md), [DESIGN.md](../../../DESIGN.md), then selected screen/spec + feature context. Treat actual TSX as non-authoritative structural sample. Check actual repo, dependencies and design tokens; use same spacing/card/form patterns only after actual scope/gate and design approval. Do not implement all regions at once. At S02b, implement only real authorized members/invite/role/revoke and scoped invitation entry. At later selected P1/S09 feature, use minimal profile/appearance/reminder UI as separately approved. For each: valid/invalid/empty/loading/pending/conflict/denied/success after backend ACK; real tenant-negative, identity/appearance invariants and UI accessibility tests. Retain exact feature AC IDs; no PASS inferred from this stored source.

## 5. Source TSX — verbatim user-provided visual reference

The following fence is intentionally untouched and contains mock/demo/OUT logic listed above. Do not execute, import, or copy wholesale. Line count and SHA above identify the reconstructed LF text returned by the file reader, not a binary checksum of the original upload. Content lines are preserved; original newline encoding may differ.

```tsx
import { useEffect, useState } from 'react';
import { CreditCard, Plus, RotateCcw, Stamp, Trash2, UserPlus } from 'lucide-react';
import type { TeamMember, UserSettings } from '../types/docusign';

interface AdminViewProps {
  settings: UserSettings;
  teamMembers: TeamMember[];
  onSaveSettings: (next: UserSettings) => void;
  onAddTeamMember: (member: Omit<TeamMember, 'id'>) => void;
  onRemoveTeamMember: (id: string) => void;
  onOpenBuyNow: () => void;
  onResetDemo: () => void;
}

export function AdminView({
  settings,
  teamMembers,
  onSaveSettings,
  onAddTeamMember,
  onRemoveTeamMember,
  onOpenBuyNow,
  onResetDemo,
}: AdminViewProps) {
  const [draft, setDraft] = useState<UserSettings>(settings);
  const [inviteName, setInviteName] = useState('');
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteRole, setInviteRole] = useState<TeamMember['role']>('Sender');
  const [savedFlag, setSavedFlag] = useState(false);

  useEffect(() => {
    setDraft(settings);
  }, [settings]);

  const planLabel: Record<UserSettings['currentPlanId'], string> = {
    free: 'Free Trial',
    personal: 'Personal',
    standard: 'Standard',
    business_pro: 'Business Pro',
  };

  function handleSave(e: React.FormEvent) {
    e.preventDefault();
    const parts = draft.fullName.trim().split(/\s+/);
    const computedInitials =
      parts.length >= 2
        ? `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase()
        : (draft.fullName.slice(0, 2) || 'BB').toUpperCase();
    onSaveSettings({ ...draft, initials: computedInitials });
    setSavedFlag(true);
    setTimeout(() => setSavedFlag(false), 2000);
  }

  function handleInvite(e: React.FormEvent) {
    e.preventDefault();
    if (!inviteName.trim() || !inviteEmail.trim()) return;
    const parts = inviteName.trim().split(/\s+/);
    const initials =
      parts.length >= 2
        ? `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase()
        : inviteName.slice(0, 2).toUpperCase();
    onAddTeamMember({
      name: inviteName.trim(),
      initials,
      email: inviteEmail.trim(),
      role: inviteRole,
      status: 'Invited',
      lastActive: 'Invitation sent',
    });
    setInviteName('');
    setInviteEmail('');
  }

  const signatureFontClass =
    draft.defaultSignatureFont === 'serif'
      ? 'font-serif italic text-[28px]'
      : draft.defaultSignatureFont === 'mono'
      ? 'font-mono text-[22px]'
      : 'italic font-semibold text-[26px]';

  return (
    <div className="flex-1">
      <section className="bg-surface border-b border-outline-variant">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-8 py-6 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="font-headline text-[24px] leading-8 font-semibold text-on-surface">
              Admin &amp; Account Settings
            </h1>
            <p className="text-[13px] text-on-surface-variant mt-1">
              Manage your organization profile, signature &amp; stamp identity, envelope policies, and team access.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onResetDemo}
              className="inline-flex items-center gap-2 px-4 py-2 min-h-10 rounded-sm border border-outline-variant bg-surface text-on-surface hover:bg-surface-subtle text-[13px] font-semibold"
            >
              <RotateCcw className="w-4 h-4" />
              Reset Sample Data
            </button>
          </div>
        </div>
      </section>

      <section className="max-w-[1280px] mx-auto px-4 sm:px-8 py-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Column: Profile + Signature + Policies */}
        <form onSubmit={handleSave} className="lg:col-span-7 flex flex-col gap-6">
          <div className="bg-surface border border-outline-variant rounded-md p-6 flex flex-col gap-5">
            <div>
              <h2 className="font-title text-[16px] font-semibold text-on-surface">
                Account Identity
              </h2>
              <p className="text-[12px] text-on-surface-variant mt-0.5">
                Used as the sender name and signature owner across new agreements.
              </p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-[12px] font-semibold text-on-surface mb-1">
                  Full Name
                </label>
                <input
                  type="text"
                  value={draft.fullName}
                  onChange={(e) => setDraft({ ...draft, fullName: e.target.value })}
                  className="w-full h-10 px-3 rounded-sm border border-outline-variant text-[13px] focus:border-secondary focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-[12px] font-semibold text-on-surface mb-1">
                  Email Address
                </label>
                <input
                  type="email"
                  value={draft.email}
                  onChange={(e) => setDraft({ ...draft, email: e.target.value })}
                  className="w-full h-10 px-3 rounded-sm border border-outline-variant text-[13px] focus:border-secondary focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-[12px] font-semibold text-on-surface mb-1">
                  Organization
                </label>
                <input
                  type="text"
                  value={draft.organization}
                  onChange={(e) => setDraft({ ...draft, organization: e.target.value })}
                  className="w-full h-10 px-3 rounded-sm border border-outline-variant text-[13px] focus:border-secondary focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-[12px] font-semibold text-on-surface mb-1">
                  Job Title
                </label>
                <input
                  type="text"
                  value={draft.jobTitle}
                  onChange={(e) => setDraft({ ...draft, jobTitle: e.target.value })}
                  className="w-full h-10 px-3 rounded-sm border border-outline-variant text-[13px] focus:border-secondary focus:outline-none"
                />
              </div>
            </div>
          </div>

          <div className="bg-surface border border-outline-variant rounded-md p-6 flex flex-col gap-5">
            <div className="flex items-center gap-2.5">
              <Stamp className="w-5 h-5 text-stamp-red" />
              <div>
                <h2 className="font-title text-[16px] font-semibold text-on-surface">
                  Signature &amp; Corporate Stamp
                </h2>
                <p className="text-[12px] text-on-surface-variant">
                  Configure your default electronic signature and verification stamp appearance.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-[12px] font-semibold text-on-surface mb-1">
                  Signature Text
                </label>
                <input
                  type="text"
                  value={draft.defaultSignatureText}
                  onChange={(e) => setDraft({ ...draft, defaultSignatureText: e.target.value })}
                  className="w-full h-10 px-3 rounded-sm border border-outline-variant text-[13px] focus:border-secondary focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-[12px] font-semibold text-on-surface mb-1">
                  Signature Style
                </label>
                <select
                  value={draft.defaultSignatureFont}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      defaultSignatureFont: e.target.value as UserSettings['defaultSignatureFont'],
                    })
                  }
                  className="w-full h-10 px-3 rounded-sm border border-outline-variant text-[13px] bg-surface focus:border-secondary focus:outline-none"
                >
                  <option value="serif">Classic Serif Italic</option>
                  <option value="italic">Modern Script Italic</option>
                  <option value="mono">Technical Monospace</option>
                </select>
              </div>
              <div>
                <label className="block text-[12px] font-semibold text-on-surface mb-1">
                  Stamp Organization
                </label>
                <input
                  type="text"
                  value={draft.defaultStampOrg}
                  onChange={(e) => setDraft({ ...draft, defaultStampOrg: e.target.value })}
                  className="w-full h-10 px-3 rounded-sm border border-outline-variant text-[13px] focus:border-secondary focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-[12px] font-semibold text-on-surface mb-1">
                  Stamp Label
                </label>
                <input
                  type="text"
                  value={draft.defaultStampTitle}
                  onChange={(e) => setDraft({ ...draft, defaultStampTitle: e.target.value })}
                  className="w-full h-10 px-3 rounded-sm border border-outline-variant text-[13px] focus:border-secondary focus:outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
              <div className="border border-dashed border-outline rounded-md p-4 bg-surface-subtle flex flex-col items-center justify-center min-h-[104px]">
                <span className="text-[11px] font-semibold text-on-surface-variant mb-1">
                  Signature Preview
                </span>
                <span className={`${signatureFontClass} text-primary`}>
                  {draft.defaultSignatureText || draft.fullName}
                </span>
              </div>
              <div className="border border-dashed border-outline rounded-md p-4 bg-surface-subtle flex flex-col items-center justify-center min-h-[104px]">
                <div className="border-2 border-stamp-red rounded-sm px-4 py-1.5 text-center -rotate-2">
                  <div className="text-[11px] font-semibold tracking-wider text-stamp-red">
                    {draft.defaultStampOrg || 'ORGANIZATION'}
                  </div>
                  <div className="text-[12px] font-bold tracking-wide text-stamp-red border-t border-stamp-red/40 mt-0.5 pt-0.5">
                    {draft.defaultStampTitle || 'VERIFIED'}
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-surface border border-outline-variant rounded-md p-6 flex flex-col gap-4">
            <h2 className="font-title text-[16px] font-semibold text-on-surface">
              Sending Defaults
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-[12px] font-semibold text-on-surface mb-1">
                  Auto-Reminder Frequency (Days)
                </label>
                <input
                  type="number"
                  min={1}
                  max={30}
                  value={draft.autoReminderDays}
                  onChange={(e) =>
                    setDraft({ ...draft, autoReminderDays: Math.max(1, Number(e.target.value)) })
                  }
                  className="w-full h-10 px-3 rounded-sm border border-outline-variant text-[13px] tabular-nums focus:border-secondary focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-[12px] font-semibold text-on-surface mb-1">
                  Default Expiration Window (Days)
                </label>
                <input
                  type="number"
                  min={7}
                  max={180}
                  value={draft.defaultExpirationDays}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      defaultExpirationDays: Math.max(7, Number(e.target.value)),
                    })
                  }
                  className="w-full h-10 px-3 rounded-sm border border-outline-variant text-[13px] tabular-nums focus:border-secondary focus:outline-none"
                />
              </div>
            </div>

            <div className="pt-3 border-t border-outline-variant flex items-center justify-between gap-4">
              <span className="text-[12px] text-on-success-container font-semibold">
                {savedFlag ? 'Changes saved to this browser.' : ''}
              </span>
              <button
                type="submit"
                className="px-5 py-2 min-h-10 rounded-sm bg-primary text-on-primary hover:bg-secondary text-[13px] font-semibold"
              >
                Save Settings
              </button>
            </div>
          </div>
        </form>

        {/* Right Column: Subscription + Team */}
        <div className="lg:col-span-5 flex flex-col gap-6">
          <div className="bg-primary text-on-primary rounded-md p-6 flex flex-col gap-4">
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-2.5">
                <CreditCard className="w-5 h-5 text-amber-action" />
                <span className="text-[12px] font-semibold text-primary-container">
                  Current Plan
                </span>
              </div>
              <span className="px-2.5 py-0.5 rounded-full bg-surface/15 text-[12px] font-semibold">
                {planLabel[settings.currentPlanId]}
              </span>
            </div>
            <div>
              <h2 className="font-headline text-[22px] font-semibold">
                {settings.currentPlanId === 'free'
                  ? 'Upgrade to unlock unlimited templates'
                  : `${planLabel[settings.currentPlanId]} Subscription Active`}
              </h2>
              <p className="text-[13px] text-primary-container mt-1">
                {settings.currentPlanId === 'free'
                  ? 'Compare Personal, Standard, and Business Pro plans with transparent annual savings.'
                  : 'Switch plans or review your included envelope allowance anytime.'}
              </p>
            </div>
            <button
              type="button"
              onClick={onOpenBuyNow}
              className="self-start px-5 py-2 min-h-10 rounded-sm bg-amber-action text-on-amber-action hover:opacity-95 text-[13px] font-semibold"
            >
              {settings.currentPlanId === 'free' ? 'Compare Plans' : 'Change Plan'}
            </button>
          </div>

          <div className="bg-surface border border-outline-variant rounded-md overflow-hidden">
            <div className="px-6 py-4 border-b border-outline-variant flex items-center justify-between">
              <div className="flex items-center gap-2">
                <UserPlus className="w-4 h-4 text-primary" />
                <h2 className="font-title text-[16px] font-semibold text-on-surface">
                  Team Members
                </h2>
              </div>
              <span className="text-[12px] font-semibold text-on-surface-variant tabular-nums">
                {teamMembers.length}
              </span>
            </div>

            <div className="divide-y divide-outline-variant">
              {teamMembers.map((member) => (
                <div key={member.id} className="px-6 py-3.5 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-9 h-9 rounded-full bg-surface-container border border-outline-variant flex items-center justify-center text-[12px] font-semibold text-on-surface shrink-0">
                      {member.initials}
                    </div>
                    <div className="min-w-0">
                      <p className="text-[13px] font-semibold text-on-surface truncate">
                        {member.name}
                      </p>
                      <p className="text-[12px] text-on-surface-variant truncate">
                        {member.role} · {member.status}
                      </p>
                    </div>
                  </div>
                  {member.id !== 'tm-1' && (
                    <button
                      type="button"
                      onClick={() => onRemoveTeamMember(member.id)}
                      aria-label={`Remove ${member.name}`}
                      className="w-8 h-8 rounded-sm flex items-center justify-center text-on-surface-variant hover:text-error hover:bg-surface-subtle shrink-0"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              ))}
            </div>

            <form
              onSubmit={handleInvite}
              className="p-5 bg-surface-subtle border-t border-outline-variant flex flex-col gap-3"
            >
              <p className="text-[12px] font-semibold text-on-surface">Invite a team member</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <input
                  type="text"
                  required
                  value={inviteName}
                  onChange={(e) => setInviteName(e.target.value)}
                  placeholder="Full name"
                  className="h-9 px-3 rounded-sm border border-outline-variant bg-surface text-[13px] focus:border-secondary focus:outline-none"
                />
                <input
                  type="email"
                  required
                  value={inviteEmail}
                  onChange={(e) => setInviteEmail(e.target.value)}
                  placeholder="name@company.com"
                  className="h-9 px-3 rounded-sm border border-outline-variant bg-surface text-[13px] focus:border-secondary focus:outline-none"
                />
              </div>
              <div className="flex items-center gap-2">
                <select
                  value={inviteRole}
                  onChange={(e) => setInviteRole(e.target.value as TeamMember['role'])}
                  className="h-9 px-3 rounded-sm border border-outline-variant bg-surface text-[13px] flex-1 focus:border-secondary focus:outline-none"
                >
                  <option value="Sender">Sender</option>
                  <option value="Viewer">Viewer</option>
                  <option value="Account Admin">Account Admin</option>
                </select>
                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 h-9 px-4 rounded-sm bg-primary text-on-primary hover:bg-secondary text-[13px] font-semibold whitespace-nowrap shrink-0"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Invite
                </button>
              </div>
            </form>
          </div>
        </div>
      </section>
    </div>
  );
}
```

## 6. Source styling specification — user-provided reference, not additional product scope

The original 204 text lines are included below to preserve the input for future coding. DESIGN.md and the canonical tokens are authoritative for TrustSign adaptations (accessibility, phase and trust boundaries); original branding, sample tiers/stamps, and missing sticker-sheet imports are not implementation instructions.

````markdown
---
name: "DocuSign Agreement Cloud"
description: "Crisp enterprise e-signature and agreement management system built around Midnight Indigo (#260559), Electric Violet (#4A14D4), and high-legibility white document surfaces."
---

## Overview

DocuSign Agreement Cloud embodies authoritative, frictionless digital trust for enterprise and individual signers. The interface balances deep Midnight Indigo command bars with crisp white document canvases and high-contrast interactive controls, ensuring legal agreements, signature fields, and AI-assisted insights remain scannable and calm under time-sensitive workflows.

The visual style is **Corporate / Modern**: structured grids, restrained hairline borders, clear typographic hierarchy, and purposeful color accents reserved strictly for primary actions, active states, and legal stamp artifacts.

## Colors

The palette anchors on DocuSign's Midnight Indigo (`#260559`) for primary navigation headers and high-priority actions, paired with Electric Violet (`#4A14D4`) for active focus states, tab indicators, and AI-assisted highlights. Cobalt Blue (`#0053DB`) designates recommended subscription tiers, while Amber (`#FFC82C`) and Stamp Red (`#E03E2D`) serve specialized signing and eHanko stamp workflows.

```yaml
colors:
  primary: "#260559"
  on-primary: "#FFFFFF"
  primary-container: "#EDE8F7"
  on-primary-container: "#260559"
  secondary: "#4A14D4"
  on-secondary: "#FFFFFF"
  secondary-container: "#EFEAFF"
  on-secondary-container: "#2B009E"
  tertiary: "#0053DB"
  on-tertiary: "#FFFFFF"
  tertiary-container: "#EEF0FF"
  on-tertiary-container: "#002A78"
  amber-action: "#FFC82C"
  on-amber-action: "#1E1B2E"
  stamp-red: "#E03E2D"
  success-container: "#D1FAE5"
  on-success-container: "#065F46"
  error: "#BA1A1A"
  on-error: "#FFFFFF"
  background: "#F4F4F6"
  on-background: "#1E1B2E"
  surface: "#FFFFFF"
  surface-subtle: "#F7F7F9"
  surface-panel: "#E4E5EC"
  surface-container: "#ECECF1"
  on-surface: "#1E1B2E"
  on-surface-variant: "#5B586B"
  outline: "#8C899C"
  outline-variant: "#D9DBE4"
```

## Typography

**Red Hat Text** provides a geometric, authoritative voice for modal headings, workspace banners, and plan pricing. **Instrument Sans** handles all UI controls, form labels, navigation links, and legal helper copy with high x-height legibility. **Source Code Pro** renders verification codes, APDU hex identifiers, and technical document tables.

```yaml
typography:
  display-lg:
    fontFamily: "Red Hat Text"
    fontSize: 36px
    fontWeight: 600
    lineHeight: 44px
    letterSpacing: -0.5px
  display-lg-mobile:
    fontFamily: "Red Hat Text"
    fontSize: 28px
    fontWeight: 600
    lineHeight: 36px
    letterSpacing: -0.25px
  headline-lg:
    fontFamily: "Red Hat Text"
    fontSize: 28px
    fontWeight: 600
    lineHeight: 36px
    letterSpacing: -0.25px
  headline-md:
    fontFamily: "Red Hat Text"
    fontSize: 22px
    fontWeight: 600
    lineHeight: 28px
    letterSpacing: -0.15px
  title-lg:
    fontFamily: "Instrument Sans"
    fontSize: 18px
    fontWeight: 600
    lineHeight: 24px
    letterSpacing: 0px
  title-md:
    fontFamily: "Instrument Sans"
    fontSize: 16px
    fontWeight: 600
    lineHeight: 22px
    letterSpacing: 0px
  body-lg:
    fontFamily: "Instrument Sans"
    fontSize: 15px
    fontWeight: 400
    lineHeight: 22px
    letterSpacing: 0px
  body-md:
    fontFamily: "Instrument Sans"
    fontSize: 14px
    fontWeight: 400
    lineHeight: 20px
    letterSpacing: 0px
  body-sm:
    fontFamily: "Instrument Sans"
    fontSize: 12px
    fontWeight: 400
    lineHeight: 18px
    letterSpacing: 0px
  label-lg:
    fontFamily: "Instrument Sans"
    fontSize: 14px
    fontWeight: 600
    lineHeight: 20px
    letterSpacing: 0.1px
  label-md:
    fontFamily: "Instrument Sans"
    fontSize: 13px
    fontWeight: 600
    lineHeight: 18px
    letterSpacing: 0.1px
  label-sm:
    fontFamily: "Instrument Sans"
    fontSize: 12px
    fontWeight: 600
    lineHeight: 16px
    letterSpacing: 0.4px
  mono-md:
    fontFamily: "Source Code Pro"
    fontSize: 13px
    fontWeight: 400
    lineHeight: 20px
    letterSpacing: 0px
```

## Layout & Spacing

Desktop layouts use a full-bleed shell (`1280px+`) with a fixed `64px` top navigation bar on dashboard views or a `56px` Midnight Indigo instruction bar in the signing workspace. Onboarding and plan selection modals center cleanly at `720px` to `860px` max width over a blurred backdrop. Spacing follows a strict `4px` / `8px` grid.

```yaml
spacing:
  gutter-xs: 4px
  gutter-sm: 8px
  gutter-md: 16px
  gutter-lg: 24px
  gutter-xl: 32px
  section: 48px
  page-margin: 32px
```

## Elevation & Depth

Hierarchy relies on clean tonal separation (`#F4F4F6` workspace canvas beneath `#FFFFFF` document sheets and cards) reinforced by crisp `1px` `#D9DBE4` borders. Floating modals, onboarding tour popovers, and right-hand AI/Search drawers use soft, diffused ambient shadows (`0 12px 32px rgba(24, 15, 51, 0.12)`) without heavy drop-shadow clutter.

## Shapes

Controls and inputs use crisp, utilitarian `4px` (`sm`) to `6px` (`DEFAULT`) corners, while cards, modals, and floating AI panels step up to `8px` (`md`) or `12px` (`lg`). Pill badges and avatar chips use `9999px` (`full`).

```yaml
rounded:
  sm: 4px
  DEFAULT: 6px
  md: 8px
  lg: 12px
  xl: 16px
  full: 9999px
```

## Motion & Micro-interaction

Interactions feel immediate and dependable. Hover and focus transitions resolve within `120ms`, while modal and drawer reveals decelerate smoothly over `220ms` without decorative looping.

```yaml
motion:
  state-change:
    duration: 120ms
    delay: 0ms
    timingFunction: ease-out
  surface-enter:
    duration: 220ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
  surface-exit:
    duration: 150ms
    delay: 0ms
    timingFunction: cubic-bezier(0.3, 0, 1, 1)
```

## Voice & Content Strategy

- **Tone of voice:** Clear, reassuring, and procedural ("Check your email", "Drag and drop fields from the left panel onto the document", "Adopt a stamp to finish this document").
- **Capitalisation:** Sentence case for headings, descriptions, and field labels; uppercase for compact section eyebrows (`FIELDS`) and modal tab labels (`CHOOSE`, `UPLOAD`, `CREATE`).
- **Action labels:** Verb-led and specific (`Send Code`, `Generate Summary`, `Connect me`, `Finish`).

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Card** → `@components/card.html` — `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
- **Input Field** → `@components/input-field.html` — `input-field-text`, `input-field-icon`
- **Modal** → `@components/modal.html` — `modal-standard`, `modal-alert`, `modal-drawer`
- **Tabs** → `@components/tabs.html` — `tabs-horizontal`, `tabs-with-icon`
````
