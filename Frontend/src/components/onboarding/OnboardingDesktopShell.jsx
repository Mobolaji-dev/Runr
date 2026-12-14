import { Link } from 'react-router-dom'
import campusHero from '../../assets/images/campus-hero.jpg'
import { ROUTES } from '../../routes.js'

/**
 * Responsive shell for onboarding & auth screens (Signup steps + Login).
 * - Mobile (< lg): renders the standard full-height single-column surface unchanged.
 * - Desktop (lg+): matches the Figma 39:2 desktop visual system (#f8faf6 canvas,
 *   Runr top bar, left form card, right rounded campus hero with floating note).
 */
function OnboardingDesktopShell({
  children,
  badgeLabel = 'ESCROW PROTECTED',
  cardTitle = 'Paid only when done',
  cardSubtitle = 'Your payment stays held until both sides confirm delivery.',
}) {
  return (
    <div className="min-h-dvh bg-surface text-ink lg:bg-[#f8faf6]">
      <div className="mx-auto flex min-h-dvh w-full max-w-app flex-col lg:max-w-[1160px] lg:justify-center lg:gap-4 lg:px-8 lg:py-5 xl:px-10">
        {/* Desktop-only top brand bar matching Figma 39:2 */}
        <header className="hidden h-[38px] shrink-0 items-center justify-between lg:flex">
          <Link
            to={ROUTES.INTRO}
            className="font-bricolage text-[26px] leading-[30px] font-extrabold tracking-[-1px] text-ink focus-visible:outline-2 focus-visible:outline-primary-link"
          >
            Runr
          </Link>
          <p className="text-[13px] leading-[18px] font-medium text-[#40584a]">
            For students, by students
          </p>
        </header>

        <div className="flex flex-1 flex-col lg:grid lg:h-[550px] lg:flex-none lg:grid-cols-[minmax(0,46%)_1fr] lg:items-stretch lg:gap-4">
          {/* Form column (unchanged on mobile, elevated card on desktop) */}
          <div className="flex flex-1 flex-col overflow-y-auto px-6 pt-4 pb-[calc(var(--space-6)+env(safe-area-inset-bottom))] lg:h-full lg:rounded-[20px] lg:border lg:border-line/70 lg:bg-surface lg:px-8 lg:py-6 lg:shadow-[0_10px_30px_rgba(11,22,17,0.04)]">
            {children}
          </div>

          {/* Desktop-only right campus hero panel */}
          <aside
            aria-label="Runr campus preview"
            className="relative hidden h-full min-w-0 overflow-hidden rounded-[20px] bg-sunken lg:block"
          >
            <img
              src={campusHero}
              width={780}
              height={1040}
              decoding="async"
              alt="A student walking across campus carrying a parcel"
              className="absolute inset-0 h-full w-full object-cover object-[center_18%]"
            />

            <div className="runr-pop-in absolute bottom-4 left-4 max-w-[300px] rounded-[14px] bg-surface px-4 py-3 shadow-[0_8px_24px_rgba(11,22,17,0.12)]">
              <p className="text-[10px] leading-[14px] font-bold tracking-[1.2px] uppercase text-primary-link">
                {badgeLabel}
              </p>
              <p className="mt-0.5 text-[15px] leading-[20px] font-bold text-ink">
                {cardTitle}
              </p>
              <p className="mt-0.5 text-[11.5px] leading-[16px] font-medium text-[#40584a]">
                {cardSubtitle}
              </p>
            </div>
          </aside>
        </div>
      </div>
    </div>
  )
}

export default OnboardingDesktopShell
