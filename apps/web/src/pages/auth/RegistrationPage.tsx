import { RegistrationArt } from '../../components/auth/RegistrationArt'
import { RegistrationForm } from '../../components/auth/RegistrationForm'
import { useRegistration, type RegistrationOptions } from '../../hooks/auth/useRegistration'
import { AuthLayout } from '../../routes/layouts/AuthLayout'

export function RegistrationPage(options: RegistrationOptions) {
  const registration = useRegistration(options)
  return (
    <AuthLayout illustration={<RegistrationArt step={registration.step} />}>
      <RegistrationForm state={registration} />
    </AuthLayout>
  )
}
