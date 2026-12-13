import { ArrowRight, Bell, MapPin, Smile } from 'lucide-react'
import { Link } from 'react-router-dom'
import { DEMO_ERRANDS } from '../data/demoErrands.js'
import AppLayout from '../components/ui/AppLayout.jsx'
import Avatar from '../components/ui/Avatar.jsx'
import CategoryIllustration from '../components/ui/CategoryIllustration.jsx'
import Icon from '../components/ui/Icon.jsx'
import VerifiedBadge from '../components/ui/VerifiedBadge.jsx'
import { ROUTES } from '../routes.js'
import { getCategoryLabel } from '../utils/categoryLabels.js'
import { formatDeadline } from '../utils/formatDeadline.js'
import { formatNaira } from '../utils/formatNaira.js'

const RUNNERS = [
  { name: 'Tobi', tint: 'bg-tint-green' },
  { name: 'Amara', tint: 'bg-tint-warm' },
  { name: 'Zainab', tint: 'bg-primary-tint' },
]

function GuestMarketplacePreview() {
  return (
    <AppLayout hideNav className="pt-4 pb-36">
      <div className="space-y-8">
        <header className="flex items-start justify-between gap-4">
          <div>
            <p className="text-title text-muted">Explore Runr</p>
            <h1 className="mt-1 text-display font-extrabold text-ink">Guest preview</h1>
            <p className="mt-2 text-heading font-bold text-primary-link">Browse-only access</p>
          </div>
          <Link to={ROUTES.GUEST_PROFILE} aria-label="View guest profile" className="flex h-16 w-16 shrink-0 items-center justify-center rounded-pill bg-primary-tint text-primary-link focus-visible:outline-2 focus-visible:outline-primary">
            <Icon icon={Smile} className="h-9 w-9" />
          </Link>
        </header>

        <section aria-labelledby="guest-runners-heading">
          <div className="mb-4 flex items-center justify-between gap-2">
            <h2 id="guest-runners-heading" className="text-title font-extrabold text-ink">Verified runners</h2>
            <span className="inline-flex min-h-10 items-center gap-1 rounded-pill bg-primary-tint px-3 text-small font-bold text-primary-link"><Icon icon={MapPin} /> On campus</span>
          </div>
          <ul className="grid grid-cols-3 gap-3">
            {RUNNERS.map((runner) => (
              <li key={runner.name} className="flex min-h-52 flex-col items-center justify-center gap-2 rounded-md border border-line bg-surface px-2 py-4 text-center">
                <Avatar name={runner.name} size="lg" className={runner.tint} alt={`Verified campus runner ${runner.name}`} />
                <span className="flex items-center gap-1 text-heading font-bold text-ink">{runner.name}<VerifiedBadge variant="compact" /></span>
                <span className="text-small text-muted">Campus runner</span>
              </li>
            ))}
          </ul>
          <div className="mt-3 flex items-center gap-3 rounded-md bg-primary-tint px-4 py-3 text-body text-muted">
            <Icon icon={Bell} className="shrink-0 text-primary-link" />
            <p>Browse public errands and verified runners. Sign in to see who’s near you.</p>
          </div>
        </section>

        <section aria-labelledby="guest-errands-heading">
          <div className="mb-4 flex items-center justify-between gap-3">
            <h2 id="guest-errands-heading" className="text-title font-extrabold text-ink">Campus errands</h2>
            <Link to={ROUTES.BROWSE} className="inline-flex min-h-tap items-center gap-2 text-body font-bold text-primary-link">See all <Icon icon={ArrowRight} /></Link>
          </div>
          <ul className="grid grid-cols-2 gap-3">
            {DEMO_ERRANDS.slice(0, 2).map((errand) => (
              <li key={errand.id}>
                <Link to={`/errands/${errand.id}`} className="block min-h-80 overflow-hidden rounded-lg border border-line bg-surface focus-visible:outline-2 focus-visible:outline-primary">
                  <CategoryIllustration category={errand.category} className="!h-32" />
                  <div className="flex min-h-48 flex-col p-3">
                    <span className="text-caption font-bold text-muted">{getCategoryLabel(errand.category)}</span>
                    <span className="mt-1 line-clamp-2 text-heading font-bold text-ink">{errand.title}</span>
                    <span className="mt-auto flex flex-wrap justify-between gap-2 pt-4">
                      <span className="font-numbers text-heading font-bold text-ink">{formatNaira(errand.price_kobo)}</span>
                      <span className="text-small text-muted">{formatDeadline(errand.deadline).replace(/^Due /, '').replace(':00 ', ' ')}</span>
                    </span>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        </section>

        <aside className="rounded-lg bg-primary-tint p-4 text-body text-muted">
          <h2 className="text-heading font-bold text-on-primary-surface">Looking around?</h2>
          <p className="mt-2">You can browse as a guest. Log in to request or run an errand.</p>
        </aside>
      </div>
      <div className="fixed inset-x-0 bottom-0 z-20 px-4 pb-[calc(16px+env(safe-area-inset-bottom))]">
        <div className="mx-auto flex w-full max-w-app items-center justify-between gap-3 rounded-[32px] bg-on-primary px-5 py-3 text-on-inverse">
          <div><p className="text-heading font-bold">Browsing as a guest</p><p className="text-small text-on-inverse-muted">Posting isn’t available</p></div>
          <Link to={ROUTES.LOGIN} className="inline-flex min-h-tap items-center justify-center rounded-md bg-primary px-6 font-bold text-on-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-bright">Log in</Link>
        </div>
      </div>
    </AppLayout>
  )
}

export default GuestMarketplacePreview
