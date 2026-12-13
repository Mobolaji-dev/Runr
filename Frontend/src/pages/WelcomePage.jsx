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
 * Post-auth welcome splash matching Runr___Welcome.png.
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
  const fullName = stateFullName || sessionFullName

  useEffect(() => {
    if (!hasToken() || !arrivedFromAuth) {
      return undefined
    }

    startDashboardPrefetch()

    const timerId = window.setTimeout(() => {
      navigate(ROUTES.HOME, { replace: true })
    }, WELCOME_DISPLAY_MS)

    return () => window.clearTimeout(timerId)
  }, [arrivedFromAuth, navigate])

  if (!hasToken()) {
    return <Navigate to={ROUTES.INTRO} replace />
  }

  if (!arrivedFromAuth) {
    return <Navigate to={ROUTES.HOME} replace />
  }

  return (
    <div className="min-h-dvh bg-surface-inverse text-on-inverse">
      <div className="mx-auto flex min-h-dvh w-full max-w-app flex-col justify-between px-4 pt-6 pb-[calc(var(--space-6)+env(safe-area-inset-bottom))]">
        <header className="flex justify-center pt-2">
          <LogoWordmark tone="light" />
        </header>

        <main className="my-auto flex flex-col items-center py-8 text-center">
          <h1 className="w-full space-y-2">
            <span className="block text-title text-on-inverse">Welcome to Runr,</span>
            <span className="break-anywhere block text-display text-primary-bright">
              {COMRADE_PREFIX}
              {fullName ? ` ${fullName}` : ''}
            </span>
          </h1>

          <div
            aria-hidden="true"
            className="mt-6 h-1.5 w-2/5 overflow-hidden rounded-pill bg-on-primary-track"
          >
            <div className="runr-welcome-bar h-full rounded-pill bg-primary-bright" />
          </div>

          <p role="status" aria-live="polite" className="mt-4 text-small text-on-inverse-muted">
            Getting your dashboard ready...
          </p>
        </main>

        <QuoteCarousel quotes={STREET_WISDOM_QUOTES} />
      </div>
    </div>
  )
}

export default WelcomePage
