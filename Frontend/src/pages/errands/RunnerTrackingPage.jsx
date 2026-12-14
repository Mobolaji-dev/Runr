import { useCallback, useEffect, useState } from 'react'
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRightLeft,
  Info,
  MapPin,
  MessageCircle,
  Phone,
  Star,
} from 'lucide-react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import {
  confirmDeliveryAndRelease,
  fetchErrandTracking,
  markRunnerCompleted,
  reportTrackingProblem,
} from '../../api/escrowApi.js'
import { getTaskSenderRating, submitSenderRating } from '../../api/reviewsApi.js'
import AppLayout from '../../components/ui/AppLayout.jsx'
import Avatar from '../../components/ui/Avatar.jsx'
import BottomSheet from '../../components/ui/BottomSheet.jsx'
import Button from '../../components/ui/Button.jsx'
import Icon from '../../components/ui/Icon.jsx'
import MoneyStrip from '../../components/ui/MoneyStrip.jsx'
import ProgressStepper from '../../components/ui/ProgressStepper.jsx'
import Skeleton from '../../components/ui/Skeleton.jsx'
import StatusPill from '../../components/ui/StatusPill.jsx'
import { useToast } from '../../hooks/useToast.js'
import { ROUTES, errandTrackPath } from '../../routes.js'
import { formatDeadline } from '../../utils/formatDeadline.js'
import { formatNaira } from '../../utils/formatNaira.js'

const POLL_INTERVAL_MS = 10000

function formatTimeShort(iso) {
  if (!iso) return ''
  try {
    return new Date(iso).toLocaleTimeString('en-NG', {
      hour: 'numeric',
      minute: '2-digit',
    })
  } catch {
    return ''
  }
}

/**
 * Runner Live Tracking Dashboard (/errands/:id/run).
 * Mirrors the Sender Tracking Dashboard from the runner's perspective so both parties
 * follow the exact same escrow state, route, and two-party release progress.
 */
