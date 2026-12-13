import { useState } from 'react'
import { ArrowLeft } from 'lucide-react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import AppLayout from '../components/ui/AppLayout.jsx'
import Button from '../components/ui/Button.jsx'
import CategoryIllustration from '../components/ui/CategoryIllustration.jsx'
import Icon from '../components/ui/Icon.jsx'
import Input from '../components/ui/Input.jsx'
import { findDemoErrand } from '../data/demoErrands.js'
import { formatNaira } from '../utils/formatNaira.js'

function CounterofferPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const errand = findDemoErrand(id)
  const [priceKobo, setPriceKobo] = useState(errand.price_kobo + 50000)
  const [submitted, setSubmitted] = useState(false)
  const isValid = typeof priceKobo === 'number' && priceKobo > errand.price_kobo

  function handleSubmit(event) {
    event.preventDefault()
    setSubmitted(true)
    if (isValid) navigate(`/errands/${errand.id}/counteroffer-sent`, { state: { priceKobo } })
  }

  return (
    <AppLayout hideNav className="pt-3 pb-28">
      <div className="space-y-6">
        <header className="flex items-center justify-between gap-2"><Link to={`/errands/${errand.id}`} className="inline-flex min-h-tap items-center gap-2 text-heading font-bold text-ink"><Icon icon={ArrowLeft} /> Errand details</Link><span className="rounded-pill bg-primary-tint px-4 py-2 text-small font-bold text-primary-link">Running mode</span></header>
        <div><h1 className="text-display font-extrabold text-ink">Negotiate the price</h1><p className="mt-3 text-body leading-6 text-muted">Suggest what you’d take for this errand. The requester can choose your offer or go with another runner.</p></div>
        <div className="flex items-center gap-3 rounded-lg bg-tint-green p-4"><CategoryIllustration category={errand.category} className="h-16 w-16 shrink-0 rounded-pill" /><div><h2 className="text-heading font-bold text-ink">{errand.title}</h2><p className="text-body text-muted">Posted offer: {formatNaira(errand.price_kobo)}</p></div></div>
        <form onSubmit={handleSubmit} noValidate>
          <div className="rounded-lg border border-line bg-surface p-4">
            <label htmlFor="counteroffer-price" className="text-heading font-bold text-ink">Your price</label>
            <Input id="counteroffer-price" type="amount" variant="card" value={priceKobo} onChange={(amount) => setPriceKobo(amount)} className="mt-3" error={submitted && !isValid ? 'Enter a total above the posted price.' : ''} />
            <p className="mt-3 text-body leading-6 text-muted">Enter the total you’re proposing, not the extra amount.</p>
          </div>
          <p className="mt-4 rounded-lg bg-tint-green p-4 text-body leading-6 text-muted">The requester will see your name and proposed price. Sending an offer doesn’t reserve the errand.</p>
          <div className="fixed inset-x-0 bottom-0 z-20 px-4 pb-[calc(16px+env(safe-area-inset-bottom))]"><div className="mx-auto max-w-app"><Button type="submit" disabled={!isValid}>Send counteroffer</Button></div></div>
        </form>
      </div>
    </AppLayout>
  )
}

export default CounterofferPage
