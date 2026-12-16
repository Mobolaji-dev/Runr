import { ArrowLeft, Clock } from 'lucide-react'
import { Link, useLocation, useParams } from 'react-router-dom'
import AppLayout from '../../components/ui/AppLayout.jsx'
import Button from '../../components/ui/Button.jsx'
import Icon from '../../components/ui/Icon.jsx'
import { findDemoErrand } from '../../data/demoErrands.js'
import { ROUTES } from '../../routes.js'
import { formatNaira } from '../../utils/formatNaira.js'

/**
 * Counteroffer sent screen matching Figma node 40:2284 ("Runr · Counteroffer sent").
 */
function CounterofferSentPage() {
  const { id } = useParams()
  const location = useLocation()
  const errand = findDemoErrand(id)
  const priceKobo = location.state?.priceKobo || errand.price_kobo + 50000

  return (
    <AppLayout hideNav className="px-6 pt-3 pb-28">
      <div className="space-y-4">
        <header className="flex h-[44px] items-center justify-between gap-2">
          <Link
            to={ROUTES.BROWSE}
            className="inline-flex min-h-tap items-center gap-[7px] text-[13px] leading-[18px] font-bold text-ink focus-visible:outline-2 focus-visible:outline-primary-link"
          >
            <Icon icon={ArrowLeft} size={18} strokeWidth={2} />
            <span>Campus errands</span>
          </Link>
          <span className="rounded-pill bg-tint-green px-2.5 py-1 text-[11px] leading-[15px] font-bold text-primary-link">
            Running mode
          </span>
        </header>

        <div className="space-y-4 pt-2">
          <div
            className="flex h-[56px] w-[56px] items-center justify-center rounded-[16px] bg-tint-green text-primary-link"
            aria-hidden="true"
          >
            <Icon icon={Clock} size={28} strokeWidth={1.8} />
          </div>

          <div className="space-y-1.5">
            <h1 className="font-bricolage text-[35px] leading-[39px] font-extrabold tracking-[-1px] text-ink">
              Waiting for requester
            </h1>
            <p className="text-[14px] leading-[21px] font-medium text-muted">
              You’re not assigned yet. Wait for confirmation before going to the pickup.
            </p>
          </div>

          <div className="rounded-[19px] border border-line bg-surface px-4 py-[15px]">
            <h2 className="text-[16px] leading-[22px] font-bold text-ink">{errand.title}</h2>
            <div className="mt-2.5 flex items-center justify-between gap-3">
              <span className="text-[13px] leading-[19px] font-medium text-muted">
                Your counteroffer
              </span>
              <span className="font-numbers text-[14px] leading-[20px] font-bold text-primary-link">
                {formatNaira(priceKobo)}
              </span>
            </div>
          </div>
        </div>
      </div>

      <div className="fixed inset-x-0 bottom-0 z-20 bg-bg/95 px-6 pt-2 pb-[calc(16px+env(safe-area-inset-bottom))] backdrop-blur-xs">
        <div className="mx-auto max-w-app">
          <Button to={ROUTES.BROWSE} className="h-[50px] rounded-[13px] text-[15px]">
            Back to errands
          </Button>
        </div>
      </div>
    </AppLayout>
  )
}

export default CounterofferSentPage
