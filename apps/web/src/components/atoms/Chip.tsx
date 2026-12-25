import type { ReactNode } from 'react'

const tones = {
  primary: 'bg-primary-container text-primary',
  accent: 'bg-secondary text-on-secondary',
  subtle: 'bg-secondary-container text-on-secondary-container',
}

export function Chip({ tone, children }: { tone: keyof typeof tones; children: ReactNode }) {
  return (
    <span className={'inline-flex w-fit rounded-full px-3 py-1 text-body-sm font-semibold ' + tones[tone]}>
      {children}
    </span>
  )
}
