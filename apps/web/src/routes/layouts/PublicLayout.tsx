import type { ReactNode } from 'react'
import { PublicFooter } from '../../components/organisms/public/PublicFooter'
import { PublicHeader } from '../../components/organisms/public/PublicHeader'

export function PublicLayout({ children }: { children: ReactNode }) {
  return (
    <div id="top" className="flex min-h-dvh flex-col">
      <a href="#main" className="sr-only focus:not-sr-only focus:bg-surface focus:p-4">
        Chuyển đến nội dung chính
      </a>
      <PublicHeader />
      <main id="main" tabIndex={-1} className="flex-1">{children}</main>
      <PublicFooter />
    </div>
  )
}
