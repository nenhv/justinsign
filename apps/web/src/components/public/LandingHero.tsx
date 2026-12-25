import { ArrowRight } from 'lucide-react'
import { ActionLink } from '../atoms/ActionLink'
import { Chip } from '../atoms/Chip'
import { WorkspacePreview } from './WorkspacePreview'

export function LandingHero() {
  return (
    <>
      <section className="on-primary bg-primary text-on-primary">
        <div className="shell grid items-center gap-8 py-8 lg:grid-cols-2">
          <div className="flex flex-col gap-4">
            <Chip tone="accent">Ký số PKI nội bộ &amp; trợ lý AI tài liệu</Chip>
            <h1 className="font-display text-display-mobile sm:text-display-lg">
              Ký kết và xác minh tài liệu điện tử
            </h1>
            <p className="max-w-xl text-body-lg text-primary-container">
              Với nguyên mẫu TrustSign, bạn có thể xem trước quy trình gửi hợp đồng, ký số bằng chứng thư nội bộ,
              kiểm tra tính toàn vẹn và rà soát điều khoản cùng trợ lý AI.
            </p>
            <div className="flex flex-wrap gap-4">
              <ActionLink variant="highlight" href="/register">
                Tạo tài khoản <ArrowRight aria-hidden size={18} />
              </ActionLink>
              <ActionLink variant="outline" href="#tinh-nang">
                Khám phá tính năng
              </ActionLink>
            </div>
            <p className="text-body-sm text-primary-container">Các tính năng dưới đây đang được phát triển.</p>
          </div>
          <WorkspacePreview />
        </div>
      </section>
      <div className="border-b bg-surface">
        <div className="shell flex flex-wrap items-center justify-between gap-4 py-6">
          <p className="text-label-md text-on-surface-variant">Kiến trúc cốt lõi của nền tảng TrustSign</p>
          <ul className="flex flex-wrap gap-x-8 gap-y-2 font-display text-base font-semibold text-primary">
            <li>Quản lý tài liệu</li>
            <li>PKI nội bộ</li>
            <li>Xác minh SHA-256</li>
            <li>Trợ lý AI</li>
            <li>Nhật ký kiểm toán</li>
          </ul>
        </div>
      </div>
    </>
  )
}
