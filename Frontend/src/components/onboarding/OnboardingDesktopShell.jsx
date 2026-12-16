import { Link } from 'react-router-dom'
import { ROUTES } from '../../routes.js'
import DesktopShowcasePanel from './DesktopShowcasePanel.jsx'

/**
 * Responsive shell for Login and mobile-routed signup screens.
 * - Mobile (< lg): renders the standard single-column surface unchanged.
 * - Desktop (lg+): matches the Sana-inspired minimalist white split layout (no top navbar)
 *   with the form on the left and the dark angled Runr workspace showcase on the right.
 */
function OnboardingDesktopShell({ children }) {
  return (
    <div className="min-h-dvh bg-surface text-ink">
      <div className="mx-auto flex min-h-dvh w-full max-w-app flex-col lg:max-w-[1320px] lg:justify-between lg:px-10 lg:py-7 xl:px-14">
        {/* Desktop-only minimal top-left brand mark (no navbar) */}
        <header className="hidden h-[32px] shrink-0 items-center lg:flex">
          <Link
            to={ROUTES.INTRO}
            className="inline-flex items-center gap-2 focus-visible:outline-2 focus-visible:outline-primary-link"
          >
            <img
              src="/favicon.svg?v=2"
              width={28}
              height={28}
              alt=""
              className="h-7 w-7 shrink-0 rounded-[8px]"
            />
            <span className="font-bricolage text-[20px] leading-none font-extrabold tracking-[-0.8px] text-ink">
              Runr
            </span>
          </Link>
        </header>

        <div className="flex flex-1 flex-col lg:my-auto lg:grid lg:h-[560px] lg:max-h-[calc(100dvh-100px)] lg:flex-none lg:grid-cols-[minmax(0,44%)_1fr] lg:items-center lg:gap-10 xl:gap-14">
          {/* Form column — z-20 & justify-start prevent clipping or overlap on shorter viewports */}
          <div className="relative z-20 flex flex-1 flex-col px-6 pt-4 pb-[calc(var(--space-6)+env(safe-area-inset-bottom))] lg:mx-auto lg:h-full lg:w-full lg:max-w-[400px] lg:justify-start lg:overflow-y-auto lg:px-2 lg:py-4">
            {children}
          </div>

          {/* Desktop-only right dark showcase panel */}
          <aside aria-label="Runr campus workspace preview" className="relative z-10 hidden h-full lg:block">
            <DesktopShowcasePanel />
          </aside>
        </div>

        <div className="hidden h-[12px] shrink-0 lg:block" aria-hidden="true" />
      </div>
    </div>
  )
}

export default OnboardingDesktopShell
