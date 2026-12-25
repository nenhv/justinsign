export type RegistrationStep = 'identity' | 'recover' | 'code' | 'password' | 'success'
export type FieldName = 'email' | 'displayName' | 'code' | 'password' | 'confirm'
export type FieldErrors = Partial<Record<FieldName, string>>

const atom = /^[A-Za-z0-9!#$%&'*+/=?^_`{|}~-]+$/
const label = /^[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?$/

export function isMailbox(value: string) {
  if (/[^\x20-\x7e]/.test(value)) return false
  const address = value.trim()
  const [local, domain, extra] = address.split('@')
  if (address.length > 254 || !local || !domain || extra !== undefined || local.length > 64) return false
  const labels = domain.split('.')
  return local.split('.').every(part => atom.test(part)) &&
    labels.length >= 2 && labels.every(part => label.test(part))
}

export function maskEmail(email: string) {
  const at = email.indexOf('@')
  return (at > 1 ? email[0] : '') + '•••' + email.slice(at)
}

export function validateRegistration(step: RegistrationStep, form: FormData) {
  const errors: FieldErrors = {}
  const email = String(form.get('email') ?? '')
  const displayName = String(form.get('displayName') ?? '').trim()
  const code = String(form.get('code') ?? '')
  const password = String(form.get('password') ?? '')
  if ((step === 'identity' || step === 'recover') && !isMailbox(email)) {
    errors.email = 'Nhập địa chỉ email hợp lệ, tối đa 254 ký tự ASCII.'
  }
  if ((step === 'identity' || step === 'password') &&
      (!displayName || displayName.includes('\0') || [...displayName].length > 120)) {
    errors.displayName = 'Nhập tên từ 1 đến 120 ký tự.'
  }
  if (step === 'code' && !/^[0-9]{8}$/.test(code)) {
    errors.code = 'Nhập đủ 8 chữ số trong email.'
  }
  if (step === 'password') {
    const length = [...password].length
    if (length < 15 || length > 128) errors.password = 'Mật khẩu cần từ 15 đến 128 ký tự.'
    if (!form.get('confirm') || form.get('confirm') !== password) {
      errors.confirm = 'Mật khẩu nhập lại chưa khớp.'
    }
  }
  return { errors, email: email.trim(), displayName, code, password }
}

export function registrationError(status: number, completing: boolean) {
  switch (status) {
    case 403: return 'Yêu cầu bị từ chối. Hãy mở đúng địa chỉ HTTPS của TrustSign.'
    case 404: return 'Dịch vụ đăng ký chưa được bật hoặc đường dẫn API không đúng. Vui lòng liên hệ quản trị viên.'
    case 409: return 'Không thể tiếp tục yêu cầu này. Hãy kiểm tra lại trước khi thử tiếp.'
    case 410: return 'Mã đã hết hạn. Hãy yêu cầu mã mới trên trình duyệt này.'
    case 422: return completing
      ? 'Mã hoặc thông tin đăng ký không hợp lệ. Kiểm tra lại hoặc yêu cầu mã mới trên trình duyệt này.'
      : 'Thông tin chưa hợp lệ. Kiểm tra lại yêu cầu.'
    case 429: return 'Quá nhiều yêu cầu. Vui lòng đợi trước khi thử lại.'
    default: return completing
      ? 'Chưa rõ đăng ký đã hoàn tất chưa. Hãy kiểm tra email trước khi yêu cầu mã mới. Nếu đã hoàn tất, bước tiếp theo là đăng nhập.'
      : 'Chưa nhận được xác nhận từ dịch vụ. Kiểm tra email và kết nối trước khi thử lại.'
  }
}
