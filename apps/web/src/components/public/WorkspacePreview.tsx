import { FilePenLine, Sparkles } from 'lucide-react'
import { Chip } from '../atoms/Chip'

export function WorkspacePreview() {
  return (
    <figure className="card flex min-w-0 flex-col gap-4 text-on-surface">
      <figcaption className="flex flex-wrap items-center justify-between gap-2 border-b pb-3">
        <span className="flex items-center gap-2 font-display text-base font-semibold text-primary">
          <Sparkles aria-hidden size={20} className="shrink-0 text-secondary" />
          Không gian làm việc TrustSign
        </span>
        <Chip tone="subtle">Dữ liệu minh họa</Chip>
      </figcaption>
      <dl className="grid gap-2 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
        <div className="rounded-sm border bg-surface-subtle p-4">
          <dt className="text-xs font-semibold text-on-surface-variant">Người ký đại diện</dt>
          <dd className="mt-2 font-semibold text-primary">Minh Nguyễn</dd>
          <dd className="mt-1 font-mono text-mono-md text-on-surface-variant">minh@example.test</dd>
        </div>
        <div className="rounded-sm border bg-surface-subtle p-4">
          <dt className="text-xs font-semibold text-on-surface-variant">Dấu vân tay chứng thư</dt>
          <dd className="mt-2 wrap-anywhere font-mono text-mono-md font-semibold text-secondary">SHA-256: 9F4A••••E31B</dd>
          <dd className="mt-1 text-xs text-on-surface-variant">Cấp bởi TrustSign Internal CA</dd>
        </div>
      </dl>
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-sm border bg-primary-container/40 p-4">
        <div className="flex items-center gap-3">
          <FilePenLine aria-hidden className="shrink-0 text-secondary" />
          <div>
            <p className="font-semibold text-primary">Hợp đồng dịch vụ</p>
            <p className="mt-1 text-xs text-on-surface-variant">Hồ sơ #TS-2026 · 2 người ký</p>
          </div>
        </div>
        <Chip tone="primary">Ký lần lượt</Chip>
      </div>
    </figure>
  )
}
