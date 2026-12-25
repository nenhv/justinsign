import type { ReactNode } from 'react'

const styles = {
  highlight: 'bg-amber-action text-on-amber-action hover:brightness-105',
  outline: 'border border-on-primary/60 text-on-primary hover:bg-on-primary/10',
}

interface ActionLinkProps {
  href: string
  variant: keyof typeof styles
  children: ReactNode
}

export function ActionLink({ href, variant, children }: ActionLinkProps) {
  return (
    <a href={href} className={
      'inline-flex min-h-11 items-center justify-center gap-2 rounded-sm px-5 py-2 font-semibold ' + styles[variant]
    }>
      {children}
    </a>
  )
}
