import { FilePenLine, PenLine, ShieldCheck } from 'lucide-react'
import { SectionHeading } from '../molecules/SectionHeading'

const steps = [
  {
    icon: FilePenLine, color: 'bg-primary-container text-primary',
    title: '1. Khởi tạo & quản lý',
    detail: 'Tải hợp đồng PDF lên, thêm người nhận theo thứ tự ký và đặt ô chữ ký vào đúng vị trí trên tài liệu.',
  },
  {
    icon: PenLine, color: 'bg-secondary-container text-secondary',
    title: '2. Ký số PKI nội bộ',
    detail: 'Mỗi người ký xem lại đúng phiên bản hợp đồng và xác nhận ký bằng chứng thư số nội bộ của mình.',
  },
  {
    icon: ShieldCheck, color: 'bg-tertiary-container text-tertiary',
    title: '3. Xác minh & trợ lý AI',
    detail: 'Kiểm tra chữ ký và tính toàn vẹn của bản đã ký. Đặt câu hỏi cho trợ lý AI để tra cứu điều khoản kèm trích dẫn.',
  },
]

export function SigningSteps() {
  return (
    <section id="quy-trinh" className="shell py-8">
      <SectionHeading
        title="Chu trình ký kết khép kín với TrustSign"
        description="Quy trình dự kiến từ lúc chuẩn bị hợp đồng đến khi kiểm tra bản đã ký."
      />
      <ol className="mt-6 grid gap-6 md:grid-cols-3">
        {steps.map(({ icon: Icon, color, title, detail }) => (
          <li key={title} className="card flex flex-col gap-4">
            <span className={'grid size-11 place-items-center rounded-lg ' + color}><Icon aria-hidden /></span>
            <h3 className="text-lg leading-6 text-primary">{title}</h3>
            <p className="text-on-surface-variant">{detail}</p>
          </li>
        ))}
      </ol>
    </section>
  )
}
