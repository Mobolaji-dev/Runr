import { ArrowLeft, Smile } from 'lucide-react'
import { Link } from 'react-router-dom'
import { DEMO_ERRANDS } from '../../data/demoErrands.js'
import AppLayout from '../../components/ui/AppLayout.jsx'
import Icon from '../../components/ui/Icon.jsx'
import { ROUTES } from '../../routes.js'
import { getCategoryLabel } from '../../utils/categoryLabels.js'
import { formatNaira } from '../../utils/formatNaira.js'

function GuestPreviewPage() {
  return (
    <AppLayout hideNav className="bg-surface pt-2 pb-8">
      <div className="flex min-h-[calc(100dvh-48px)] flex-col">
        <header className="flex min-h-tap items-center justify-between">
          <Link to={ROUTES.BROWSE} aria-label="Back to browse" className="inline-flex min-h-tap min-w-tap items-center text-ink"><Icon icon={ArrowLeft} /></Link>
          <h1 className="text-heading font-bold text-ink">Explore</h1>
          <Link to={ROUTES.GUEST_PROFILE} aria-label="Guest profile" className="flex h-12 w-12 items-center justify-center rounded-pill bg-primary-tint text-primary-link"><Icon icon={Smile} className="h-7 w-7" /></Link>
        </header>
        <main className="mt-10 flex-1">
          <span className="inline-flex min-h-10 items-center rounded-pill bg-primary-tint px-4 text-small font-bold text-primary-link">Guest preview</span>
          <h2 className="mt-6 text-[3.5rem] font-extrabold leading-[1.05] tracking-tight text-ink">Take a look around.</h2>
          <p className="mt-6 text-title leading-8 text-muted">Browse campus errands before creating an account.</p>
          <section aria-labelledby="guest-open-errands" className="mt-8">
            <h3 id="guest-open-errands" className="mb-3 text-title font-bold text-ink">Open errands</h3>
            <ul className="space-y-3">
              {DEMO_ERRANDS.slice(0, 3).map((errand) => (
                <li key={errand.id}>
                  <Link to={`/errands/${errand.id}`} className="flex min-h-28 items-center justify-between gap-3 rounded-md border border-line bg-bg px-4 py-3 focus-visible:outline-2 focus-visible:outline-primary">
                    <span className="min-w-0"><span className="block text-body text-muted">{getCategoryLabel(errand.category)}</span><span className="mt-1 block font-heading text-heading font-bold text-ink">{errand.title}</span></span>
                    <span className="shrink-0 font-numbers text-heading font-bold text-primary-link">{formatNaira(errand.price_kobo)}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        </main>
        <p className="pb-2 pt-8 text-center text-body text-muted">Log in to request or run an errand.</p>
      </div>
    </AppLayout>
  )
}

export default GuestPreviewPage
