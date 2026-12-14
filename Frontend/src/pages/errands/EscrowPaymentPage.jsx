import { useState } from 'react'
import { ArrowLeft, CreditCard, Landmark, Lock, ShieldCheck } from 'lucide-react'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { initiateEscrowPayment } from '../../api/escrowApi.js'
import AppLayout from '../../components/ui/AppLayout.jsx'
import Avatar from '../../components/ui/Avatar.jsx'
import Button from '../../components/ui/Button.jsx'
import Icon from '../../components/ui/Icon.jsx'
import MoneyStrip from '../../components/ui/MoneyStrip.jsx'
import { findDemoErrand } from '../../data/demoErrands.js'
import { errandTrackPath, runnerAssignedPath } from '../../routes.js'
import { formatNaira } from '../../utils/formatNaira.js'

const SANDBOX_METHODS = [
  {
    id: 'card',
    label: 'Novac test card',
    sub: 'Visa •••• 4081 · Instant sandbox approval',
    icon: CreditCard,
  },
  {
    id: 'transfer',
    label: 'One-time bank transfer',
    sub: 'Simulated Novac transfer · No real charge',
    icon: Landmark,
  },
]

/**
 * Novac Sandbox Escrow Checkout screen.
 * Calls initiateEscrowPayment() (mocked in sandbox, ready for backend POST /tasks/:id/pay)
 * and redirects straight into the Sender Parcel Tracking Dashboard once payment is held.
 */
