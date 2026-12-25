import { useEffect } from 'react'
import { RegistrationPage } from '../pages/auth/RegistrationPage'
import { LandingPage } from '../pages/public/LandingPage'
import { PublicLayout } from './layouts/PublicLayout'

const verifyPath = '/register/verify'

function showVerification() {
  window.history.pushState(null, '', verifyPath)
}

function RegistrationRoute({ recovering }: { recovering: boolean }) {
  useEffect(() => {
    // History never contains the registration context. Re-enter through a blank form.
    function reload() { window.location.reload() }
    function restore(event: PageTransitionEvent) { if (event.persisted) reload() }
    window.addEventListener('popstate', reload)
    window.addEventListener('pageshow', restore)
    return () => {
      window.removeEventListener('popstate', reload)
      window.removeEventListener('pageshow', restore)
    }
  }, [])

  return <RegistrationPage initialStep={recovering ? 'recover' : 'identity'} onAccepted={showVerification} />
}

export function AppRoutes({ pathname }: { pathname: string }) {
  if (pathname === '/register' || pathname === verifyPath) {
    return <RegistrationRoute recovering={pathname === verifyPath} />
  }
  return (
    <PublicLayout>
      {pathname === '/' ? <LandingPage /> : (
        <div className="shell py-8">
          <h1 className="section-title">Không tìm thấy trang</h1>
          <a className="text-link" href="/">Về trang chủ TrustSign</a>
        </div>
      )}
    </PublicLayout>
  )
}
