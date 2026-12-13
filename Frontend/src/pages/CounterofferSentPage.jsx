import { useLocation, useParams } from 'react-router-dom'
import { Clock } from 'lucide-react'
import AppLayout from '../components/ui/AppLayout.jsx'
import Button from '../components/ui/Button.jsx'
import Icon from '../components/ui/Icon.jsx'
import { findDemoErrand } from '../data/demoErrands.js'
import { formatNaira } from '../utils/formatNaira.js'

function CounterofferSentPage() {
  const { id } = useParams()
  const location = useLocation()
  const errand = findDemoErrand(id)
  const priceKobo = location.state?.priceKobo || errand.price_kobo + 50000
  return (
    <AppLayout hideNav className="pt-3 pb-28">
      <div className="flex min-h-[calc(100dvh-128px)] flex-col">
        <h1 className="text-heading font-bold text-ink">Campus errands</h1>
        <div className="mt-8 flex h-20 w-20 items-center justify-center rounded-lg bg-tint-green text-primary-link" aria-hidden="true"><Icon icon={Clock} className="h-10 w-10" /></div>
        <h2 className="mt-8 max-w-[12ch] text-display font-extrabold leading-tight text-ink">Waiting for requester</h2>
        <p className="mt-3 text-body leading-6 text-muted">You’re not assigned yet. Wait for confirmation before going to the pickup.</p>
        <div className="mt-8 rounded-lg border border-line bg-surface p-4"><h3 className="text-heading font-bold text-ink">{errand.title}</h3><div className="mt-3 flex justify-between gap-3 text-body"><span className="text-muted">Your counteroffer</span><span className="font-numbers font-bold text-primary-link">{formatNaira(priceKobo)}</span></div></div>
        <p className="mt-4 text-small text-muted">Preview only. Your offer has not been sent to a requester.</p>
        <div className="mt-auto pt-8"><Button to="/browse">Back to errands</Button></div>
      </div>
    </AppLayout>
  )
}

export default CounterofferSentPage