function EscrowPaymentPage() {
  const { id } = useParams()
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()

  const errand = findDemoErrand(id)
  const runnerKey = searchParams.get('runner') === 'tobi' ? 'tobi' : 'amara'
  const runnerName = runnerKey === 'tobi' ? 'Tobi' : 'Amara'
  const rawPrice = Number(searchParams.get('price'))
  const priceKobo =
    Number.isFinite(rawPrice) && rawPrice > 0
      ? rawPrice
      : runnerKey === 'tobi'
        ? 250000
        : errand.price_kobo
  const feeKobo = Math.round(priceKobo * 0.1)
  const runnerReceivesKobo = priceKobo - feeKobo

  const [method, setMethod] = useState('card')
  const [isPaying, setIsPaying] = useState(false)
  const [error, setError] = useState('')

  async function handlePay() {
    if (isPaying) {
      return
    }
    setIsPaying(true)
    setError('')

    try {
      const result = await initiateEscrowPayment({
        taskId: errand.id,
        runnerKey,
        priceKobo,
      })

      navigate(errandTrackPath(errand.id, runnerKey), {
        replace: true,
        state: {
          justPaid: true,
          reference: result?.payment?.reference || 'NVC_SBX_OK',
        },
      })
    } catch {
      setError('Payment could not be confirmed in sandbox. Please try again.')
      setIsPaying(false)
    }
  }

  return (
    <AppLayout hideNav className="px-6 pt-3 pb-32">
      <div className="space-y-4">
        <header className="flex h-[44px] items-center justify-between gap-2">
          <Link
            to={runnerAssignedPath(errand.id, runnerKey)}
            className="inline-flex min-h-tap items-center gap-[7px] text-[13px] leading-[18px] font-bold text-ink focus-visible:outline-2 focus-visible:outline-primary-link"
          >
            <Icon icon={ArrowLeft} size={18} strokeWidth={2} />
            <span>Runner assigned</span>
          </Link>
          <span className="inline-flex items-center gap-1 rounded-pill bg-held-tint px-2.5 py-1 text-[11px] leading-[15px] font-bold text-held">
            <Icon icon={Lock} size={12} strokeWidth={2.2} />
            <span>Novac Sandbox</span>
          </span>
        </header>

        <div className="space-y-1.5">
          <h1 className="font-bricolage text-[35px] leading-[39px] font-extrabold tracking-[-1px] text-ink">
            Pay into escrow
          </h1>
          <p className="text-[14px] leading-[21px] font-medium text-muted">
            Funds are held safely by Novac and only released to {runnerName} after delivery is
            confirmed.
          </p>
        </div>

        <MoneyStrip
          status="OPEN"
          payoutStatus={null}
          yourRole="POSTER"
          priceKobo={priceKobo}
          runnerReceivesKobo={runnerReceivesKobo}
          className="rounded-[14px]"
        />

        <section className="rounded-[19px] border border-line bg-surface p-4">
          <div className="flex items-center gap-3 pb-3.5 border-b border-line">
            <Avatar name={runnerName} size="md" className="h-11 w-11" alt={`Runner ${runnerName}`} />
            <div className="min-w-0 flex-1">
              <p className="truncate text-[15px] leading-[20px] font-bold text-ink">
                {errand.title}
              </p>
              <p className="text-[12px] leading-[16px] font-medium text-muted">
                Runner: <strong className="text-ink">{runnerName}</strong> · {errand.meeting_point}{' '}
                → {errand.dropoff_point}
              </p>
            </div>
          </div>

          <dl className="mt-3.5 space-y-2.5 text-[14px] leading-[20px]">
            <div className="flex justify-between gap-4">
              <dt className="font-medium text-muted">Errand price</dt>
              <dd className="font-numbers font-bold text-ink">{formatNaira(priceKobo)}</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="font-medium text-muted">Platform fee (10%)</dt>
              <dd className="font-numbers font-medium text-muted">
                Included ({formatNaira(feeKobo)})
              </dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="font-medium text-muted">{runnerName} receives on release</dt>
              <dd className="font-numbers font-bold text-primary-link">
                {formatNaira(runnerReceivesKobo)}
              </dd>
            </div>
            <div className="flex justify-between gap-4 border-t border-line pt-2.5">
              <dt className="font-bold text-ink">Total to hold now</dt>
              <dd className="font-numbers text-[18px] font-extrabold text-ink">
                {formatNaira(priceKobo)}
              </dd>
            </div>
          </dl>
        </section>

        <section aria-labelledby="sandbox-method-heading" className="space-y-2.5">
          <h2 id="sandbox-method-heading" className="text-[14px] font-bold text-ink">
            Payment method (Sandbox)
          </h2>
          <div className="space-y-2">
            {SANDBOX_METHODS.map((item) => {
              const isSelected = method === item.id
              return (
                <button
                  key={item.id}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => setMethod(item.id)}
                  className={`flex min-h-[60px] w-full items-center gap-3 rounded-[15px] border px-3.5 py-2.5 text-left transition-colors focus-visible:outline-2 focus-visible:outline-primary-link ${
                    isSelected
                      ? 'border-primary-link bg-primary-tint/50'
                      : 'border-line bg-surface hover:border-primary-link'
                  }`}
                >
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[10px] bg-tint-green text-primary-link">
                    <Icon icon={item.icon} size={20} strokeWidth={1.8} />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-[14px] leading-[19px] font-bold text-ink">
                      {item.label}
                    </span>
                    <span className="block text-[12px] leading-[16px] font-medium text-muted">
                      {item.sub}
                    </span>
                  </span>
                  <span
                    aria-hidden="true"
                    className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-pill border-2 ${
                      isSelected ? 'border-primary-link bg-primary-link' : 'border-line bg-surface'
                    }`}
                  >
                    {isSelected && <span className="h-2 w-2 rounded-pill bg-surface" />}
                  </span>
                </button>
              )
            })}
          </div>
        </section>

        {error && (
          <p role="alert" className="rounded-[14px] border border-problem bg-problem-tint px-4 py-3 text-small font-medium text-ink">
            {error}
          </p>
        )}

        <p className="flex items-center justify-center gap-1.5 text-center text-[12px] font-medium text-muted">
          <Icon icon={ShieldCheck} size={15} className="text-primary-link" />
          <span>Sandbox environment · No real money will be debited</span>
        </p>
      </div>

      <div className="fixed inset-x-0 bottom-0 z-20 bg-bg/95 px-6 pt-2 pb-[calc(16px+env(safe-area-inset-bottom))] backdrop-blur-xs">
        <div className="mx-auto max-w-app">
          <Button
            type="button"
            isLoading={isPaying}
            onClick={handlePay}
            className="h-[50px] rounded-[13px] text-[15px]"
          >
            Pay {formatNaira(priceKobo)} into escrow
          </Button>
        </div>
      </div>
    </AppLayout>
  )
}

export default EscrowPaymentPage
