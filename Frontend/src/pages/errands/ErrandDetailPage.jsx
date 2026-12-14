import { useEffect, useState } from 'react'
import { ArrowLeft, Star } from 'lucide-react'
import { useLocation, useNavigate, useParams } from 'react-router-dom'
import { fetchTask, acceptTask } from '../../api/tasksApi.js'
import { startTaskCheckout } from '../../api/paymentsApi.js'
import { getSenderRating } from '../../api/reviewsApi.js'
import AppLayout from '../../components/ui/AppLayout.jsx'
import Avatar from '../../components/ui/Avatar.jsx'
import Button from '../../components/ui/Button.jsx'
import CategoryIllustration from '../../components/ui/CategoryIllustration.jsx'
import Icon from '../../components/ui/Icon.jsx'
import VerifiedBadge from '../../components/ui/VerifiedBadge.jsx'
import { ROUTES, errandOffersPath } from '../../routes.js'
import { formatDeadline } from '../../utils/formatDeadline.js'
import { formatNaira } from '../../utils/formatNaira.js'
import { getCategoryLabel } from '../../utils/categoryLabels.js'
import { hasToken } from '../../utils/authToken.js'
import { useToast } from '../../hooks/useToast.js'
import { getErrorMessage } from '../../utils/getErrorMessage.js'

/**
 * Errand detail screen matching Figma node 40:2098 ("Collect a parcel · Runner details").
 */
function ErrandDetailPage() {
  const { id } = useParams()
  const location = useLocation()
  const navigate = useNavigate()
  const isSignedIn = hasToken()
  const { showToast } = useToast()
  const publicTask = location.state?.task
  const [errand, setErrand] = useState(() => !isSignedIn && publicTask?.id === id ? publicTask : null)
  const [isLoading, setIsLoading] = useState(() => isSignedIn)
  const [loadError, setLoadError] = useState(() => !isSignedIn && publicTask?.id !== id ? 'Log in to view full errand details.' : '')
  const [isAccepting, setIsAccepting] = useState(false)
  const [isStartingCheckout, setIsStartingCheckout] = useState(false)
  const [mode, setMode] = useState(() => {
    try {
      return window.localStorage.getItem('runr_preview_mode') || 'REQUESTING'
    } catch {
      return 'REQUESTING'
    }
  })

  useEffect(() => {
    if (!isSignedIn) {
      return undefined
    }
    const controller = new AbortController()
    fetchTask(id, { signal: controller.signal })
      .then(setErrand)
      .catch((error) => {
        if (!controller.signal.aborted) setLoadError(getErrorMessage(error))
      })
      .finally(() => {
        if (!controller.signal.aborted) setIsLoading(false)
      })
    return () => controller.abort()
  }, [id, isSignedIn, location.state])

  useEffect(() => {
    function syncMode() {
      try {
        setMode(window.localStorage.getItem('runr_preview_mode') || 'REQUESTING')
      } catch {
        setMode('REQUESTING')
      }
    }
    window.addEventListener('runr-mode-change', syncMode)
    window.addEventListener('storage', syncMode)
    return () => {
      window.removeEventListener('runr-mode-change', syncMode)
      window.removeEventListener('storage', syncMode)
    }
  }, [])

  async function handleAcceptErrand() {
    if (isAccepting) return
    setIsAccepting(true)
    try {
      await acceptTask(id)
      showToast('Response sent. The requester will choose a runner.')
      navigate(`/errands/${id}/accepted`, { replace: true })
    } catch (error) {
      showToast(getErrorMessage(error))
    } finally {
      setIsAccepting(false)
    }
  }

  async function handleStartCheckout() {
    if (isStartingCheckout) return
    setIsStartingCheckout(true)
    try {
      const checkout = await startTaskCheckout(id)
      window.sessionStorage.setItem('runr_pending_payment', JSON.stringify({
        taskId: id,
        transactionReference: checkout.transaction_reference,
      }))
      window.location.assign(checkout.checkout_url)
    } catch (error) {
      showToast(getErrorMessage(error))
      setIsStartingCheckout(false)
    }
  }

  if (isLoading) return <AppLayout hideNav className="px-6 pt-8"><p role="status" className="text-small text-muted">Loading errand…</p></AppLayout>
  if (loadError || !errand) return <AppLayout hideNav className="px-6 pt-8"><div className="space-y-4"><p role="alert" className="rounded-md bg-problem-tint p-4 text-small text-ink">{loadError || 'This errand could not be found.'}</p><Button to={ROUTES.LOGIN}>Log in</Button></div></AppLayout>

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
          {errand.dropoff_point && <div className="flex justify-between gap-4">
            <dt className="font-medium text-muted">Drop-off</dt>
            <dd className="text-right font-bold text-ink">{errand.dropoff_point}</dd>
          </div>}
          <div className="flex justify-between gap-4">
            <dt className="font-medium text-muted">Deadline</dt>
            <dd className="text-right font-bold text-ink">{deadline}</dd>
          </div>
        </dl>

        {errand.description && <section className="rounded-[18px] border border-line bg-surface px-4 py-3.5">
          <h2 className="text-[15px] leading-[20px] font-bold text-ink">Instructions</h2>
          <p className="mt-2 text-[14px] leading-[20px] font-medium text-muted">
            {errand.description}
          </p>
        </section>}

        <p className="rounded-[16px] bg-tint-green px-4 py-3.5 text-[13px] leading-[19px] font-medium text-muted">
          {isRunning
            ? 'Wait for the requester to choose you before heading to the pickup.'
            : 'Runner payment stays held until you confirm the errand is done.'}
        </p>

        {isSignedIn && errand.your_role === 'POSTER' && errand.status === 'OPEN' ? (
          <Button
            variant="secondary"
            to={errandOffersPath(errand.id)}
            className="h-[50px] rounded-[13px] text-[15px]"
          >
            View runner offers
          </Button>
        ) : null}

        {isSignedIn && errand.your_role === 'POSTER' && errand.status === 'PENDING_PAYMENT' && (
          <Button onClick={handleStartCheckout} isLoading={isStartingCheckout} className="h-[50px] rounded-[13px] text-[15px]">
            Continue to payment
          </Button>
        )}

        {!isSignedIn && (
          <div className="space-y-2 pt-2">
            <Button to={ROUTES.LOGIN} className="h-[50px] rounded-[13px] text-[15px]">
              Log in to respond
            </Button>
            <p className="text-center text-caption text-muted">
              Log in to respond to this errand.
            </p>
          </div>
        )}
      </div>

        {isSignedIn && isRunning && errand.status === 'OPEN' && errand.your_role !== 'POSTER' && (
        <div className="fixed inset-x-0 bottom-0 z-20 bg-bg/95 px-6 pt-2 pb-[calc(16px+env(safe-area-inset-bottom))] backdrop-blur-xs lg:static lg:mt-5 lg:bg-transparent lg:px-0 lg:pt-0 lg:pb-0 lg:backdrop-blur-none">
          <div className="mx-auto max-w-app space-y-2 lg:grid lg:max-w-none lg:grid-cols-2 lg:gap-3 lg:space-y-0">
            <Button
              type="button"
              onClick={handleAcceptErrand}
              isLoading={isAccepting}
              className="h-[50px] rounded-[13px] text-[15px]"
            >
              Accept at {formatNaira(errand.price_kobo)}
            </Button>
          </div>
        </div>
      )}
    </AppLayout>
  )
}

export default ErrandDetailPage
