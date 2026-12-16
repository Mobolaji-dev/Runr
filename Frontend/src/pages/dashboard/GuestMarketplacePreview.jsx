import { ArrowRight, Bell, MapPin, Smile, Star } from 'lucide-react'
import { Link } from 'react-router-dom'
import { getRunnerRating, getSenderRating } from '../../api/reviewsApi.js'
import { DEMO_ERRANDS } from '../../data/demoErrands.js'
import AppLayout from '../../components/ui/AppLayout.jsx'
import Avatar from '../../components/ui/Avatar.jsx'
import CategoryIllustration from '../../components/ui/CategoryIllustration.jsx'
import Icon from '../../components/ui/Icon.jsx'
import VerifiedBadge from '../../components/ui/VerifiedBadge.jsx'
import { ROUTES } from '../../routes.js'
import { getCategoryLabel } from '../../utils/categoryLabels.js'
import { formatDeadline } from '../../utils/formatDeadline.js'
import { formatNaira } from '../../utils/formatNaira.js'

const RUNNERS = [
  { name: 'Tobi', tint: 'bg-tint-green' },
  { name: 'Amara', tint: 'bg-tint-warm' },
  { name: 'Zainab', tint: 'bg-primary-tint' },
]

/**
 * Guest marketplace dashboard matching Figma node 40:1510 ("Runr · Marketplace · Guest preview").
 */
