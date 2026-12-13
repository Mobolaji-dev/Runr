import { Check } from 'lucide-react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import AppLayout from '../components/ui/AppLayout.jsx'
import Avatar from '../components/ui/Avatar.jsx'
import Icon from '../components/ui/Icon.jsx'
import { findDemoErrand } from '../data/demoErrands.js'
import { ROUTES } from '../routes.js'
import { formatDeadline } from '../utils/formatDeadline.js'
import { formatNaira } from '../utils/formatNaira.js'

function RunnerAssignedPage() {
  const { id } = useParams()
  const [searchParams] = useSearchParams()
  const runner = searchParams.get('runner') === 'tobi'
    ? { name: 'Tobi', price: 250000 }
    : { name: 'Amara', price: 200000 }
  const errand = findDemoErrand(id)
  const deadline = formatDeadline(errand.deadline).replace(/^Due /, '').replace(':00 ', ' ')

  return (
    <AppLayout hideNav className="pt-3">
      <div className="space-y-6">
        <header className="flex items-center justify-between gap-2"><Link to={ROUTES.MY_ERRANDS} className="min-h-tap text-body font-bold text-muted">My errands</Link><span className="rounded-pill bg-primary-tint px-4 py-2 text-small font-bold text-primary-link">Requesting mode</span></header>
        <div className="flex h-20 w-20 items-center justify-center rounded-lg bg-tint-green text-primary-link"><Icon icon={Check} className="h-10 w-10" /></div>
        <div><h1 className="text-display font-extrabold text-ink">Runner assigned</h1><p className="mt-3 text-body leading-6 text-muted">{runner.name} is confirmed for this errand. Other offers are now closed.</p></div>
        <section className="rounded-lg border border-line bg-surface p-4">
          <div className="flex items-center gap-3"><Avatar name={runner.name} size="lg" alt={`Runner ${runner.name}`} /><div><h2 className="text-heading font-bold text-ink">{runner.name}</h2><p className="text-body text-primary-link">Verified runner</p></div></div>
          <dl className="mt-4 space-y-3 text-body"><div className="flex justify-between gap-3"><dt className="text-muted">Errand</dt><dd className="text-right font-bold text-ink">{errand.title}</dd></div><div className="flex justify-between gap-3"><dt className="text-muted">Agreed price</dt><dd className="font-bold text-ink">{formatNaira(runner.price)}</dd></div><div className="flex justify-between gap-3"><dt className="text-muted">Deadline</dt><dd className="font-bold text-ink">{deadline}</dd></div></dl>
        </section>
        <p className="rounded-lg bg-primary-tint p-4 text-body leading-6 text-muted">Preview only. No payment or assignment has been submitted.</p>
      </div>
    </AppLayout>
  )
}

export default RunnerAssignedPage
