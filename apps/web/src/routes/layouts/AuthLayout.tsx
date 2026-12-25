import type { ReactNode } from 'react'

interface AuthLayoutProps {
  children: ReactNode
  illustration: ReactNode
}

export function AuthLayout({ children, illustration }: AuthLayoutProps) {
  return (
    <main className="relative isolate flex min-h-dvh items-center justify-center bg-surface-panel p-4 sm:p-8">
      <div aria-hidden className="pointer-events-none fixed inset-0 -z-10 flex flex-col opacity-40 blur-sm">
        <div className="h-14 border-b bg-surface" />
        <div className="h-32 bg-tertiary" />
        <div className="flex-1 bg-background" />
        <div className="h-24 bg-on-surface" />
      </div>
      <div className="grid min-h-[540px] w-full max-w-[440px] overflow-hidden bg-surface shadow-2xl
        md:max-w-[880px] md:grid-cols-2">
        <section className="flex min-w-0 flex-col bg-surface p-5 sm:p-8">
          {children}
        </section>
        <aside aria-hidden className="relative hidden overflow-hidden md:grid">{illustration}</aside>
      </div>
    </main>
  )
}
