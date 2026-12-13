import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import AppLayout from '../components/ui/AppLayout.jsx'
import Avatar from '../components/ui/Avatar.jsx'
import Button from '../components/ui/Button.jsx'
import CategoryIllustration from '../components/ui/CategoryIllustration.jsx'
import { DEMO_OFFERS, findDemoErrand } from '../data/demoErrands.js'
import { runnerAssignedPath } from '../routes.js'
import { formatDeadline } from '../utils/formatDeadline.js'
import { formatNaira } from '../utils/formatNaira.js'

function ErrandOffersPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const errand = findDemoErrand(id)
  const [declined, setDeclined] = useState([])
  const activeOffers = DEMO_OFFERS.filter((offer) => !declined.includes(offer.id))
  const deadline = formatDeadline(errand.deadline).replace(/^Due /, '').replace(':00 ', ' ')

  function declineOffer(offer) {
    setDeclined((current) => [...current, offer.id])
  }

  function chooseOffer(offer) {
    if (offer.kind === 'counteroffer') {
      navigate(`/errands/${errand.id}/confirm-counteroffer`, { state: { runner: offer.id, priceKobo: offer.price_kobo } })
      return
    }
    navigate(runnerAssignedPath(errand.id, offer.id))
  }

  return (
    <AppLayout hideNav className="pt-3 pb-8">
      <div className="space-y-6">
        <header className="flex items-center justify-between gap-2">
          <Link to={`/errands/${errand.id}`} className="min-h-tap text-body font-bold text-muted">My errands</Link>
          <span className="rounded-pill bg-primary-tint px-4 py-2 text-small font-bold text-primary-link">Requesting mode</span>
        </header>
        <div><h1 className="text-display font-extrabold text-ink">Runner offers</h1><p className="mt-3 text-body leading-6 text-muted">Compare replies and choose one runner for this errand.</p></div>
        <section className="flex items-center gap-3 rounded-lg bg-tint-green p-4">
          <CategoryIllustration category={errand.category} className="h-20 w-20 shrink-0 rounded-md" />
          <div className="min-w-0 flex-1"><h2 className="text-heading font-bold text-ink">{errand.title}</h2><p className="mt-1 text-body text-muted">{deadline}</p></div>
          <div className="shrink-0 text-right"><p className="text-small text-muted">Posted price</p><p className="font-numbers text-heading font-bold text-ink">{formatNaira(errand.price_kobo)}</p></div>
        </section>
        <section aria-labelledby="offers-heading">
          <div className="mb-3 flex items-center justify-between"><h2 id="offers-heading" className="text-title font-extrabold text-ink">Offers</h2><span className="rounded-pill bg-primary-tint px-3 py-2 text-small font-bold text-primary-link">{activeOffers.length} active</span></div>
          {activeOffers.length ? <div className="space-y-3">
            {activeOffers.map((offer) => (
              <article key={offer.id} className="rounded-lg border border-line bg-surface p-4">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex min-w-0 items-center gap-3"><Avatar name={offer.name} size="lg" alt={`${offer.name}, verified runner`} /><div><h3 className="text-heading font-bold text-ink">{offer.name}</h3><p className="mt-1 text-small text-primary-link">✓ Verified runner</p></div></div>
                  <div className="text-right"><p className="font-numbers text-amount font-extrabold text-ink">{formatNaira(offer.price_kobo)}</p><p className={`text-small font-bold ${offer.kind === 'counteroffer' ? 'text-muted' : 'text-primary-link'}`}>{offer.kind === 'counteroffer' ? 'Counteroffer' : 'Accepted listed price'}</p></div>
                </div>
                <div className="mt-4 grid grid-cols-2 gap-2"><Button variant="secondary" onClick={() => declineOffer(offer)}>Decline</Button><Button onClick={() => chooseOffer(offer)}>Choose {offer.name}</Button></div>
              </article>
            ))}
          </div> : (
            <div className="rounded-lg bg-tint-green p-4"><h3 className="text-heading font-bold text-ink">Both offers declined</h3><p className="mt-3 text-body leading-6 text-muted">The errand remains open for new runner offers.</p><Button variant="secondary" to="/browse" className="mt-4">Browse errands</Button></div>
          )}
          {declined.length === 1 && activeOffers.length > 0 && <p role="status" className="mt-4 rounded-lg bg-tint-green p-4 text-body leading-6 text-muted">{DEMO_OFFERS.find((offer) => declined.includes(offer.id))?.name}’s offer declined. The errand is still open. You can choose another runner or wait for more offers.</p>}
        </section>
      </div>
    </AppLayout>
  )
}

export default ErrandOffersPage
