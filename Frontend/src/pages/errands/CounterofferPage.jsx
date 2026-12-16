import { useState } from 'react'
import { ArrowLeft } from 'lucide-react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import AppLayout from '../../components/ui/AppLayout.jsx'
import Button from '../../components/ui/Button.jsx'
import CategoryIllustration from '../../components/ui/CategoryIllustration.jsx'
import Icon from '../../components/ui/Icon.jsx'
import { findDemoErrand } from '../../data/demoErrands.js'
import { formatNaira } from '../../utils/formatNaira.js'

/**
 * Send a counteroffer screen matching Figma node 40:2171 ("Runr · Send a counteroffer").
 */
function CounterofferPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const errand = findDemoErrand(id)

  const initialNaira = Math.round((errand.price_kobo + 50000) / 100)
  const [draft, setDraft] = useState(initialNaira.toLocaleString('en-NG'))
  const [submitted, setSubmitted] = useState(false)

  const parsedNaira = Number(draft.replace(/[^\d]/g, ''))
  const priceKobo = Number.isFinite(parsedNaira) && parsedNaira > 0 ? parsedNaira * 100 : null
  const isValid = typeof priceKobo === 'number' && priceKobo > errand.price_kobo

  function handleDraftChange(event) {
    const digits = event.target.value.replace(/[^\d]/g, '')
    if (!digits) {
      setDraft('')
      return
    }
    setDraft(Number(digits).toLocaleString('en-NG'))
  }

  function handleSubmit(event) {
    event.preventDefault()
    setSubmitted(true)
    if (isValid) {
      navigate(`/errands/${errand.id}/counteroffer-sent`, { state: { priceKobo } })
    }
  }

  return (
    <AppLayout hideNav className="px-6 pt-3 pb-28">
      <div className="space-y-4">
        <header className="flex h-[44px] items-center justify-between gap-2">
          <Link
            to={`/errands/${errand.id}`}
            className="inline-flex min-h-tap items-center gap-[7px] text-[13px] leading-[18px] font-bold text-ink focus-visible:outline-2 focus-visible:outline-primary-link"
          >
            <Icon icon={ArrowLeft} size={18} strokeWidth={2} />
            <span>Errand details</span>
          </Link>
          <span className="rounded-pill bg-tint-green px-2.5 py-1 text-[11px] leading-[15px] font-bold text-primary-link">
            Running mode
          </span>
        </header>

        <div className="space-y-1.5">
          <h1 className="font-bricolage text-[35px] leading-[39px] font-extrabold tracking-[-1px] text-ink">
            Negotiate the price
          </h1>
          <p className="text-[14px] leading-[21px] font-medium text-muted">
            Suggest what you’d take for this errand. The requester can choose your offer or go with
            another runner.
          </p>
        </div>

        <div className="flex items-center gap-3 rounded-[15px] bg-tint-green px-3.5 py-3">
          <CategoryIllustration
            category={errand.category}
            className="!h-[42px] !w-[44px] shrink-0 !bg-transparent"
          />
          <div className="min-w-0">
            <h2 className="truncate text-[15px] leading-[20px] font-bold text-ink">
              {errand.title}
            </h2>
            <p className="text-[13px] leading-[18px] font-medium text-muted">
              Posted offer: {formatNaira(errand.price_kobo)}
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          <div className="rounded-[19px] border border-line bg-surface p-4">
            <label htmlFor="counteroffer-price" className="block text-[14px] font-bold text-ink">
              Your price
            </label>
            <div className="mt-2.5 flex items-center gap-2.5 rounded-[12px] border border-tint-green-accent bg-bg px-3.5 py-2.5 focus-within:border-primary-link">
              <span className="font-numbers text-[18px] leading-[24px] font-bold text-primary-link">
                ₦
              </span>
              <input
                id="counteroffer-price"
                type="text"
                inputMode="numeric"
                value={draft}
                onChange={handleDraftChange}
                className="font-numbers w-full min-w-0 bg-transparent text-[21px] leading-[26px] font-bold text-ink focus:outline-none"
                placeholder="2,500"
              />
            </div>
            {submitted && !isValid && (
              <p className="mt-2 text-caption font-medium text-problem">
                Enter a total above the posted price ({formatNaira(errand.price_kobo)}).
              </p>
            )}
            <p className="mt-2.5 text-[12px] leading-[18px] font-medium text-muted">
              Enter the total you’re proposing, not the extra amount.
            </p>
          </div>

          <p className="rounded-[19px] bg-tint-green px-4 py-3.5 text-[13px] leading-[20px] font-medium text-muted">
            The requester will see your name and proposed price. Sending an offer doesn’t reserve
            the errand.
          </p>

          <div className="fixed inset-x-0 bottom-0 z-20 bg-bg/95 px-6 pt-2 pb-[calc(16px+env(safe-area-inset-bottom))] backdrop-blur-xs">
            <div className="mx-auto max-w-app">
              <Button
                type="submit"
                disabled={!isValid}
                className="h-[50px] rounded-[13px] text-[15px]"
              >
                Send counteroffer
              </Button>
            </div>
          </div>
        </form>
      </div>
    </AppLayout>
  )
}

export default CounterofferPage
