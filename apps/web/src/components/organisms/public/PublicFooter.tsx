import { departments } from '../../../lib/public/departments'
import { LinkGroup } from '../../molecules/LinkGroup'

const productLinks = [
  { href: '/#quy-trinh', label: 'Ký số điện tử' },
  { href: '/#tinh-nang', label: 'Kho lưu trữ tài liệu' },
  { href: '/#bao-mat', label: 'PKI nội bộ (Internal CA)' },
  { href: '/#tinh-nang', label: 'Trợ lý AI tài liệu' },
]

const departmentLinks = departments.map(({ id, name }) => ({ href: '/#' + id, label: name }))

export function PublicFooter() {
  return (
    <footer className="bg-surface">
      <div className="shell py-8 text-body-sm text-on-surface-variant">
        <div className="grid gap-6 pb-6 min-[390px]:grid-cols-2 md:grid-cols-4">
          <LinkGroup title="Sản phẩm" links={productLinks} />
          <LinkGroup title="Giải pháp" links={departmentLinks} />
          <div className="space-y-3">
            <h2 className="text-sm text-on-surface">Tài khoản</h2>
            <a className="text-link" href="/register">Tạo tài khoản</a>
            <p>Đăng nhập · Sắp có</p>
          </div>
          <div className="space-y-3">
            <h2 className="text-sm text-on-surface">Thông tin đồ án</h2>
            <p>Hệ thống nguyên mẫu</p>
            <p>Chứng thư CA nội bộ thử nghiệm</p>
            <p>Không phải CA công cộng</p>
          </div>
        </div>
        <div className="flex flex-wrap justify-between gap-4 border-t pt-6">
          <p>TrustSign © 2026 · Đồ án tốt nghiệp Ký kết &amp; Quản lý Tài liệu Điện tử · CA nội bộ không thay thế CA công cộng.</p>
          <span className="font-semibold text-on-surface">Tiếng Việt</span>
        </div>
      </div>
    </footer>
  )
}
