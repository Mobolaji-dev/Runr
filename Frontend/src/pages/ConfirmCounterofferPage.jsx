import { useState } from 'react'
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom'
import AppLayout from '../components/ui/AppLayout.jsx'
import BottomSheet from '../components/ui/BottomSheet.jsx'
import Button from '../components/ui/Button.jsx'
import CategoryIllustration from '../components/ui/CategoryIllustration.jsx'
import { findDemoErrand } from '../data/demoErrands.js'
import { formatNaira } from '../utils/formatNaira.js'

function ConfirmCounterofferPage() {
  const { id } = useParams()
  const location = useLocation()
  const navigate = useNavigate()
  const errand = findDemoErrand(id)
  const runner = location.state?.runner || 'tobi'
  const runnerName = runner === 'amara' ? 'Amara' : 'Tobi'
  const priceKobo = location.state?.priceKobo || 250000
  const differenceKobo = Math.max(0, priceKobo - errand.price_kobo)
  const [isPreviewOpen, setPreviewOpen] = useState(false)

  return (
    <AppLayout hideNav className="pt-3 pb-28">
      <div className="space-y-6">
        <Link to={`/errands/${errand.id}/offers`} className="inline-flex min-h-tap items-center text-heading font-bold text-ink">Runner offers <span className="ml-3 rounded-pill bg-primary-tint px-4 py-2 text-small text-primary-link">Requesting mode</span></Link>
        <div><h1 className="text-display font-extrabold text-ink">Confirm {runnerName}’s offer</h1><p className="mt-3 text-body leading-6 text-muted">{runnerName} proposed {formatNaira(priceKobo)}. Add the difference before assigning the errand.</p></div>
        <div className="flex items-center gap-3 rounded-lg bg-tint-green p-4"><CategoryIllustration category={errand.category} className="h-20 w-20 shrink-0 rounded-md" /><div className="min-w-0 flex-1"><h2 className="text-heading font-bold text-ink">{errand.title}</h2><p className="text-body text-muted">Today, 4 pm</p></div><div className="text-right"><p className="text-small text-muted">Posted price</p><p className="font-numbers text-heading font-bold text-ink">{formatNaira(errand.price_kobo)}</p></div></div>
        <dl className="space-y-3 rounded-lg border border-line bg-surface p-4 text-body"><div className="flex justify-between gap-4"><dt className="text-muted">{runnerName}’s offer</dt><dd className="font-bold text-ink">{formatNaira(priceKobo)}</dd></div><div className="flex justify-between gap-4"><dt className="text-muted">Already held</dt><dd className="font-bold text-ink">{formatNaira(errand.price_kobo)}</dd></div><div className="border-t border-line pt-3 flex justify-between gap-4"><dt className="text-muted">Additional payment</dt><dd className="font-bold text-ink">{formatNaira(differenceKobo)}</dd></div></dl>
        <p className="rounded-lg bg-tint-green p-4 text-body leading-6 text-muted">{runnerName} is assigned only after the additional payment is confirmed.</p>
        <p className="text-small text-muted">Preview only. Payment isn’t connected and nothing will be charged.</p>
        <div className="fixed inset-x-0 bottom-0 z-20 px-4 pb-[calc(16px+env(safe-area-inset-bottom))]"><div className="mx-auto max-w-app"><Button onClick={() => setPreviewOpen(true)}>Confirm {formatNaira(differenceKobo)} top-up</Button></div></div>
      </div>
      <BottomSheet isOpen={isPreviewOpen} onClose={() => setPreviewOpen(false)} title="Payment preview">
        <div className="space-y-4"><p className="text-body text-muted">No payment can be made in this preview. Continue to see the assigned-runner screen only.</p><Button onClick={() => navigate(`/errands/${errand.id}/assigned?runner=${runner}`)}>View assigned state</Button><Button variant="secondary" onClick={() => setPreviewOpen(false)}>Go back</Button></div>
      </BottomSheet>
    </AppLayout>
  )
}

export default ConfirmCounterofferPage
