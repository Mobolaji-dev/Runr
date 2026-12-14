import { useEffect, useState } from 'react'
import { ArrowLeft, Landmark, Star } from 'lucide-react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { hasSavedPayoutAccount } from '../../api/payoutApi.js'
import { getSenderRating } from '../../api/reviewsApi.js'
import AppLayout from '../../components/ui/AppLayout.jsx'
import Avatar from '../../components/ui/Avatar.jsx'
import Button from '../../components/ui/Button.jsx'
import CategoryIllustration from '../../components/ui/CategoryIllustration.jsx'
import Icon from '../../components/ui/Icon.jsx'
import VerifiedBadge from '../../components/ui/VerifiedBadge.jsx'
import { findDemoErrand } from '../../data/demoErrands.js'
import { ROUTES, counterofferPath, errandOffersPath } from '../../routes.js'
import { formatDeadline } from '../../utils/formatDeadline.js'
import { formatNaira } from '../../utils/formatNaira.js'
import { getCategoryLabel } from '../../utils/categoryLabels.js'
import { hasToken } from '../../utils/authToken.js'

/**
 * Errand detail screen matching Figma node 40:2098 ("Collect a parcel · Runner details").
 */
function ErrandDetailPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const errand = findDemoErrand(id)
  const isSignedIn = hasToken()
  const [mode, setMode] = useState(() => {
    try {
      return window.localStorage.getItem('runr_preview_mode') || 'REQUESTING'
    } catch {
      return 'REQUESTING'
    }
  })
  const [hasPayout, setHasPayout] = useState(() => hasSavedPayoutAccount())

  useEffect(() => {
    function syncMode() {
      try {
        setMode(window.localStorage.getItem('runr_preview_mode') || 'REQUESTING')
      } catch {
        setMode('REQUESTING')
      }
    }
    function syncPayout() {
      setHasPayout(hasSavedPayoutAccount())
    }
    window.addEventListener('runr-mode-change', syncMode)
    window.addEventListener('storage', syncMode)
    window.addEventListener('runr-payout-change', syncPayout)
    return () => {
      window.removeEventListener('runr-mode-change', syncMode)
      window.removeEventListener('storage', syncMode)
      window.removeEventListener('runr-payout-change', syncPayout)
    }
  }, [])

  function handleRunnerAction(targetPath) {
    if (!hasSavedPayoutAccount()) {
      navigate(ROUTES.PAYOUT_ACCOUNT, {
        state: {
          returnTo: targetPath,
          reason:
            'Add your payout account before accepting or negotiating an errand so we know where to send your earnings.',
        },
      })
      return
    }
    navigate(targetPath)
  }

  const isRunning = mode === 'RUNNING'
  const deadline = formatDeadline(errand.deadline).replace(/^Due /, '').replace(':00 ', ' ')
  const posterName = errand.poster?.full_name || 'Ayo A.'
  const senderRating = getSenderRating(posterName)

  return (
    <AppLayout hideNav className="px-6 pt-3 pb-40 lg:pb-12">
      <div className="space-y-4">
        <header className="flex h-[44px] items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="inline-flex min-h-tap items-center gap-[7px] text-[13px] leading-[18px] font-bold text-ink focus-visible:outline-2 focus-visible:outline-primary-link"
          >
            <Icon icon={ArrowLeft} size={18} strokeWidth={2} />
            <span>Campus errands</span>
          </button>
          {isSignedIn && (
            <span className="rounded-pill bg-tint-green px-2.5 py-1 text-[11px] leading-[15px] font-bold text-primary-link">
              {isRunning ? 'Running' : 'Requesting'} mode
            </span>
          )}
        </header>

        <section className="relative overflow-hidden rounded-[20px] bg-tint-green px-5 py-4">
          <div className="flex items-center justify-between gap-3">
            <span className="text-[11px] leading-[14px] font-bold tracking-[0.4px] uppercase text-primary-link">
              {getCategoryLabel(errand.category)}
            </span>
            <span className="rounded-pill bg-surface/65 px-2.5 py-0.5 text-[11px] leading-[16px] font-bold text-primary-link">
              Open
            </span>
          </div>

          <h1 className="font-bricolage mt-3 max-w-[82%] text-[34px] leading-[38px] font-extrabold tracking-[-1px] text-ink">
            {errand.title}
          </h1>

          <p className="mt-3 text-[12px] leading-[16px] font-medium text-muted">Posted offer</p>
          <p className="font-numbers mt-0.5 text-[34px] leading-[38px] font-extrabold text-ink">
            {formatNaira(errand.price_kobo)}
          </p>

          <CategoryIllustration
            category={errand.category}
            className="pointer-events-none absolute right-3 bottom-3 !h-[74px] !w-[74px] !bg-transparent"
          />
        </section>

        <section
          aria-label="Sender details"
          className="flex items-center justify-between gap-3 rounded-[18px] border border-line bg-surface px-4 py-3.5"
        >
          <div className="flex min-w-0 items-center gap-3">
            <Avatar name={posterName} size="md" className="h-11 w-11" alt={`Sender ${posterName}`} />
            <div className="min-w-0">
              <p className="text-[11px] font-medium text-muted">Posted by</p>
              <div className="flex items-center gap-1.5">
                <p className="truncate text-[15px] leading-[20px] font-bold text-ink">
                  {posterName}
                </p>
                {errand.poster?.is_verified_student && <VerifiedBadge variant="compact" />}
              </div>
            </div>
          </div>
          <div
            className="shrink-0 rounded-[12px] bg-bg px-3 py-1.5 text-right"
            aria-label={`Sender rated ${senderRating.average.toFixed(1)} out of 5`}
          >
            <div className="inline-flex items-center gap-1 text-[14px] font-extrabold text-ink">
              <Star size={14} aria-hidden="true" className="fill-amber-400 text-amber-500" />
              <span className="font-numbers">{senderRating.average.toFixed(1)}</span>
            </div>
            <p className="text-[10.5px] font-medium text-muted">Sender rating</p>
          </div>
        </section>

        <dl className="space-y-3 rounded-[18px] border border-line bg-surface px-4 py-3.5 text-[14px] leading-[20px]">
          <div className="flex justify-between gap-4">
            <dt className="font-medium text-muted">Pickup</dt>
            <dd className="text-right font-bold text-ink">{errand.meeting_point}</dd>
          </div>
          <div className="flex justify-between gap-4">
            <dt className="font-medium text-muted">Drop-off</dt>
            <dd className="text-right font-bold text-ink">{errand.dropoff_point}</dd>
          </div>
          <div className="flex justify-between gap-4">
            <dt className="font-medium text-muted">Deadline</dt>
            <dd className="text-right font-bold text-ink">{deadline}</dd>
          </div>
        </dl>

        <section className="rounded-[18px] border border-line bg-surface px-4 py-3.5">
          <h2 className="text-[15px] leading-[20px] font-bold text-ink">Instructions</h2>
          <p className="mt-2 text-[14px] leading-[20px] font-medium text-muted">
            {errand.description}
          </p>
        </section>

        <p className="rounded-[16px] bg-tint-green px-4 py-3.5 text-[13px] leading-[19px] font-medium text-muted">
          {isRunning
            ? 'Wait for the requester to choose you before heading to the pickup.'
            : 'Runner payment stays held until you confirm the errand is done.'}
        </p>

        {isSignedIn && isRunning && !hasPayout && (
          <Link
            to={ROUTES.PAYOUT_ACCOUNT}
            state={{
              returnTo: `/errands/${errand.id}`,
              reason:
                'Add your payout account before accepting or negotiating an errand so we know where to send your earnings.',
            }}
            className="flex items-start gap-3 rounded-[16px] border border-held/20 bg-held-tint px-4 py-3.5 text-[13px] leading-[19px] text-held transition-colors hover:border-held/40 focus-visible:outline-2 focus-visible:outline-held"
          >
            <Icon icon={Landmark} size={18} className="mt-0.5 shrink-0 text-held" />
            <span className="min-w-0 flex-1">
              <strong className="block font-bold">Payout account required</strong>
              <span className="mt-0.5 block font-medium">
                Add your bank details first so you can accept errands and receive your payout.{' '}
                <span className="underline">Set up now</span>
              </span>
            </span>
          </Link>
        )}

        {isSignedIn && !isRunning ? (
          <Button
            variant="secondary"
            to={errandOffersPath(errand.id)}
            className="h-[50px] rounded-[13px] text-[15px]"
          >
            View runner offers
          </Button>
        ) : null}

        {!isSignedIn && (
          <div className="space-y-2 pt-2">
            <Button to={ROUTES.LOGIN} className="h-[50px] rounded-[13px] text-[15px]">
              Log in to respond
            </Button>
            <p className="text-center text-caption text-muted">
              This is a local design preview. No errand action is submitted.
            </p>
          </div>
        )}
      </div>

      {isSignedIn && isRunning && (
        <div className="fixed inset-x-0 bottom-0 z-20 bg-bg/95 px-6 pt-2 pb-[calc(16px+env(safe-area-inset-bottom))] backdrop-blur-xs lg:static lg:mt-5 lg:bg-transparent lg:px-0 lg:pt-0 lg:pb-0 lg:backdrop-blur-none">
          <div className="mx-auto max-w-app space-y-2 lg:grid lg:max-w-none lg:grid-cols-2 lg:gap-3 lg:space-y-0">
            <Button
              type="button"
              onClick={() => handleRunnerAction(`/errands/${errand.id}/accepted`)}
              className="h-[50px] rounded-[13px] text-[15px]"
            >
              {hasPayout
                ? `Accept ${formatNaira(errand.price_kobo)}`
                : `Add payout account to accept ${formatNaira(errand.price_kobo)}`}
            </Button>
            <Button
              type="button"
              variant="secondary"
              onClick={() => handleRunnerAction(counterofferPath(errand.id))}
              className="h-[50px] rounded-[13px] border-line text-[15px]"
            >
              Negotiate
            </Button>
          </div>
        </div>
      )}
    </AppLayout>
  )
}

export default ErrandDetailPage
