import { useEffect, useState } from 'react'
import { Navigate, useLocation, useNavigate } from 'react-router-dom'
import { startDashboardPrefetch } from '../api/dashboardPrefetch.js'
import QuoteCarousel from '../components/onboarding/QuoteCarousel.jsx'
import LogoWordmark from '../components/ui/LogoWordmark.jsx'
import { getVisibleStreetWisdom } from '../data/streetWisdom.js'
import { ROUTES } from '../routes.js'
import { hasToken } from '../utils/authToken.js'

const MIN_DISPLAY_MS = 1500
const MAX_WAIT_MS = 6000
const COMPLETE_HOLD_MS = 200

/**
 * Post-signup welcome loader matching Runr___Welcome.png.
 * Starts a real dashboard prefetch on mount, holds at least 1.5s and at most 6s,
 * and navigates to HOME with `replace` once ready.
 */
function WelcomePage() {
  const location = useLocation()
  const navigate = useNavigate()
  const [progress, setProgress] = useState(30)

  const fullName =
    location.state && typeof location.state.fullName === 'string'
      ? location.state.fullName.trim()
      : ''

  useEffect(() => {
    if (!fullName) {
      return undefined
    }

    let isCancelled = false
    let hasMinElapsed = false
    let hasPrefetchSettled = false
    let hasCompleted = false
    let holdTimerId = null

    function finishAndRedirect() {
      if (isCancelled || hasCompleted) {
        return
      }
      hasCompleted = true
      setProgress(100)

      const prefersReducedMotion =
        typeof window !== 'undefined' &&
        typeof window.matchMedia === 'function' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches

      holdTimerId = window.setTimeout(
        () => {
          if (!isCancelled) {
            navigate(ROUTES.HOME, { replace: true })
          }
        },
        prefersReducedMotion ? 0 : COMPLETE_HOLD_MS,
      )
    }

    function maybeComplete() {
      if (hasMinElapsed && hasPrefetchSettled) {
        finishAndRedirect()
      }
    }

    const minTimerId = window.setTimeout(() => {
      hasMinElapsed = true
      maybeComplete()
    }, MIN_DISPLAY_MS)

    const maxTimerId = window.setTimeout(() => {
      finishAndRedirect()
    }, MAX_WAIT_MS)

    startDashboardPrefetch()
      .catch(() => {
        // Dashboard renders its own error state if prefetch fails.
      })
      .finally(() => {
        hasPrefetchSettled = true
        maybeComplete()
      })

    return () => {
      isCancelled = true
      window.clearTimeout(minTimerId)
      window.clearTimeout(maxTimerId)
      if (holdTimerId !== null) {
        window.clearTimeout(holdTimerId)
      }
    }
  }, [fullName, navigate])

  if (!fullName) {
    return <Navigate to={hasToken() ? ROUTES.HOME : ROUTES.INTRO} replace />
  }

  const visibleQuotes = getVisibleStreetWisdom()

  return (
    <div className="min-h-dvh bg-on-primary text-surface">
      <div className="mx-auto flex min-h-dvh w-full max-w-app flex-col justify-between px-4 pt-6 pb-[calc(var(--space-6)+env(safe-area-inset-bottom))]">
        <header className="flex justify-center pt-2">
          <LogoWordmark tone="light" />
        </header>

        <main className="my-auto flex flex-col items-center py-8 text-center">
          <h1 className="w-full space-y-2">
            <span className="block text-title text-surface">Welcome to Runr,</span>
            <span className="break-anywhere block text-display text-primary">
              Comrade {fullName}
            </span>
          </h1>

          <div
            role="progressbar"
            aria-label="Preparing your dashboard"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={progress}
            className="mt-6 h-1.5 w-2/5 overflow-hidden rounded-pill bg-on-primary-track"
          >
            <div
              className="h-full rounded-pill bg-primary transition-[width] duration-300 ease-out motion-reduce:transition-none"
              style={{ width: `${progress}%` }}
            />
          </div>

          <p role="status" aria-live="polite" className="mt-4 text-small text-surface">
            Getting your dashboard ready...
          </p>
        </main>

        <QuoteCarousel quotes={visibleQuotes} />
      </div>
    </div>
  )
}

export default WelcomePage
