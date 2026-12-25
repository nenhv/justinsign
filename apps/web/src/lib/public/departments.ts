export const departments = [
  {
    id: 'phap-che', name: 'Pháp chế',
    title: 'Rà soát điều khoản và kiểm tra tính toàn vẹn của hồ sơ',
    detail: 'Dùng trợ lý AI để tìm điều khoản phạt vi phạm, đối chiếu với đoạn trích trong hợp đồng và kiểm tra xem bản đã ký có bị thay đổi hay không.',
    highlights: [['AI', 'Tra cứu có trích dẫn'], ['SHA-256', 'Kiểm tra tính toàn vẹn']],
  },
  {
    id: 'nhan-su', name: 'Nhân sự',
    title: 'Số hóa hợp đồng lao động và hồ sơ tiếp nhận nhân sự mới',
    detail: 'Chuẩn bị hợp đồng lao động, đánh dấu vị trí ký cho nhân viên và người đại diện, sau đó theo dõi hồ sơ nào còn chờ ký.',
    highlights: [['PDF', 'Chuẩn bị hợp đồng'], ['PKI', 'Ký bằng chứng thư nội bộ']],
  },
  {
    id: 'kinh-doanh', name: 'Kinh doanh',
    title: 'Theo dõi hợp đồng dịch vụ từ lúc gửi đến khi ký xong',
    detail: 'Xác định thứ tự ký giữa các bên, kiểm tra hồ sơ đang chờ ai và tìm lại đúng phiên bản đã ký khi cần đối chiếu.',
    highlights: [['Ký lần lượt', 'Theo thứ tự đã chọn'], ['Hồ sơ', 'Theo dõi tiến độ ký']],
  },
  {
    id: 'van-hanh', name: 'Vận hành',
    title: 'Kiểm soát quyền truy cập và theo dõi thao tác nội bộ',
    detail: 'Giới hạn quyền xem theo vai trò, xác minh bản tài liệu đang sử dụng và tra lại lịch sử thao tác trên từng phiên bản.',
    highlights: [['RBAC', 'Phân quyền theo vai trò'], ['Nhật ký', 'Truy vết thao tác']],
  },
] as const

export type Department = (typeof departments)[number]

export function departmentFromHash(hash: string) {
  return departments.find(department => '#' + department.id === hash)
}

export function nextDepartment(index: number, key: string) {
  const count = departments.length
  switch (key) {
    case 'ArrowLeft': return departments[(index + count - 1) % count]
    case 'ArrowRight': return departments[(index + 1) % count]
    case 'Home': return departments[0]
    case 'End': return departments[count - 1]
    default: return undefined
  }
}
