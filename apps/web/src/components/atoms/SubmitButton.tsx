import type { ReactNode } from 'react'

export function SubmitButton({ children, disabled }: { children: ReactNode; disabled?: boolean }) {
  return (
    <button type="submit" disabled={disabled} className="min-h-11 w-full rounded-sm bg-primary px-6 py-2 font-semibold
      text-on-primary transition-colors enabled:hover:bg-secondary disabled:bg-surface-panel disabled:text-on-surface-variant">
      {children}
    </button>
  )
}