function RunnerTrackingPage() {
  const { id } = useParams()
  const [searchParams] = useSearchParams()
  const { showToast } = useToast()

  const runnerKey = searchParams.get('runner') === 'tobi' ? 'tobi' : 'amara'

  const [task, setTask] = useState(null)
  const [isLoading, setIsLoading] = useState(true)
  const [isSubmittingDone, setIsSubmittingDone] = useState(false)
  const [isSimulatingSender, setIsSimulatingSender] = useState(false)
  const [isReporting, setIsReporting] = useState(false)
  const [isDoneSheetOpen, setDoneSheetOpen] = useState(false)
  const [isReportSheetOpen, setReportSheetOpen] = useState(false)
  const [reportReason, setReportReason] = useState('')
  const [selectedStars, setSelectedStars] = useState(0)
  const [submittedStars, setSubmittedStars] = useState(() => getTaskSenderRating(id))
  const [isSubmittingRating, setIsSubmittingRating] = useState(false)

  const loadTracking = useCallback(async () => {
    try {
      const result = await fetchErrandTracking({ taskId: id, runnerKey })
      setTask(result)
    } finally {
      setIsLoading(false)
    }
  }, [id, runnerKey])

  useEffect(() => {
    loadTracking()
  }, [loadTracking])

  // Poll backend every 10 seconds while errand is non-terminal (per Screen Spec S06).
  useEffect(() => {
    if (!task) return undefined
    const isTerminal =
      task.status === 'COMPLETED' ||
      task.status === 'CANCELLED' ||
      task.status === 'REFUNDED' ||
      task.status === 'EXPIRED'
    if (isTerminal) return undefined

    const intervalId = window.setInterval(() => {
      fetchErrandTracking({ taskId: id, runnerKey })
        .then((fresh) => setTask(fresh))
        .catch(() => {})
    }, POLL_INTERVAL_MS)

    return () => window.clearInterval(intervalId)
  }, [id, runnerKey, task])

  async function handleMarkDelivered() {
    if (isSubmittingDone || !task) return
    setIsSubmittingDone(true)
    try {
      const updated = await markRunnerCompleted({ taskId: task.id })
      setTask(updated)
      setDoneSheetOpen(false)
      showToast('Marked as delivered. Waiting for sender confirmation.')
    } finally {
      setIsSubmittingDone(false)
    }
  }

  async function handleSimulateSenderConfirm() {
    if (isSimulatingSender || !task) return
    setIsSimulatingSender(true)
    try {
      const updated = await confirmDeliveryAndRelease({ taskId: task.id })
      setTask(updated)
      showToast(`Payout of ${formatNaira(updated.runner_receives_kobo)} released to your account.`)
    } finally {
      setIsSimulatingSender(false)
    }
  }

  async function handleReportSubmit(event) {
    event.preventDefault()
    if (isReporting || !task || !reportReason.trim()) return
    setIsReporting(true)
    try {
      const updated = await reportTrackingProblem({
        taskId: task.id,
        reason: reportReason.trim(),
      })
      setTask(updated)
      setReportSheetOpen(false)
      setReportReason('')
      showToast('Problem reported. Release paused.')
    } finally {
      setIsReporting(false)
    }
  }

  async function handleSubmitSenderRating() {
    if (isSubmittingRating || !task || selectedStars < 1) return
    setIsSubmittingRating(true)
    try {
      await submitSenderRating({
        taskId: task.id,
        senderName: 'Ayo A.',
        rating: selectedStars,
      })
      setSubmittedStars(selectedStars)
      showToast(`Rated sender ${selectedStars} stars.`)
    } finally {
      setIsSubmittingRating(false)
    }
  }

  if (isLoading || !task) {
    return (
      <AppLayout hideNav className="px-6 pt-4 pb-10">
        <div className="space-y-4">
          <Skeleton className="h-8 w-44 rounded-sm" />
          <Skeleton className="h-32 w-full rounded-[19px]" />
          <Skeleton className="h-28 w-full rounded-[19px]" />
          <Skeleton className="h-44 w-full rounded-[19px]" />
        </div>
      </AppLayout>
    )
  }

  const deadline = formatDeadline(task.deadline).replace(/^Due /, '').replace(':00 ', ' ')
  const posterName = 'Ayo A.'
  const posterPhone = '+2348012345678'
  const posterPhoneDigits = posterPhone.replace(/\D/g, '')
  const runnerConfirmed = Boolean(
    task.runner_confirmed_at || task.status === 'SUBMITTED' || task.status === 'COMPLETED',
  )
  const senderConfirmed = Boolean(task.sender_confirmed_at || task.status === 'COMPLETED')
  const isCompleted = task.status === 'COMPLETED' && task.payout_status === 'SUCCESS'
  const isDisputed = task.status === 'DISPUTED'

  let nextStepText = `Pick up at ${task.meeting_point}, drop off at ${task.dropoff_point}, then mark delivered.`
  if (task.status === 'SUBMITTED') {
    nextStepText = `Waiting for the sender to confirm. Your ${formatNaira(task.runner_receives_kobo)} auto-releases in 24 hours if they take no action.`
  } else if (isCompleted) {
    nextStepText = `Confirmed by both sides! ${formatNaira(task.runner_receives_kobo)} is on its way to your payout account ending 1234.`
  } else if (isDisputed) {
    nextStepText = 'Release is paused while our team reviews the reported problem.'
  }

  return (
    <AppLayout hideNav className="px-6 pt-3 pb-36">
      <div className="space-y-4">
        <header className="flex h-[44px] items-center justify-between gap-2">
          <Link
            to={ROUTES.MY_ERRANDS}
            className="inline-flex min-h-tap items-center gap-[7px] text-[13px] leading-[18px] font-bold text-ink focus-visible:outline-2 focus-visible:outline-primary-link"
          >
            <Icon icon={ArrowLeft} size={18} strokeWidth={2} />
            <span>My errands</span>
          </Link>
          <StatusPill status={task.status} yourRole="RUNNER" />
        </header>

        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0 space-y-1">
            <p className="text-[12px] leading-[16px] font-bold tracking-[0.35px] uppercase text-primary-link">
              Runner tracking dashboard
            </p>
            <h1 className="font-bricolage text-[32px] leading-[36px] font-extrabold tracking-[-1px] text-ink">
              {task.title}
            </h1>
          </div>
          {task.sandbox_mode && (
            <Link
              to={errandTrackPath(task.id, runnerKey)}
              className="mt-1 inline-flex shrink-0 items-center gap-1 rounded-pill bg-tint-green px-2.5 py-1 text-[11px] font-bold text-primary-link hover:opacity-85"
            >
              <Icon icon={ArrowRightLeft} size={12} strokeWidth={2.2} />
              <span>Sender view</span>
            </Link>
          )}
        </div>

        {/* Runner Escrow Payout Card */}
        <section className="overflow-hidden rounded-[19px] border border-line bg-surface">
          <MoneyStrip
            status={task.status}
            payoutStatus={task.payout_status}
            yourRole="RUNNER"
            priceKobo={task.price_kobo}
            runnerReceivesKobo={task.runner_receives_kobo}
            accountLast4="1234"
            className="rounded-none"
          />
          <div className="flex items-end justify-between gap-3 px-4 py-3.5">
            <div>
              <p className="text-[12px] font-medium text-muted">Your payout</p>
              <p className="font-numbers text-[28px] leading-[34px] font-extrabold text-primary-link">
                {formatNaira(task.runner_receives_kobo)}
              </p>
            </div>
            <div className="text-right">
              <p className="text-[11px] font-medium text-muted">Escrow total</p>
              <p className="font-numbers text-[15px] leading-[20px] font-bold text-ink">
                {formatNaira(task.price_kobo)}
              </p>
            </div>
          </div>
        </section>

        {/* Signature 4-Step Progress Stepper */}
        <section className="rounded-[19px] border border-line bg-surface p-4">
          <h2 className="mb-3 text-[14px] font-bold text-ink">Errand progress</h2>
          <ProgressStepper
            status={task.status}
            payoutStatus={task.payout_status}
            acceptedAt={task.accepted_at}
            submittedAt={task.submitted_at}
            nextStepText={nextStepText}
          />
        </section>

        {/* Post-errand Star-Only Rating Card for the Sender (shown on Marketplace errands) */}
        {isCompleted && (
          <section
            aria-labelledby="rate-sender-heading"
            className="rounded-[19px] border border-tint-green-accent bg-surface p-4 text-center"
          >
            <div className="flex flex-col items-center">
              <Avatar
                name={posterName}
                size="md"
                className="h-12 w-12"
                alt={`Rate sender ${posterName}`}
              />
              <h2 id="rate-sender-heading" className="mt-2.5 text-[16px] font-bold text-ink">
                {submittedStars ? `You rated ${posterName}` : `Rate ${posterName}`}
              </h2>
              <p className="mt-0.5 text-[12px] font-medium text-muted">
                {submittedStars
                  ? 'Your star rating is now reflected on marketplace errands.'
                  : 'Rate how the sender behaved — only stars are shown on the marketplace.'}
              </p>

              {submittedStars ? (
                <div
                  className="mt-3 inline-flex items-center gap-1.5 rounded-pill bg-tint-green px-3.5 py-1.5"
                  aria-label={`Rated ${submittedStars} out of 5 stars`}
                >
                  {[1, 2, 3, 4, 5].map((star) => (
                    <Star
                      key={star}
                      size={18}
                      aria-hidden="true"
                      className={
                        star <= submittedStars ? 'fill-amber-400 text-amber-500' : 'text-line'
                      }
                    />
                  ))}
                  <span className="font-numbers ml-1 text-[13px] font-bold text-on-primary-surface">
                    {submittedStars}.0
                  </span>
                </div>
              ) : (
                <>
                  <div
                    role="radiogroup"
                    aria-label={`Rate ${posterName} from 1 to 5 stars`}
                    className="mt-3 flex items-center justify-center gap-1"
                  >
                    {[1, 2, 3, 4, 5].map((star) => {
                      const active = star <= selectedStars
                      return (
                        <button
                          key={star}
                          type="button"
                          role="radio"
                          aria-checked={selectedStars === star}
                          aria-label={`${star} ${star === 1 ? 'star' : 'stars'}`}
                          onClick={() => setSelectedStars(star)}
                          className="inline-flex h-12 w-12 items-center justify-center rounded-pill transition-transform hover:scale-110 focus-visible:outline-2 focus-visible:outline-primary-link"
                        >
                          <Star
                            size={28}
                            aria-hidden="true"
                            className={
                              active
                                ? 'fill-amber-400 text-amber-500'
                                : 'text-line hover:text-amber-400'
                            }
                          />
                        </button>
                      )
                    })}
                  </div>
                  <Button
                    type="button"
                    disabled={selectedStars < 1}
                    isLoading={isSubmittingRating}
                    onClick={handleSubmitSenderRating}
                    className="mt-3 h-[44px] min-h-[44px] rounded-[12px] text-[14px]"
                  >
                    {selectedStars > 0
                      ? `Submit ${selectedStars}-star rating`
                      : 'Select a star rating'}
                  </Button>
                </>
              )}
            </div>
          </section>
        )}

        {/* Lightweight NB note for two-party escrow release (no heavy card) */}
        <div className="space-y-2 px-1">
          <p className="flex items-start gap-2 text-[12.5px] leading-[18px] font-medium text-muted">
            <Icon icon={Info} size={15} strokeWidth={2} className="mt-0.5 shrink-0 text-primary-link" />
            <span>
              <strong className="font-bold text-ink">NB:</strong> Your payout releases automatically
              once both you and the sender confirm delivery.
            </span>
          </p>

          {task.sandbox_mode && task.status === 'SUBMITTED' && (
            <button
              type="button"
              disabled={isSimulatingSender}
              onClick={handleSimulateSenderConfirm}
              className="ml-[23px] text-[12px] font-bold text-primary-link underline hover:opacity-80 disabled:opacity-50"
            >
              {isSimulatingSender
                ? 'Simulating sender confirmation…'
                : 'Sandbox: simulate sender confirming delivery'}
            </button>
          )}
        </div>

        {/* Sender Contact, Route & Instructions */}
        <section className="space-y-4 rounded-[19px] border border-line bg-surface p-4">
          <div className="flex items-center justify-between gap-3">
            <div className="flex min-w-0 items-center gap-3">
              <Avatar name={posterName} size="md" className="h-11 w-11" alt={`Sender ${posterName}`} />
              <div className="min-w-0">
                <p className="truncate text-[15px] font-bold text-ink">{posterName}</p>
                <p className="text-[12px] font-medium text-primary-link">Verified student · Sender</p>
              </div>
            </div>
            {!isCompleted && (
              <div className="flex items-center gap-2">
                <a
                  href={`tel:${posterPhone}`}
                  aria-label={`Call ${posterName}`}
                  className="inline-flex h-10 w-10 items-center justify-center rounded-[10px] border border-line bg-bg text-ink hover:border-primary-link"
                >
                  <Icon icon={Phone} size={18} />
                </a>
                <a
                  href={`https://wa.me/${posterPhoneDigits}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`Message ${posterName} on WhatsApp`}
                  className="inline-flex h-10 w-10 items-center justify-center rounded-[10px] bg-primary-tint text-primary-link hover:opacity-90"
                >
                  <Icon icon={MessageCircle} size={18} />
                </a>
              </div>
            )}
          </div>

          <div className="space-y-2.5 border-t border-line pt-3.5 text-[13px]">
            <div className="flex items-start gap-2.5">
              <Icon icon={MapPin} size={16} className="mt-0.5 shrink-0 text-primary-link" />
              <div className="min-w-0 flex-1">
                <span className="block text-[11px] font-medium text-muted">Pickup</span>
                <span className="font-bold text-ink">{task.meeting_point}</span>
              </div>
            </div>
            <div className="flex items-start gap-2.5">
              <Icon icon={MapPin} size={16} className="mt-0.5 shrink-0 text-held" />
              <div className="min-w-0 flex-1">
                <span className="block text-[11px] font-medium text-muted">Drop-off</span>
                <span className="font-bold text-ink">{task.dropoff_point}</span>
              </div>
              <span className="shrink-0 text-[11px] font-medium text-muted">{deadline}</span>
            </div>
          </div>

          {task.description && (
            <div className="border-t border-line pt-3.5">
              <p className="text-[12px] font-bold text-muted">Instructions</p>
              <p className="mt-1 text-[13px] leading-[19px] font-medium text-ink">
                {task.description}
              </p>
            </div>
          )}

          {Array.isArray(task.tracking_events) && task.tracking_events.length > 0 && (
            <div className="border-t border-line pt-3.5">
              <p className="mb-2 text-[12px] font-bold text-muted">Activity</p>
              <ol className="space-y-2">
                {task.tracking_events.map((evt) => (
                  <li key={evt.id} className="flex items-baseline justify-between gap-3 text-[12px]">
                    <span className="font-medium text-ink">• {evt.label}</span>
                    <span className="shrink-0 font-numbers text-[11px] text-muted">
                      {formatTimeShort(evt.at)}
                    </span>
                  </li>
                ))}
              </ol>
            </div>
          )}
        </section>

        {!isCompleted && !isDisputed && (
          <Button
            type="button"
            variant="destructive"
            onClick={() => setReportSheetOpen(true)}
            className="h-[46px] min-h-[46px] rounded-[12px] text-[14px]"
          >
            Report a problem
          </Button>
        )}
      </div>

      {/* Pinned Bottom Action Bar */}
      <div className="fixed inset-x-0 bottom-0 z-20 bg-bg/95 px-6 pt-2 pb-[calc(16px+env(safe-area-inset-bottom))] backdrop-blur-xs">
        <div className="mx-auto max-w-app">
          {isCompleted ? (
            <Button to={ROUTES.HOME} className="h-[50px] rounded-[13px] text-[15px]">
              Back to Market
            </Button>
          ) : isDisputed ? (
            <Button
              to={ROUTES.MY_ERRANDS}
              variant="secondary"
              className="h-[50px] rounded-[13px] text-[15px]"
            >
              Back to My errands
            </Button>
          ) : runnerConfirmed ? (
            <Button type="button" disabled className="h-[50px] rounded-[13px] text-[15px]">
              Waiting for sender confirmation
            </Button>
          ) : (
            <Button
              type="button"
              onClick={() => setDoneSheetOpen(true)}
              className="h-[50px] rounded-[13px] text-[15px]"
            >
              Mark parcel delivered
            </Button>
          )}
        </div>
      </div>

      {/* Confirm Delivery Bottom Sheet */}
      <BottomSheet
        isOpen={isDoneSheetOpen}
        onClose={() => setDoneSheetOpen(false)}
        title="Mark parcel as delivered?"
      >
        <div className="space-y-4">
          <p className="text-small leading-5 text-muted">
            Confirm that you’ve handed over the parcel at{' '}
            <strong className="text-ink">{task.dropoff_point}</strong>. We’ll notify {posterName} to
            confirm and release{' '}
            <strong className="font-numbers text-ink">
              {formatNaira(task.runner_receives_kobo)}
            </strong>{' '}
            to your account.
          </p>
          <div className="space-y-2">
            <Button
              type="button"
              isLoading={isSubmittingDone}
              onClick={handleMarkDelivered}
              className="h-[50px] rounded-[13px] text-[15px]"
            >
              Yes, mark as delivered
            </Button>
            <Button
              type="button"
              variant="secondary"
              onClick={() => setDoneSheetOpen(false)}
              className="h-[48px] rounded-[13px]"
            >
              Not yet
            </Button>
          </div>
        </div>
      </BottomSheet>

      {/* Report Problem Bottom Sheet */}
      <BottomSheet
        isOpen={isReportSheetOpen}
        onClose={() => setReportSheetOpen(false)}
        title="Report a problem"
      >
        <form onSubmit={handleReportSubmit} className="space-y-4">
          <div className="flex items-start gap-2.5 rounded-[12px] bg-problem-tint px-3.5 py-2.5 text-caption font-medium text-ink">
            <Icon icon={AlertTriangle} size={16} className="mt-0.5 shrink-0 text-problem" />
            <span>Escrow will stay frozen while our team reviews your report.</span>
          </div>
          <div>
            <label htmlFor="runner-report-reason" className="mb-1.5 block text-[13px] font-bold text-ink">
              What happened?
            </label>
            <textarea
              id="runner-report-reason"
              rows={3}
              required
              value={reportReason}
              onChange={(event) => setReportReason(event.target.value)}
              placeholder="Describe the issue with pickup or drop-off..."
              className="w-full rounded-sm border border-line bg-surface px-3 py-2.5 text-small text-ink placeholder:text-muted focus-visible:outline-2 focus-visible:outline-primary-link"
            />
          </div>
          <Button
            type="submit"
            variant="destructive"
            isLoading={isReporting}
            disabled={!reportReason.trim()}
            className="h-[50px] rounded-[13px]"
          >
            Pause escrow & submit report
          </Button>
        </form>
      </BottomSheet>
    </AppLayout>
  )
}

export default RunnerTrackingPage
