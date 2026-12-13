import { useMemo, useState } from 'react'
import { ArrowLeft, ArrowRight, MapPin } from 'lucide-react'
import { Link } from 'react-router-dom'
import { DEMO_ERRANDS } from '../data/demoErrands.js'
import AppLayout from '../components/ui/AppLayout.jsx'
import CategoryIllustration from '../components/ui/CategoryIllustration.jsx'
import Icon from '../components/ui/Icon.jsx'
import { ROUTES } from '../routes.js'
import { getCategoryLabel } from '../utils/categoryLabels.js'
import { formatDeadline } from '../utils/formatDeadline.js'
import { formatNaira } from '../utils/formatNaira.js'
import GuestMarketplacePreview from './GuestMarketplacePreview.jsx'
import { hasToken } from '../utils/authToken.js'

const FILTERS = [
  { value: 'ALL', label: 'All' },
  { value: 'PICKUP_DELIVERY', label: 'Pickup and delivery' },
  { value: 'SHOPPING', label: 'Shopping' },
  { value: 'PRINTING', label: 'Printing' },
  { value: 'QUEUEING', label: 'Queueing' },
]

function BrowsePage() {
  if (!hasToken()) return <GuestMarketplacePreview />
  return <AuthenticatedBrowsePage />
}

function AuthenticatedBrowsePage() {
  const [category, setCategory] = useState('ALL')
  const [selectedId, setSelectedId] = useState('')
  const [mode] = useState(() => {
    try { return window.localStorage.getItem('runr_preview_mode') || 'REQUESTING' } catch { return 'REQUESTING' }
  })
  const errands = useMemo(
    () => category === 'ALL' ? DEMO_ERRANDS : DEMO_ERRANDS.filter((errand) => errand.category === category),
    [category],
  )
  const headingText = mode === 'RUNNING' ? 'Compare pay and deadlines before responding to an errand.' : 'See what’s open on campus and compare pay and deadlines.'

  return (
    <AppLayout hideNav className="pt-3">
      <div className="space-y-7">
        <header>
          <div className="flex items-center justify-between gap-2">
            <Link to={ROUTES.HOME} className="inline-flex min-h-tap items-center gap-2 text-heading font-bold text-ink focus-visible:outline-2 focus-visible:outline-primary"><Icon icon={ArrowLeft} /> Market</Link>
            <span className="rounded-pill bg-primary-tint px-4 py-2 text-small font-bold text-primary-link">{mode === 'RUNNING' ? 'Running' : 'Requesting'} mode</span>
          </div>
          <h1 className="mt-6 text-display font-extrabold text-ink">Campus errands</h1>
          <p className="mt-3 text-body text-muted">{headingText}</p>
        </header>

        <section aria-labelledby="open-errands-heading">
          <div className="mb-3 flex items-center justify-between gap-3">
            <h2 id="open-errands-heading" className="text-title font-bold text-ink">Open errands</h2>
            <span className="rounded-pill bg-primary-tint px-3 py-2 text-small font-bold text-primary-link">{errands.length} open</span>
          </div>
          <div className="mb-4 flex gap-2 overflow-x-auto pb-1" role="group" aria-label="Filter errands by category">
            {FILTERS.map((filter) => (
              <button key={filter.value} type="button" onClick={() => { setCategory(filter.value); setSelectedId('') }} aria-pressed={category === filter.value} className={`min-h-10 shrink-0 rounded-pill px-4 text-small font-bold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-link ${category === filter.value ? 'border border-primary bg-primary-tint text-primary-link' : 'bg-sunken text-ink'}`}>
                {filter.label}
              </button>
            ))}
          </div>

          {errands.length ? (
            <ul className="space-y-3">
              {errands.map((errand) => {
                        const isSelected = selectedId === errand.id || (mode === 'RUNNING' && !selectedId && errand.id === errands[0]?.id)
                const deadline = formatDeadline(errand.deadline).replace(/^Due /, '').replace(':00 ', ' ')
                return (
                  <li key={errand.id}>
                    <Link to={`/errands/${errand.id}`} onClick={() => setSelectedId(errand.id)} aria-current={isSelected ? 'true' : undefined} className={`flex min-h-32 min-w-0 items-center gap-3 rounded-lg border bg-surface p-3 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary ${isSelected ? 'border-primary-link' : 'border-line hover:border-primary-link'}`}>
                      <span className="h-20 w-20 shrink-0 overflow-hidden rounded-md">
                        <CategoryIllustration category={errand.category} className="!h-full !w-full" />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block text-heading font-bold leading-tight text-ink">{errand.title}</span>
                        <span className="mt-2 block text-body text-muted">{getCategoryLabel(errand.category)}</span>
                      </span>
                      <span className="flex w-[6.5rem] shrink-0 flex-col items-end gap-1 text-right">
                        <span className="font-numbers text-heading font-bold text-primary-link">{formatNaira(errand.price_kobo)}</span>
                        <span className="text-small text-muted">{deadline}</span>
                        <Icon icon={ArrowRight} className="text-muted" />
                      </span>
                    </Link>
                  </li>
                )
              })}
            </ul>
          ) : (
            <p className="rounded-md bg-surface p-4 text-body text-muted">No errands in this category right now. Choose another category to keep browsing.</p>
          )}
        </section>

        <p className="flex items-center gap-2 text-small text-muted"><Icon icon={MapPin} /> Errands posted around campus</p>
      </div>
    </AppLayout>
  )
}

export default BrowsePage