function GuestMarketplacePreview() {
  return (
    <AppLayout hideNav className="px-6 pt-4 pb-[calc(96px+env(safe-area-inset-bottom))]">
      <div className="space-y-6">
        <header className="flex items-center justify-between gap-4 pt-1">
          <div className="min-w-0">
            <p className="text-[15px] leading-[20px] font-medium text-muted">Explore Runr</p>
            <h1 className="font-bricolage mt-0.5 text-[34px] leading-[38px] font-extrabold tracking-[-1.2px] text-ink">
              Guest preview
            </h1>
            <p className="mt-1 text-[12px] leading-[16px] font-bold text-primary-link">
              Browse-only access
            </p>
          </div>
          <Link
            to={ROUTES.GUEST_PROFILE}
            aria-label="View guest profile"
            className="flex h-[52px] w-[52px] shrink-0 items-center justify-center rounded-pill bg-primary-tint text-primary-link focus-visible:outline-2 focus-visible:outline-primary-link"
          >
            <Icon icon={Smile} size={28} strokeWidth={2} />
          </Link>
        </header>

        <section aria-labelledby="guest-runners-heading" className="space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <h2
              id="guest-runners-heading"
              className="font-bricolage text-[25px] leading-[30px] font-extrabold tracking-[-0.6px] text-ink"
            >
              Verified runners
            </h2>
            <span className="inline-flex shrink-0 items-center gap-1 rounded-pill bg-tint-green px-2.5 py-1 text-[11px] leading-[15px] font-bold text-primary-link">
              <Icon icon={MapPin} size={12} strokeWidth={2} /> On campus
            </span>
          </div>

          <ul className="grid grid-cols-3 gap-2.5">
            {RUNNERS.map((runner) => {
              const rating = getRunnerRating(runner.name)
              return (
                <li
                  key={runner.name}
                  className="flex min-h-[144px] flex-col items-center justify-center gap-1 rounded-[17px] border border-line bg-surface px-2 py-3 text-center"
                >
                  <Avatar
                    name={runner.name}
                    size="md"
                    className={`h-12 w-12 ${runner.tint}`}
                    alt={`Verified campus runner ${runner.name}`}
                  />
                  <span className="mt-0.5 flex items-center gap-1 text-[14px] leading-[18px] font-bold text-ink">
                    {runner.name}
                    <VerifiedBadge variant="compact" />
                  </span>
                  <span
                    className="inline-flex items-center gap-0.5 text-[11.5px] leading-[15px] font-bold text-ink"
                    aria-label={`Rated ${rating.average.toFixed(1)} out of 5`}
                  >
                    <Star size={11} aria-hidden="true" className="fill-amber-400 text-amber-500" />
                    <span className="font-numbers">{rating.average.toFixed(1)}</span>
                  </span>
                  <span className="text-[11px] leading-[15px] font-medium text-muted">
                    Campus runner
                  </span>
                </li>
              )
            })}
          </ul>

          <div className="flex items-center gap-2 rounded-md bg-tint-green px-3 py-2 text-[12px] leading-[16px] font-medium text-muted">
            <Icon icon={Bell} size={16} className="shrink-0 text-primary-link" />
            <p>Browse public errands and verified runners. Sign in to see who’s near you.</p>
          </div>
        </section>

        <section aria-labelledby="guest-errands-heading" className="space-y-2.5">
          <div className="flex items-center justify-between gap-3">
            <h2
              id="guest-errands-heading"
              className="font-bricolage text-[25px] leading-[30px] font-extrabold tracking-[-0.6px] text-ink"
            >
              Campus errands
            </h2>
            <Link
              to={ROUTES.BROWSE}
              className="inline-flex min-h-tap items-center gap-1 text-[13px] leading-[18px] font-bold text-primary-link"
            >
              See all <Icon icon={ArrowRight} size={14} strokeWidth={2.2} />
            </Link>
          </div>

          <ul className="grid grid-cols-2 gap-2.5">
            {DEMO_ERRANDS.slice(0, 2).map((errand) => {
              const posterName = errand.poster?.full_name || 'Ayo A.'
              const senderRating = getSenderRating(posterName)
              return (
                <li key={errand.id}>
                  <Link
                    to={`/errands/${errand.id}`}
                    className="flex h-full min-h-[208px] flex-col overflow-hidden rounded-[18px] border border-line bg-surface transition-colors hover:border-primary-link focus-visible:outline-2 focus-visible:outline-primary"
                  >
                    <CategoryIllustration category={errand.category} className="!h-[70px]" />
                    <div className="flex flex-1 flex-col gap-1 px-3 py-2.5">
                      <span className="text-[10px] leading-[13px] font-bold tracking-[0.35px] uppercase text-muted">
                        {getCategoryLabel(errand.category)}
                      </span>
                      <span className="line-clamp-2 min-h-[34px] text-[13.5px] leading-[17px] font-bold text-ink">
                        {errand.title}
                      </span>
                      <span className="flex items-center justify-between gap-1 pt-0.5">
                        <span className="flex min-w-0 items-center gap-1">
                          <Avatar name={posterName} size="sm" className="!h-4 !w-4" alt="" />
                          <span className="truncate text-[11px] font-medium text-muted">
                            {posterName}
                          </span>
                        </span>
                        <span className="inline-flex shrink-0 items-center gap-0.5 text-[11px] font-bold text-ink">
                          <Star
                            size={10}
                            aria-hidden="true"
                            className="fill-amber-400 text-amber-500"
                          />
                          <span className="font-numbers">{senderRating.average.toFixed(1)}</span>
                        </span>
                      </span>
                      <span className="mt-auto flex items-baseline justify-between gap-1 pt-2">
                        <span className="font-numbers text-[14px] leading-[20px] font-bold text-ink">
                          {formatNaira(errand.price_kobo)}
                        </span>
                        <span className="text-[11px] leading-[16px] font-medium text-muted">
                          {formatDeadline(errand.deadline)
                            .replace(/^Due /, '')
                            .replace(':00 ', ' ')}
                        </span>
                      </span>
                    </div>
                  </Link>
                </li>
              )
            })}
          </ul>
        </section>

        <aside className="rounded-[15px] bg-tint-green px-4 py-3 text-[13px] leading-[18px] text-muted">
          <h2 className="text-[14px] leading-[20px] font-bold text-on-primary-surface">
            Looking around?
          </h2>
          <p className="mt-0.5">
            You can browse as a guest. Log in to request or run an errand.
          </p>
        </aside>
      </div>

      <div className="fixed inset-x-0 bottom-0 z-20 px-4 pb-[calc(14px+env(safe-area-inset-bottom))]">
        <div className="mx-auto flex h-[64px] w-full max-w-app items-center justify-between gap-3 rounded-[25px] bg-on-primary-surface px-4 text-on-inverse shadow-chrome">
          <div className="min-w-0">
            <p className="text-[14px] leading-[18px] font-bold text-on-inverse">
              Browsing as a guest
            </p>
            <p className="text-[12px] leading-[16px] text-on-inverse-muted">
              Posting isn’t available
            </p>
          </div>
          <Link
            to={ROUTES.LOGIN}
            className="inline-flex h-10 shrink-0 items-center justify-center rounded-md bg-primary px-5 text-small font-bold text-on-primary transition-colors hover:bg-primary-pressed focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-bright"
          >
            Log in
          </Link>
        </div>
      </div>
    </AppLayout>
  )
}

export default GuestMarketplacePreview
