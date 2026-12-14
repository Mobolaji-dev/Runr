import { ArrowLeft, Lock } from 'lucide-react'
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom'
import AppLayout from '../../components/ui/AppLayout.jsx'
import Button from '../../components/ui/Button.jsx'
import Icon from '../../components/ui/Icon.jsx'
import { findDemoErrand } from '../../data/demoErrands.js'
import { escrowPaymentPath } from '../../routes.js'
import { formatDeadline } from '../../utils/formatDeadline.js'
import { formatNaira } from '../../utils/formatNaira.js'

const BARCODE_WIDTHS = [2, 1, 3, 1, 2, 2, 1, 3, 1, 1, 2, 3, 1, 2, 1, 2, 3, 1, 1, 2, 2, 1, 3, 1, 2, 1, 2, 1, 3, 2]

/**
 * Repeating serrated zigzag SVG edge simulating a freshly torn thermal printer receipt.
 */
function ReceiptZigzagEdge({ position = 'top' }) {
  const teethCount = 24
  const toothW = 16
  const totalW = teethCount * toothW
  const h = 10

  const points = []
  if (position === 'top') {
    points.push(`0,${h}`)
    for (let i = 0; i < teethCount; i += 1) {
      points.push(`${i * toothW + toothW / 2},0`)
      points.push(`${(i + 1) * toothW},${h}`)
    }
    points.push(`${totalW},${h}`)
  } else {
    points.push(`0,0`)
    for (let i = 0; i < teethCount; i += 1) {
      points.push(`${i * toothW + toothW / 2},${h}`)
      points.push(`${(i + 1) * toothW},0`)
    }
    points.push(`${totalW},0`)
  }

  return (
    <svg
      aria-hidden="true"
      viewBox={`0 0 ${totalW} ${h}`}
      preserveAspectRatio="none"
      className="block h-[10px] w-full text-surface"
    >
      <polygon points={points.join(' ')} fill="currentColor" />
    </svg>
  )
}

function ReceiptBarcode({ code }) {
  let x = 0
  const bars = []
  BARCODE_WIDTHS.forEach((w, idx) => {
    if (idx % 2 === 0) {
      bars.push(<rect key={idx} x={x} y={0} width={w * 2.2} height={34} fill="currentColor" />)
    }
    x += w * 2.2 + 2
  })

  return (
    <div className="flex flex-col items-center gap-1.5 pt-2">
      <svg
        aria-hidden="true"
        viewBox={`0 0 ${Math.ceil(x)} 34`}
        className="h-[34px] w-[200px] text-ink/85"
      >
        {bars}
      </svg>
      <span className="font-dm-mono text-[11px] tracking-[0.18em] text-muted uppercase">
        {code}
      </span>
    </div>
  )
}

/**
 * Printed thermal-receipt style pre-payment confirmation for a runner's counteroffer.
 * Nothing is held or charged until the sender confirms this receipt and proceeds to Novac escrow.
 */
