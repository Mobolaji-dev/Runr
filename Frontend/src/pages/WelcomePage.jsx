import { useEffect } from 'react'
import { Navigate, useLocation, useNavigate } from 'react-router-dom'
import { getCurrentSessionUser } from '../api/authApi.js'
import { startDashboardPrefetch } from '../api/dashboardPrefetch.js'
import QuoteCarousel from '../components/onboarding/QuoteCarousel.jsx'
import LogoWordmark from '../components/ui/LogoWordmark.jsx'
import { COMRADE_PREFIX } from '../content/greetings.js'
import { STREET_WISDOM_QUOTES } from '../content/streetWisdom.js'
import { ROUTES } from '../routes.js'
import { hasToken } from '../utils/authToken.js'

const WELCOME_DISPLAY_MS = 2500

/**
 * Post-auth welcome splash matching Figma node 4:197 ("Runr · Welcome").
 * Shown only immediately after sign up or log in, then navigates to HOME with replace.
 */
function WelcomePage() {
  const location = useLocation()
  const navigate = useNavigate()

  const stateFullName =
    location.state && typeof location.state.fullName === 'string'
      ? location.state.fullName.trim()
      : ''
  const sessionUser = getCurrentSessionUser()
  const sessionFullName =
    sessionUser && typeof sessionUser.full_name === 'string' ? sessionUser.full_name.trim() : ''

  const arrivedFromAuth = Boolean(location.state && (location.state.fromAuth || stateFullName))
  const isDevDirectPreview = import.meta.env.DEV && !arrivedFromAuth
  const fullName = stateFullName || sessionFullName || (isDevDirectPreview ? 'Agba Osla' : '')

  useEffect(() => {
    if (isDevDirectPreview || !hasToken() || !arrivedFromAuth) {
      return undefined
    }

    startDashboardPrefetch()

    const timerId = window.setTimeout(() => {
      navigate(ROUTES.HOME, { replace: true })
    }, WELCOME_DISPLAY_MS)

    return () => window.clearTimeout(timerId)
  }, [arrivedFromAuth, isDevDirectPreview, navigate])

  if (!isDevDirectPreview && !hasToken()) {
    return <Navigate to={ROUTES.INTRO} replace />
  }

  if (!isDevDirectPreview && !arrivedFromAuth) {
    return <Navigate to={ROUTES.HOME} replace />
  }

  return (
    <div className="min-h-dvh bg-surface-inverse text-bg">
      <div className="mx-auto flex min-h-dvh w-full max-w-app flex-col justify-between px-6 pt-6 pb-[calc(var(--space-6)+env(safe-area-inset-bottom))]">
        <header className="flex min-h-[56px] items-center justify-center">
          <LogoWordmark tone="light" size="welcome" className="text-bg" />
        </header>

        <main className="my-auto flex flex-col items-center py-8 text-center">
          <h1 className="w-full space-y-3">
            <span className="font-body block text-[30px] leading-[38px] font-bold tracking-[-1px] text-bg">
              Welcome to Runr,
            </span>
            <span className="font-bricolage break-anywhere block text-[54px] leading-[56px] font-extrabold tracking-[-2px] text-primary">
              <span className="block">{COMRADE_PREFIX}</span>
              {fullName && <span className="block">{fullName}</span>}
            </span>
          </h1>

          <div
            aria-hidden="true"
            className="mt-9 h-[4px] w-[96px] overflow-hidden rounded-pill bg-primary-tint/20"
          >
            <div className="runr-welcome-bar h-full rounded-pill bg-primary" />
          </div>

          <p role="status" aria-live="polite" className="mt-3 text-small font-medium text-primary-tint">
            Getting your dashboard ready…
          </p>
        </main>

        <QuoteCarousel quotes={STREET_WISDOM_QUOTES} />
      </div>
    </div>
  )
}

export default WelcomePage
