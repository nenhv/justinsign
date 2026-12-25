import { ArrowRight } from 'lucide-react'
import { SectionHeading } from '../molecules/SectionHeading'

const features = [
  {
    title: 'Ký số điện tử (eSignature)',
    detail: 'Chỉ định người ký, vị trí ký và thứ tự xử lý trên cùng một hợp đồng PDF.',
    href: '#quy-trinh', link: 'Xem quy trình ký',
  },
  {
    title: 'Kho lưu trữ & quản lý hồ sơ',
    detail: 'Tìm lại hợp đồng theo hồ sơ, phân biệt các phiên bản và theo dõi tiến độ ký.',
    href: '#phong-ban', link: 'Xem cách quản lý hồ sơ',
  },
  {
    title: 'Hạ tầng PKI nội bộ',
    detail: 'Gắn chữ ký với chứng thư do hệ thống CA thử nghiệm của TrustSign cấp trong phạm vi đồ án.',
    href: '#bao-mat', link: 'Xem kiến trúc PKI',
  },
  {
    title: 'Xác minh tính toàn vẹn',
    detail: 'Kiểm tra chữ ký và đối chiếu mã băm SHA-256 để phát hiện thay đổi trong nội dung đã ký.',
    href: '#quy-trinh', link: 'Xem bước xác minh',
  },
  {
    title: 'Trợ lý AI tài liệu',
    detail: 'Tra cứu và tóm tắt điều khoản từ tài liệu bạn có quyền xem. Đối chiếu từng câu trả lời với đoạn trích gốc.',
    href: '#phong-ban', link: 'Xem ứng dụng theo phòng ban',
  },
  {
    title: 'Nhật ký kiểm toán (Audit Trail)',
    detail: 'Theo dõi ai đã thực hiện thao tác nào, vào thời điểm nào và trên phiên bản tài liệu nào.',
    href: '#bao-mat', link: 'Xem cơ chế kiểm soát',
  },
]

export function FeatureOverview() {
  return (
    <section id="tinh-nang" className="border-y bg-surface">
      <div className="shell py-8">
        <SectionHeading
          title="Hệ sinh thái tính năng TrustSign"
          description="Sáu nhóm tính năng trong kế hoạch phát triển của đồ án."
          action={
            <a className="text-link" href="#phong-ban">
              Giải pháp theo phòng ban <ArrowRight aria-hidden size={16} />
            </a>
          }
        />
        <ul className="mt-6 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {features.map(({ title, detail, href, link }) => (
            <li key={title} className="card flex flex-col gap-3 bg-surface-subtle pb-3">
              <h3 className="text-title-md text-primary">{title}</h3>
              <p className="text-body-sm text-on-surface-variant">{detail}</p>
              <a className="text-link mt-auto self-start" href={href}>{link} <ArrowRight size={14} aria-hidden /></a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
