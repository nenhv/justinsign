import { ArrowRight, Download, LockKeyhole, PenLine, ShieldCheck } from 'lucide-react'
import type { RegistrationStep } from '../../lib/auth/registration'
import { TrustSignMark } from '../atoms/TrustSignLogo'

function AgreementPreview() {
  return (
    <div className="flex flex-col items-center justify-center gap-6 bg-primary-container p-8">
      <div className="flex w-full max-w-[300px] flex-col gap-4 rounded-lg border bg-surface p-6 shadow-xl">
        <div className="flex items-center justify-between gap-2 border-b pb-2 font-semibold">
          <div className="flex items-center gap-2 text-label-md">
            <ShieldCheck size={20} className="shrink-0 text-secondary" />
            Hợp đồng.pdf
          </div>
          <span className="rounded-full bg-success-container px-2 py-1 text-xs text-on-success-container">
            Sẵn sàng
          </span>
        </div>
        <div className="flex flex-col gap-2">
          <span className="h-2.5 w-3/4 rounded-full bg-surface-container" />
          <span className="h-2.5 rounded-full bg-surface-container" />
          <span className="h-2.5 w-5/6 rounded-full bg-surface-container" />
        </div>
        <div className="mt-2 flex items-center gap-2 rounded-sm border-2 border-amber-action bg-amber-action/20
          p-4 text-label-md font-semibold text-on-amber-action">
          <PenLine size={20} /> Ký tại đây <ArrowRight size={18} className="ml-auto" />
        </div>
      </div>
      <div className="max-w-[280px] space-y-1 text-center">
        <h2 className="font-display text-title-md text-primary">Gửi, ký và theo dõi mọi lúc</h2>
        <p className="text-body-sm text-on-surface-variant">
          Quy trình ký tài liệu điện tử với chứng thư nội bộ của TrustSign.
        </p>
      </div>
    </div>
  )
}

function EmailPreview() {
  return (
    <div className="relative flex items-center justify-center bg-surface-panel p-8">
      <div className="absolute right-0 bottom-0 flex h-64 w-44 flex-col gap-2 rounded-tl-lg bg-surface/80 p-4">
        <div className="flex gap-1">
          <span className="size-2.5 rounded-sm bg-surface-panel" />
          <span className="size-2.5 rounded-sm bg-surface-panel" />
        </div>
        {['w-24', 'w-28', 'w-20', 'w-28', 'w-24'].map((width, index) => (
          <span key={index} className={'h-2 rounded-full bg-surface-panel ' + width} />
        ))}
      </div>
      <div className="relative w-72 overflow-hidden rounded-lg border bg-surface shadow-xl">
        <div className="flex gap-1 border-b px-4 py-2">
          <span className="size-2.5 rounded-full bg-stamp-red" />
          <span className="size-2.5 rounded-full bg-amber-action" />
          <span className="size-2.5 rounded-full bg-on-success-container" />
        </div>
        <div className="flex flex-col gap-4 p-4">
          <div className="flex items-center gap-2">
            <span className="size-5 rounded-full bg-surface-panel" />
            <span className="h-2 w-20 rounded-full bg-surface-panel" />
            <span className="ml-auto h-2 w-8 rounded-full bg-surface-panel" />
          </div>
          <div className="flex items-center gap-1 font-display text-xs font-semibold">
            <TrustSignMark size={14} /> TrustSign
          </div>
          <div className="flex flex-col items-center gap-4 rounded-sm bg-surface-subtle p-6">
            <span className="size-7 rounded-full border-2" />
            <span className="h-4 w-16 rounded-sm bg-secondary" />
          </div>
          <div className="flex flex-col gap-1">
            <span className="h-2 rounded-full bg-surface-panel" />
            <span className="h-2 w-4/5 rounded-full bg-surface-panel" />
            <span className="h-2 w-2/5 rounded-full bg-surface-panel" />
          </div>
        </div>
      </div>
    </div>
  )
}

function SecurityPreview({ complete }: { complete: boolean }) {
  const Icon = complete ? ShieldCheck : LockKeyhole
  return (
    <div className="grid place-items-center bg-surface-panel p-8">
      <div className="relative flex w-64 max-w-full flex-col gap-4 border bg-surface p-6 shadow-md">
        <span className="absolute -top-4 -right-4 grid size-11 place-items-center rounded-full bg-on-surface text-surface shadow-md">
          <Icon size={20} />
        </span>
        <div className="grid grid-cols-2 gap-2 pt-2">
          <div className="flex flex-col gap-1">
            <span className="h-3.5 rounded-sm border" />
            <span className="h-3.5 rounded-sm border" />
            <span className="h-3.5 rounded-sm border" />
          </div>
          <div className="flex flex-col gap-1 pt-1">
            {['w-full', 'w-5/6', 'w-full', 'w-4/5'].map((width, index) => (
              <span key={index} className={'h-1.5 rounded-full bg-surface-panel ' + width} />
            ))}
          </div>
        </div>
        <div className="grid grid-cols-2 gap-2 pt-1">
          <div className="flex flex-col gap-2 pt-1">
            {['w-10', 'w-12', 'w-14', 'w-12'].map((width, index) => (
              <span key={index} className={'h-1.5 rounded-full bg-surface-panel ' + width} />
            ))}
          </div>
          <div className="flex flex-col gap-1">
            <span className="h-3 rounded-sm border" />
            <span className="h-3 rounded-sm border" />
            <span className="h-3 rounded-sm border" />
            <span className="h-3 w-1/2 rounded-sm border" />
          </div>
        </div>
        <div className="flex flex-col gap-1 pt-1">
          <span className="h-1.5 rounded-full bg-surface-panel" />
          <span className="h-1.5 w-11/12 rounded-full bg-surface-panel" />
        </div>
        <div className="flex items-center gap-2 pt-1">
          <Download className="size-5 rounded-sm bg-amber-action p-[3px] text-on-amber-action" />
          <span className="h-1.5 w-12 rounded-full bg-surface-panel" />
        </div>
      </div>
    </div>
  )
}

export function RegistrationArt({ step }: { step: RegistrationStep }) {
  if (step === 'identity') return <AgreementPreview />
  if (step === 'recover' || step === 'code') return <EmailPreview />
  return <SecurityPreview complete={step === 'success'} />
}
