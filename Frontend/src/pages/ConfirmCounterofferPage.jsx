import { useState } from 'react'
import { ArrowLeft } from 'lucide-react'
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom'
import AppLayout from '../components/ui/AppLayout.jsx'
import BottomSheet from '../components/ui/BottomSheet.jsx'
import Button from '../components/ui/Button.jsx'
import CategoryIllustration from '../components/ui/CategoryIllustration.jsx'
import Icon from '../components/ui/Icon.jsx'
import { findDemoErrand } from '../data/demoErrands.js'
import { formatDeadline } from '../utils/formatDeadline.js'
import { formatNaira } from '../utils/formatNaira.js'

/**
 * Confirm counteroffer screen matching Figma node 40:2712 ("Runr · Confirm counteroffer").
 */
function ConfirmCounterofferPage() {
  const { id } = useParams()
  const location = useLocation()
  const navigate = useNavigate()
  const errand = findDemoErrand(id)
  const runner = location.state?.runner || 'tobi'
  const runnerName = runner === 'amara' ? 'Amara' : 'Tobi'
  const priceKobo = location.state?.priceKobo || 250000
  const differenceKobo = Math.max(0, priceKobo - errand.price_kobo)
  const deadline = formatDeadline(errand.deadline).replace(/^Due /, '').replace(':00 ', ' ')
  const [isPreviewOpen, setPreviewOpen] = useState(false)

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

        <div className="space-y-1.5">
          <h1 className="font-bricolage text-[35px] leading-[39px] font-extrabold tracking-[-1px] text-ink">
            Confirm {runnerName}’s offer
          </h1>
          <p className="text-[14px] leading-[21px] font-medium text-muted">
            {runnerName} proposed {formatNaira(priceKobo)}. Add the difference before assigning the
            errand.
          </p>
        </div>

        <div className="flex items-center gap-3 rounded-[15px] bg-tint-green px-3.5 py-3">
          <CategoryIllustration
            category={errand.category}
            className="!h-[44px] !w-[44px] shrink-0 rounded-[10px]"
          />
          <div className="min-w-0 flex-1">
            <h2 className="truncate text-[15px] leading-[20px] font-bold text-ink">
              {errand.title}
            </h2>
            <p className="text-[12px] leading-[16px] font-medium text-muted">{deadline}</p>
          </div>
          <div className="shrink-0 text-right">
            <p className="text-[11px] leading-[15px] font-medium text-muted">Posted price</p>
            <p className="font-numbers text-[15px] leading-[20px] font-bold text-ink">
              {formatNaira(errand.price_kobo)}
            </p>
          </div>
        </div>

        <dl className="space-y-3 rounded-[19px] border border-line bg-surface px-4 py-4 text-[14px] leading-[20px]">
          <div className="flex justify-between gap-4">
            <dt className="font-medium text-muted">{runnerName}’s offer</dt>
            <dd className="font-numbers font-bold text-ink">{formatNaira(priceKobo)}</dd>
          </div>
          <div className="flex justify-between gap-4">
            <dt className="font-medium text-muted">Already held</dt>
            <dd className="font-numbers font-bold text-ink">{formatNaira(errand.price_kobo)}</dd>
          </div>
          <div className="flex justify-between gap-4 border-t border-line pt-3">
            <dt className="font-medium text-muted">Additional payment</dt>
            <dd className="font-numbers font-bold text-ink">{formatNaira(differenceKobo)}</dd>
          </div>
        </dl>

        <p className="rounded-[16px] bg-tint-green px-4 py-3.5 text-[13px] leading-[19px] font-medium text-muted">
          {runnerName} is assigned only after the additional payment is confirmed.
        </p>
      </div>

      <div className="fixed inset-x-0 bottom-0 z-20 bg-bg/95 px-6 pt-2 pb-[calc(16px+env(safe-area-inset-bottom))] backdrop-blur-xs">
        <div className="mx-auto max-w-app">
          <Button
            onClick={() => setPreviewOpen(true)}
            className="h-[50px] rounded-[13px] text-[15px]"
          >
            Confirm {formatNaira(differenceKobo)} top-up
          </Button>
        </div>
      </div>

      <BottomSheet
        isOpen={isPreviewOpen}
        onClose={() => setPreviewOpen(false)}
        title="Payment preview"
      >
        <div className="space-y-4">
          <p className="text-small text-muted">
            No payment can be made in this preview. Continue to see the assigned-runner screen only.
          </p>
          <Button
            onClick={() => navigate(`/errands/${errand.id}/assigned?runner=${runner}`)}
            className="h-[50px] rounded-[13px]"
          >
            View assigned state
          </Button>
          <Button variant="secondary" onClick={() => setPreviewOpen(false)}>
            Go back
          </Button>
        </div>
      </BottomSheet>
    </AppLayout>
  )
}

export default ConfirmCounterofferPage
