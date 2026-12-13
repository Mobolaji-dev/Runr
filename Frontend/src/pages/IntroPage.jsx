import { ArrowRight } from 'lucide-react'
import { Link, Navigate } from 'react-router-dom'
import introPhoto from '../assets/images/onboarding-intro.webp'
import Button from '../components/ui/Button.jsx'
import Icon from '../components/ui/Icon.jsx'
import LogoWordmark from '../components/ui/LogoWordmark.jsx'
import { ROUTES } from '../routes.js'
import { hasToken } from '../utils/authToken.js'

/**
 * Intro landing screen matching Runr_intro.png.
 * Redirects authenticated users straight to HOME.
 */
function IntroPage() {
  if (hasToken()) {
    return <Navigate to={ROUTES.HOME} replace />
  }

  return (
    <div className="min-h-dvh bg-surface text-ink">
      <div className="mx-auto flex min-h-dvh w-full max-w-app flex-col bg-surface">
        <div className="relative min-h-60 flex-1 overflow-hidden bg-sunken">
          <img
            src={introPhoto}
            width={780}
            height={908}
            fetchPriority="high"
            alt="A student walking across campus carrying a parcel"
            className="h-full w-full object-cover object-top"
          />

          <div
            aria-hidden="true"
            className="bg-scrim-top pointer-events-none absolute inset-x-0 top-0 h-28"
          />

          <div className="absolute inset-x-0 top-0 px-4 pt-4">
            <LogoWordmark tone="light" />
          </div>
        </div>

        <main className="px-4 pt-6 pb-[calc(var(--space-6)+env(safe-area-inset-bottom))] text-center">
          <h1 className="text-display text-ink">
            Run <span className="text-primary-link">errands</span>.
            <br />
            At a tap.
          </h1>

          <p className="mx-auto mt-3 max-w-[36ch] text-body text-muted">
            Get things done on campus, or earn by running errands for other students.
          </p>

          <div className="mt-6">
            <Button
              variant="primary"
              to={ROUTES.SIGNUP_EMAIL}
              className="relative px-12"
            >
              <span>Continue</span>
              <span className="absolute right-4 flex items-center" aria-hidden="true">
                <Icon icon={ArrowRight} />
              </span>
            </Button>
          </div>

          <p className="mt-2 flex flex-wrap items-center justify-center gap-1 text-small text-muted">
            <span>Already have an account?</span>
            <Link
              to={ROUTES.LOGIN}
              className="inline-flex min-h-tap items-center px-1 font-bold text-ink underline"
            >
              Log in
            </Link>
          </p>
        </main>
      </div>
    </div>
  )
}

export default IntroPage
