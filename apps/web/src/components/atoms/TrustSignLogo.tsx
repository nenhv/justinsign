export function TrustSignMark({ size }: { size: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 28 28" aria-hidden>
      <rect x="2" y="2" width="16" height="16" rx="4" className="fill-secondary" />
      <rect x="10" y="10" width="16" height="16" rx="4" className="fill-primary" />
      <path d="M14.5 18L17 20.5L22 15.5" className="stroke-on-primary"
        strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

export function TrustSignLogo({ compact = false }: { compact?: boolean }) {
  return (
    <a href="/#top" className={'inline-flex min-h-11 items-center gap-2 font-display font-semibold text-primary ' +
      (compact ? '-my-3 text-label-md' : 'text-lg')}>
      <TrustSignMark size={compact ? 20 : 26} />
      TrustSign
    </a>
  )
}
