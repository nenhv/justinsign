import { ArrowUp, ShieldCheck } from 'lucide-react'
import { ActionLink } from '../atoms/ActionLink'

export function SecurityOverview() {
  return (
    <>
      <section id="bao-mat" className="border-y bg-surface-subtle">
        <div className="shell flex flex-wrap items-center justify-between gap-4 py-6">
          <h2 className="flex items-center gap-3 text-base text-primary">
            <ShieldCheck className="shrink-0" aria-hidden /> Bảo mật PKI nội bộ &amp; kiểm soát truy cập
          </h2>
          <ul className="flex flex-wrap gap-2 text-xs font-semibold">
            {['Internal Root CA', 'Toàn vẹn SHA-256', 'Phân quyền RBAC', 'Nhật ký kiểm toán'].map(label => (
              <li className="rounded-sm border bg-surface px-3 py-2" key={label}>{label}</li>
            ))}
          </ul>
        </div>
      </section>
      <div className="on-primary bg-primary text-on-primary">
        <div className="shell flex flex-wrap items-center justify-between gap-6 py-8">
          <div>
            <h2 className="section-title text-on-primary">Sẵn sàng số hóa quy trình ký kết của bạn?</h2>
            <p className="mt-2 text-primary-container">Xem trước cách TrustSign hỗ trợ từng bước trong vòng đời hợp đồng.</p>
          </div>
          <div className="flex flex-wrap gap-4">
            <ActionLink variant="highlight" href="/register">Tạo tài khoản</ActionLink>
            <ActionLink variant="outline" href="#top">Về đầu trang <ArrowUp size={16} aria-hidden /></ActionLink>
          </div>
        </div>
      </div>
    </>
  )
}
