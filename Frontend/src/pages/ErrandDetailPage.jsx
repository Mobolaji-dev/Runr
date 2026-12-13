import { useState } from 'react'
import { ArrowLeft } from 'lucide-react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import AppLayout from '../components/ui/AppLayout.jsx'
import Button from '../components/ui/Button.jsx'
import CategoryIllustration from '../components/ui/CategoryIllustration.jsx'
import Icon from '../components/ui/Icon.jsx'
import { findDemoErrand } from '../data/demoErrands.js'
import { ROUTES, counterofferPath, errandOffersPath } from '../routes.js'
import { formatDeadline } from '../utils/formatDeadline.js'
import { formatNaira } from '../utils/formatNaira.js'
import { getCategoryLabel } from '../utils/categoryLabels.js'
import { hasToken } from '../utils/authToken.js'

function ErrandDetailPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const errand = findDemoErrand(id)
  const isSignedIn = hasToken()
  const [mode] = useState(() => {
    try { return window.localStorage.getItem('runr_preview_mode') || 'REQUESTING' } catch { return 'REQUESTING' }
  })
  const isRunning = mode === 'RUNNING'
  const deadline = formatDeadline(errand.deadline).replace(/^Due /, '').replace(':00 ', ' ')

  return (
    <AppLayout hideNav className="pb-40 pt-3">
      <div className="space-y-5">
        <header className="flex items-center justify-between gap-2">
          <button type="button" onClick={() => navigate(-1)} className="inline-flex min-h-tap items-center gap-2 text-heading font-bold text-ink"><Icon icon={ArrowLeft} /> Campus errands</button>
          {isSignedIn && <span className="rounded-pill bg-primary-tint px-4 py-2 text-small font-bold text-primary-link">{isRunning ? 'Running' : 'Requesting'} mode</span>}
        </header>

        <section className="relative overflow-hidden rounded-lg bg-tint-green p-5">
          <div className="flex items-center justify-between gap-3 text-small font-bold text-primary-link"><span>{getCategoryLabel(errand.category)}</span><span>Open</span></div>
          <h1 className="mt-5 max-w-[80%] text-display font-extrabold text-ink">{errand.title}</h1>
          <p className="mt-4 text-body text-muted">Posted offer</p>
          <p className="font-numbers text-amount font-extrabold text-ink">{formatNaira(errand.price_kobo)}</p>
          <CategoryIllustration category={errand.category} className="absolute bottom-5 right-2 h-24 w-24 !bg-transparent" />
        </section>

        <dl className="space-y-3 rounded-lg border border-line bg-surface p-4 text-body">
          <div className="flex justify-between gap-4"><dt className="text-muted">Pickup</dt><dd className="text-right font-bold text-ink">{errand.meeting_point}</dd></div>
          <div className="flex justify-between gap-4"><dt className="text-muted">Drop-off</dt><dd className="text-right font-bold text-ink">{errand.dropoff_point}</dd></div>
          <div className="flex justify-between gap-4"><dt className="text-muted">Deadline</dt><dd className="text-right font-bold text-ink">{deadline}</dd></div>
        </dl>

        <section className="rounded-lg border border-line bg-surface p-4">
          <h2 className="text-heading font-bold text-ink">Instructions</h2>
          <p className="mt-3 text-body leading-6 text-muted">{errand.description}</p>
        </section>

        <p className="rounded-lg bg-primary-tint p-4 text-body leading-6 text-muted">
          {isRunning ? 'Wait for the requester to choose you before heading to the pickup.' : 'Runner payment stays held until you confirm the errand is done.'}
        </p>

        {isSignedIn && !isRunning ? (
          <Button variant="secondary" to={errandOffersPath(errand.id)}>View runner offers</Button>
        ) : null}
        {!isSignedIn && <Button to={ROUTES.LOGIN}>Log in to respond</Button>}
        {!isSignedIn && <p className="text-center text-small text-muted">This is a local design preview. No errand action is submitted.</p>}
      </div>
      {isSignedIn && isRunning && (
        <div className="fixed inset-x-0 bottom-0 z-20 space-y-2 px-4 pb-[calc(16px+env(safe-area-inset-bottom))]">
          <div className="mx-auto max-w-app"><Button to={`/errands/${errand.id}/accepted`}>Accept {formatNaira(errand.price_kobo)}</Button><Button variant="secondary" to={counterofferPath(errand.id)} className="mt-2">Negotiate</Button></div>
        </div>
      )}
    </AppLayout>
  )
}

export default ErrandDetailPage
