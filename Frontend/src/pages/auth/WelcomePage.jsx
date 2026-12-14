import { useEffect, useState } from 'react'
import { Navigate, useLocation, useNavigate } from 'react-router-dom'
import { getCurrentSessionUser } from '../../api/authApi.js'
import { startDashboardPrefetch } from '../../api/dashboardPrefetch.js'
import QuoteCarousel from '../../components/onboarding/QuoteCarousel.jsx'
import LogoWordmark from '../../components/ui/LogoWordmark.jsx'
import { COMRADE_PREFIX } from '../../content/greetings.js'
import { STREET_WISDOM_QUOTES } from '../../content/streetWisdom.js'
import { ROUTES } from '../../routes.js'
import { hasToken } from '../../utils/authToken.js'
import { getShortDisplayName } from '../../utils/displayName.js'

const MIN_WELCOME_MS = 3400
const COMPLETE_HOLD_MS = 500
const TRICKLE_INTERVAL_MS = 220
const IN_FLIGHT_MAX_PROGRESS = 88

/**
 * Post-auth welcome splash ("Runr · Welcome").
 * Progress bar advances while dashboard server data is loading and only hits 100%
 * once the dashboard prefetch resolves, then navigates to HOME with replace.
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
  const shortWelcomeName = fullName ? getShortDisplayName(fullName, '') : ''

  const [progress, setProgress] = useState(isDevDirectPreview ? 45 : 12)

  useEffect(() => {
    if (isDevDirectPreview || !hasToken() || !arrivedFromAuth) {
      return undefined
    }

    let isCancelled = false
    let completeTimerId
    let navTimerId
    const startedAt = Date.now()

    // Trickle smoothly up to 85% while waiting on the server response.
    const trickleId = window.setInterval(() => {
      setProgress((prev) => {
        if (prev >= IN_FLIGHT_MAX_PROGRESS) {
          return prev
        }
        const step = Math.max(2, Math.round((IN_FLIGHT_MAX_PROGRESS - prev) * 0.16))
        return Math.min(IN_FLIGHT_MAX_PROGRESS, prev + step)
      })
    }, TRICKLE_INTERVAL_MS)

    const finishLoading = () => {
      if (isCancelled) {
        return
      }
      const elapsed = Date.now() - startedAt
      const remainingMinDelay = Math.max(0, MIN_WELCOME_MS - elapsed)

      completeTimerId = window.setTimeout(() => {
        if (isCancelled) {
          return
        }
        window.clearInterval(trickleId)
        setProgress(100)
        navTimerId = window.setTimeout(() => {
          if (!isCancelled) {
            navigate(ROUTES.HOME, { replace: true })
          }
        }, COMPLETE_HOLD_MS)
      }, remainingMinDelay)
    }

    // Drive completion directly from the server dashboard prefetch promise.
    startDashboardPrefetch().then(finishLoading, finishLoading)

    return () => {
      isCancelled = true
      window.clearInterval(trickleId)
      if (completeTimerId) {
        window.clearTimeout(completeTimerId)
      }
      if (navTimerId) {
        window.clearTimeout(navTimerId)
      }
    }
  }, [arrivedFromAuth, isDevDirectPreview, navigate])

  if (!isDevDirectPreview && !hasToken()) {
    return <Navigate to={ROUTES.INTRO} replace />
  }

  if (!isDevDirectPreview && !arrivedFromAuth) {
    return <Navigate to={ROUTES.HOME} replace />
  }

  return (
    <div className="min-h-dvh bg-surface-inverse text-bg">
      <div className="mx-auto flex min-h-dvh w-full max-w-app flex-col justify-between px-6 pt-6 pb-[calc(var(--space-6)+env(safe-area-inset-bottom))] lg:max-w-[680px] lg:py-10">
        <header className="flex min-h-[56px] items-center justify-center">
          <LogoWordmark tone="light" size="welcome" className="text-bg" />
        </header>

        <main className="my-auto flex flex-col items-center py-8 text-center">
          <h1 className="w-full space-y-3">
            <span className="font-body block text-[30px] leading-[38px] font-bold tracking-[-1px] text-bg lg:text-[32px] lg:leading-[40px]">
              Welcome to Runr,
            </span>
            <span className="font-bricolage break-anywhere block text-[54px] leading-[56px] font-extrabold tracking-[-2px] text-primary lg:text-[56px] lg:leading-[60px]">
              <span className="block">{COMRADE_PREFIX}</span>
              {shortWelcomeName && <span className="block">{shortWelcomeName}</span>}
            </span>
          </h1>

          <div
            role="progressbar"
            aria-label="Loading dashboard"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={progress}
            className="mt-9 h-[4px] w-[96px] overflow-hidden rounded-pill bg-primary-tint/20"
          >
            <div
              className="h-full rounded-pill bg-primary transition-[width] duration-300 ease-out motion-reduce:transition-none"
              style={{ width: `${progress}%` }}
            />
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