function ConfirmCounterofferPage() {
  const { id } = useParams()
  const location = useLocation()
  const navigate = useNavigate()
  const errand = findDemoErrand(id)

  const runner = location.state?.runner || 'tobi'
  const runnerName = runner === 'amara' ? 'Amara' : 'Tobi'
  const priceKobo = location.state?.priceKobo || Math.max(250000, errand.price_kobo + 50000)
  const feeKobo = Math.round(priceKobo * 0.1)
  const runnerReceivesKobo = priceKobo - feeKobo
  const deadline = formatDeadline(errand.deadline).replace(/^Due /, '').replace(':00 ', ' ')

  const receiptNo = `RNR-${String(errand.id).replace(/\D/g, '').padStart(2, '0') || '01'}-26`
  const issuedAt = new Date().toLocaleString('en-NG', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  })

  function handleProceedToPay() {
    navigate(escrowPaymentPath(errand.id, runner, priceKobo))
  }

  return (
    <AppLayout hideNav className="px-6 pt-3 pb-28">
      <div className="space-y-4">
        <header className="flex h-[44px] items-center justify-between gap-2">
          <Link
            to={`/errands/${errand.id}/offers`}
            className="inline-flex min-h-tap items-center gap-[7px] text-[13px] leading-[18px] font-bold text-ink focus-visible:outline-2 focus-visible:outline-primary-link"
          >
            <Icon icon={ArrowLeft} size={18} strokeWidth={2} />
            <span>Runner offers</span>
          </Link>
          <span className="rounded-pill bg-tint-green px-2.5 py-1 text-[11px] leading-[15px] font-bold text-primary-link">
            Requesting mode
          </span>
        </header>

        <div className="space-y-1">
          <h1 className="font-bricolage text-[32px] leading-[36px] font-extrabold tracking-[-1px] text-ink">
            Confirm {runnerName}’s offer
          </h1>
          <p className="text-[13.5px] leading-[20px] font-medium text-muted">
            Review your checkout receipt before paying into Novac escrow.
          </p>
        </div>

        {/* Printed Thermal Paper Receipt */}
        <article
          aria-label="Checkout payment receipt"
          className="runr-pop-in relative drop-shadow-[0_10px_24px_rgba(11,22,17,0.09)]"
        >
          <ReceiptZigzagEdge position="top" />

          <div className="relative bg-surface px-5 pt-5 pb-6 text-ink">
            {/* Printed Store / Brand Header */}
            <div className="text-center">
              <p className="font-bricolage text-[24px] leading-[26px] font-extrabold tracking-[-0.8px] text-ink">
                Runr
              </p>
              <p className="mt-1 font-dm-mono text-[10.5px] tracking-[0.14em] text-muted uppercase">
                Campus Escrow Checkout Slip
              </p>
              <div className="mt-2.5 flex items-center justify-center gap-2 text-[11px] font-medium text-muted">
                <span className="font-dm-mono">{receiptNo}</span>
                <span aria-hidden="true">•</span>
                <span>{issuedAt}</span>
              </div>
              <span className="mt-2.5 inline-block rounded-pill border border-dashed border-primary-link/50 bg-tint-green/60 px-3 py-0.5 font-dm-mono text-[10.5px] font-bold tracking-[0.08em] text-primary-link uppercase">
                Unpaid · Ready for Escrow
              </span>
            </div>

            {/* Perforated Tear Line with Ticket Notches */}
            <div className="relative my-5 flex items-center">
              <span
                aria-hidden="true"
                className="absolute -left-[30px] h-5 w-5 rounded-pill bg-bg"
              />
              <div className="w-full border-t-[1.5px] border-dashed border-line" />
              <span
                aria-hidden="true"
                className="absolute -right-[30px] h-5 w-5 rounded-pill bg-bg"
              />
            </div>

            {/* Errand & Runner Details */}
            <dl className="space-y-2.5 text-[13px] leading-[19px]">
              <div className="flex items-start justify-between gap-4">
                <dt className="font-medium text-muted">Errand</dt>
                <dd className="text-right font-bold text-ink">{errand.title}</dd>
              </div>
              <div className="flex items-start justify-between gap-4">
                <dt className="font-medium text-muted">Route</dt>
                <dd className="text-right font-medium text-ink">
                  {errand.meeting_point} → {errand.dropoff_point}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-4">
                <dt className="font-medium text-muted">Deadline</dt>
                <dd className="text-right font-medium text-ink">{deadline}</dd>
              </div>
              <div className="flex items-center justify-between gap-4">
                <dt className="font-medium text-muted">Runner</dt>
                <dd className="text-right font-bold text-ink">{runnerName} · Verified</dd>
              </div>
            </dl>

            {/* Second Perforated Tear Line */}
            <div className="my-4 border-t-[1.5px] border-dashed border-line" />

            {/* Itemized Pricing */}
            <dl className="space-y-2 text-[13px] leading-[19px]">
              <div className="flex items-center justify-between gap-4">
                <dt className="font-medium text-muted">Original posted offer</dt>
                <dd className="font-numbers font-medium text-muted line-through">
                  {formatNaira(errand.price_kobo)}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-4">
                <dt className="font-medium text-muted">Agreed counteroffer</dt>
                <dd className="font-numbers font-bold text-ink">{formatNaira(priceKobo)}</dd>
              </div>
              <div className="flex items-center justify-between gap-4">
                <dt className="font-medium text-muted">Platform fee (10%)</dt>
                <dd className="font-numbers font-medium text-muted">
                  Included ({formatNaira(feeKobo)})
                </dd>
              </div>
              <div className="flex items-center justify-between gap-4">
                <dt className="font-medium text-muted">{runnerName} receives</dt>
                <dd className="font-numbers font-bold text-primary-link">
                  {formatNaira(runnerReceivesKobo)}
                </dd>
              </div>
            </dl>

            {/* Total Due Block */}
            <div className="mt-4 border-t-2 border-dashed border-ink/20 pt-3.5">
              <div className="flex items-baseline justify-between gap-4">
                <div>
                  <p className="font-dm-mono text-[11px] font-bold tracking-[0.08em] text-muted uppercase">
                    Total due now
                  </p>
                  <p className="text-[11px] font-medium text-muted">Held safely via Novac escrow</p>
                </div>
                <p className="font-numbers text-[26px] leading-[30px] font-extrabold text-ink">
                  {formatNaira(priceKobo)}
                </p>
              </div>
            </div>

            {/* Printed Barcode & Footer */}
            <div className="mt-5 border-t border-dashed border-line pt-3 text-center">
              <ReceiptBarcode code={`NOVAC-ESCROW-${receiptNo}`} />
              <p className="mt-2 inline-flex items-center justify-center gap-1 text-[11px] font-medium text-muted">
                <Icon icon={Lock} size={12} className="text-primary-link" />
                <span>No charge yet · Funds release only after delivery</span>
              </p>
            </div>
          </div>

          <ReceiptZigzagEdge position="bottom" />
        </article>
      </div>

      <div className="fixed inset-x-0 bottom-0 z-20 bg-bg/95 px-6 pt-2 pb-[calc(16px+env(safe-area-inset-bottom))] backdrop-blur-xs">
        <div className="mx-auto max-w-app">
          <Button
            type="button"
            onClick={handleProceedToPay}
            className="h-[50px] rounded-[13px] text-[15px]"
          >
            Proceed to pay {formatNaira(priceKobo)}
          </Button>
        </div>
      </div>
    </AppLayout>
  )
}

export default ConfirmCounterofferPage
