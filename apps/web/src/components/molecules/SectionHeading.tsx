import type { ReactNode } from 'react'

interface SectionHeadingProps {
  title: string
  description: string
  action?: ReactNode
}

export function SectionHeading({ title, description, action }: SectionHeadingProps) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-x-4">
      <div>
        <h2 className="section-title">{title}</h2>
        <p className="mt-2 text-on-surface-variant">{description}</p>
      </div>
      {action}
    </div>
  )
}
