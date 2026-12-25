import { TrustSignLogo } from '../../atoms/TrustSignLogo'

const navigation = [
  ['/#quy-trinh', 'Quy trình'],
  ['/#tinh-nang', 'Tính năng'],
  ['/#phong-ban', 'Giải pháp'],
  ['/#bao-mat', 'Bảo mật PKI'],
] as const

export function PublicHeader() {
  return (
    <header className="z-30 border-b bg-surface lg:sticky lg:top-0">
      <div className="shell flex min-h-16 flex-wrap items-center gap-x-8 py-2 text-label-md font-semibold">
        <TrustSignLogo />
        <nav aria-label="Điều hướng chính"
          className="order-last flex w-full flex-wrap gap-x-4 text-on-surface-variant lg:order-none lg:w-auto xl:gap-x-8">
          {navigation.map(([href, label]) => (
            <a key={href} href={href} className="inline-flex min-h-11 items-center hover:text-secondary">
              {label}
            </a>
          ))}
        </nav>
        <div className="ml-auto flex items-center gap-4">
          <span className="hidden text-on-surface-variant sm:inline">Đăng nhập · Sắp có</span>
          <a className="inline-flex min-h-11 items-center rounded-full bg-primary px-4 text-on-primary hover:bg-secondary"
            href="/register">Tạo tài khoản</a>
        </div>
      </div>
    </header>
  )
}
