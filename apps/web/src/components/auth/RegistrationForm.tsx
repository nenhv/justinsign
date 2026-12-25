import { CircleCheck } from 'lucide-react'
import type { RegistrationFormState } from '../../hooks/auth/useRegistration'
import { maskEmail, type FieldErrors, type RegistrationStep } from '../../lib/auth/registration'
import { TrustSignLogo } from '../atoms/TrustSignLogo'
import { SubmitButton } from '../atoms/SubmitButton'
import { FormField } from '../molecules/FormField'
import { StepIndicator } from '../molecules/StepIndicator'

const copy = {
  identity: { index: 0, title: 'Tạo tài khoản', action: 'Gửi mã xác minh' },
  recover: { index: 1, title: 'Yêu cầu mã mới', action: 'Gửi lại mã' },
  code: { index: 1, title: 'Kiểm tra email', action: 'Tiếp tục' },
  password: { index: 2, title: 'Đặt mật khẩu', action: 'Hoàn tất đăng ký' },
}

function Fields({ step, errors }: { step: RegistrationStep; errors: FieldErrors }) {
  return (
    <>
      {(step === 'identity' || step === 'password') && (
        <FormField name="displayName" label="Tên hiển thị" required autoComplete="name"
          placeholder="Nguyễn Minh" error={errors.displayName} />
      )}
      {(step === 'identity' || step === 'recover') && (
        <FormField name="email" label="Email" type="email" required autoComplete="email"
          placeholder="minh@example.test" maxLength={254} spellCheck={false} error={errors.email} />
      )}
      {step === 'code' && (
        <FormField name="code" label="Mã xác minh" hideLabel required inputMode="numeric" autoComplete="one-time-code"
          pattern="[0-9]{8}" placeholder="8 chữ số" className="tabular-nums md:text-body-lg" error={errors.code} />
      )}
      {step === 'password' && (
        <>
          <FormField name="password" label="Mật khẩu mới" type="password" required autoComplete="new-password"
            error={errors.password} />
          <FormField name="confirm" label="Nhập lại mật khẩu" type="password" required autoComplete="new-password"
            error={errors.confirm} />
          <ul className="list-disc space-y-1 pl-6 text-body-sm">
            <li>Mật khẩu dài từ 15 đến 128 ký tự.</li>
            <li>Hai mật khẩu phải trùng khớp, kể cả khoảng trắng.</li>
          </ul>
        </>
      )}
    </>
  )
}

export function RegistrationForm({ state }: { state: RegistrationFormState }) {
  const { step, pending, secure, limited, error, errors, heading, email } = state
  if (step === 'success') {
    return (
      <div className="my-auto space-y-4">
        <CircleCheck aria-hidden className="size-12 rounded-full bg-success-container p-2 text-on-success-container" />
        <h1 className="section-title" tabIndex={-1} ref={heading}>Đăng ký hoàn tất</h1>
        <p>Email đã được xác minh. Bước tiếp theo là đăng nhập. Tính năng đăng nhập sẽ sớm có trên TrustSign.</p>
        <a className="text-link" href="/">Về trang chủ</a>
      </div>
    )
  }
  const { index, title, action } = copy[step]
  const first = step === 'identity'
  const locked = pending || limited || !secure

  return (
    <form method="post" noValidate onSubmit={state.submit} aria-busy={pending}
      className={'flex flex-1 flex-col ' + (first ? 'gap-4' : 'gap-6 py-2')}>
      <div className="flex items-center justify-between">
        <StepIndicator labels={['Email', 'Mã', 'Mật khẩu']} current={index} />
        {first && <TrustSignLogo compact />}
      </div>
      <div className={first ? 'space-y-1' : 'space-y-2'}>
        <h1 className="font-display text-display-mobile text-primary focus:outline-none sm:text-display-lg"
          tabIndex={-1} ref={heading}>{title}</h1>
        <p className={first ? 'text-on-surface-variant' : 'wrap-anywhere text-body-lg text-primary'}>
          {first && 'Nhập tên và email để bắt đầu đăng ký TrustSign.'}
          {step === 'recover' && 'Nhập lại email đã đăng ký để yêu cầu mã mới trên trình duyệt này.'}
          {step === 'code' && <>Nhập mã xác minh 8 chữ số nếu bạn nhận được thư tại <strong>{maskEmail(email)}</strong>.</>}
          {step === 'password' && <>Hoàn tất để tạo tài khoản và xác minh email<br /><strong>{maskEmail(email)}</strong></>}
        </p>
      </div>
      {error && (
        <div ref={state.summary} role="alert" tabIndex={-1} className="text-error">
          {error}
          {limited && <button type="button" className="text-link block" onClick={state.dismissLimit}>Quay lại biểu mẫu</button>}
        </div>
      )}
      <fieldset key={state.revision} disabled={locked}
        className={'flex min-w-0 flex-col gap-4 ' + (first ? 'pt-1' : step === 'code' ? 'pt-2' : '')}>
        <Fields step={step} errors={errors} />
      </fieldset>
      <div className="mt-auto flex flex-col gap-4">
        <p role="status" className="text-body-sm text-on-surface-variant empty:hidden">
          {!secure ? 'Xem trước qua HTTP. Cần HTTPS để gửi yêu cầu.' : pending ? 'Đang xử lý yêu cầu…' : state.notice}
        </p>
        {!first && (
          <div className="flex flex-wrap items-center gap-x-2 text-body-sm text-secondary">
            {step !== 'recover' && (
              <>
                <button type="button" disabled={locked} onClick={step === 'code' ? state.resend : state.goToCode}
                  className="min-h-11 hover:underline disabled:text-on-surface-variant">
                  {step === 'code' ? 'Gửi lại mã' : 'Nhập lại mã'}
                </button>
                <span aria-hidden className="text-outline">|</span>
              </>
            )}
            {!pending && <a href="/register" className="inline-flex min-h-11 items-center hover:underline">Đổi email</a>}
          </div>
        )}
        <SubmitButton disabled={locked}>{pending ? 'Đang xử lý…' : action}</SubmitButton>
      </div>
    </form>
  )
}
