import { useEffect, useState } from 'react'
import { ArrowRight, Bell, ChevronRight, Landmark, Lock, MapPin, Star } from 'lucide-react'
import { Link } from 'react-router-dom'
import { getDashboardMock } from '../../api/mocks/dashboardMock.js'
import { hasSavedPayoutAccount } from '../../api/payoutApi.js'
import { getRunnerRating, getSenderRating } from '../../api/reviewsApi.js'
import AppLayout from '../../components/ui/AppLayout.jsx'
import Avatar from '../../components/ui/Avatar.jsx'
import CategoryIllustration from '../../components/ui/CategoryIllustration.jsx'
import EmptyState from '../../components/ui/EmptyState.jsx'
import ErrorState from '../../components/ui/ErrorState.jsx'
import Icon from '../../components/ui/Icon.jsx'
import Skeleton from '../../components/ui/Skeleton.jsx'
import VerifiedBadge from '../../components/ui/VerifiedBadge.jsx'
import InstallPrompt from '../../components/pwa/InstallPrompt.jsx'
import { errandDetailPath, ROUTES } from '../../routes.js'
import { getCategoryLabel } from '../../utils/categoryLabels.js'
import { formatDeadline } from '../../utils/formatDeadline.js'
import { formatNaira } from '../../utils/formatNaira.js'
import { getShortDisplayName } from '../../utils/displayName.js'
import { getFirstName } from '../../utils/getFirstName.js'
import { getStoredUser } from '../../utils/authToken.js'

const RUNNER_TINTS = ['bg-tint-green', 'bg-tint-warm', 'bg-primary-tint']

function HomePage() {
  const [data, setData] = useState(null)
  const [isLoading, setIsLoading] = useState(true)
  const [hasError, setHasError] = useState(false)
  const [attempt, setAttempt] = useState(0)
  const [previewMode, setPreviewMode] = useState(() => {
    try { return window.localStorage.getItem('runr_preview_mode') || '' } catch { return '' }
  })
  const [, setRatingTick] = useState(0)
  const [hasPayout, setHasPayout] = useState(() => hasSavedPayoutAccount())

  const [isSwitchingMode, setIsSwitchingMode] = useState(false)

  useEffect(() => {
    let switchTimerId
    function syncMode() {
      let nextMode = ''
      try {
        nextMode = window.localStorage.getItem('runr_preview_mode') || ''
      } catch {
        nextMode = ''
      }
      setPreviewMode((prev) => {
        if (prev !== nextMode) {
          setIsSwitchingMode(true)
          if (switchTimerId) window.clearTimeout(switchTimerId)
          switchTimerId = window.setTimeout(() => setIsSwitchingMode(false), 320)
        }
        return nextMode
      })
    }
    function syncRatings() {
      setRatingTick((n) => n + 1)
    }
    function syncPayout() {
      setHasPayout(hasSavedPayoutAccount())
    }
    window.addEventListener('runr-mode-change', syncMode)
    window.addEventListener('storage', syncMode)
    window.addEventListener('runr-rating-change', syncRatings)
    window.addEventListener('runr-payout-change', syncPayout)
    window.addEventListener('runr-profile-change', syncRatings)
    return () => {
      if (switchTimerId) window.clearTimeout(switchTimerId)
      window.removeEventListener('runr-mode-change', syncMode)
      window.removeEventListener('storage', syncMode)
      window.removeEventListener('runr-rating-change', syncRatings)
      window.removeEventListener('runr-payout-change', syncPayout)
      window.removeEventListener('runr-profile-change', syncRatings)
    }
  }, [])

  useEffect(() => {
    let isCancelled = false
    getDashboardMock()
      .then((result) => {
        if (!isCancelled) setData(result)
      })
      .catch(() => {
        if (!isCancelled) setHasError(true)
      })
      .finally(() => {
        if (!isCancelled) setIsLoading(false)
      })

    return () => {
      isCancelled = true
    }
  }, [attempt])

  const storedUser = getStoredUser()
  const name = data?.user?.full_name || storedUser?.full_name || ''
  const firstName = getShortDisplayName(name, 'Comrade')
  const isRunning = (previewMode || data?.user?.current_mode) === 'RUNNING'
  const showSkeleton = isLoading || isSwitchingMode

  return (
    <AppLayout wide className="px-6 pt-4">
      <div className="space-y-6">
        <header className="flex items-center justify-between gap-4 pt-1">
          <div className="min-w-0">
            <p className="text-[15px] leading-[20px] font-medium text-muted">Welcome,</p>
            <h1 className="font-bricolage mt-0.5 break-words text-[34px] leading-[38px] font-extrabold tracking-[-1.2px] text-ink lg:text-[38px] lg:leading-[42px]">
              Comrade {firstName}
            </h1>
            {data?.user?.is_verified_student && (
              <div className="mt-1 flex flex-wrap items-center gap-1.5">
                <VerifiedBadge />
                <span aria-hidden="true" className="text-[11px] font-bold text-muted">·</span>
                <span className="text-[12px] leading-[16px] font-bold text-muted">
                  {isRunning ? 'Running' : 'Requesting'}
                </span>
              </div>
            )}
          </div>
          <Link
            to={ROUTES.PROFILE}
            aria-label={`Open profile for ${firstName}`}
            className="shrink-0 rounded-pill focus-visible:outline-2 focus-visible:outline-primary-link lg:hidden"
          >
            <Avatar name={name} size="lg" alt="" className="h-[52px] w-[52px] bg-tint-green" />
          </Link>
        </header>

        <InstallPrompt />

        {hasError ? (
          <ErrorState
            kind="serverError"
            onAction={() => {
              setIsLoading(true)
              setHasError(false)
              setAttempt((count) => count + 1)
            }}
          />
        ) : (
          <div className="space-y-6 lg:grid lg:grid-cols-[minmax(0,1fr)_320px] lg:items-start lg:gap-7 lg:space-y-0">
            <div className="space-y-6 lg:order-2">
            <section aria-labelledby="nearby-runners-heading" className="space-y-2.5">
              <div className="flex items-center justify-between gap-3">
                <h2
                  id="nearby-runners-heading"
                  className="font-bricolage text-[25px] leading-[30px] font-extrabold tracking-[-0.6px] text-ink"
                >
                  Verified runners
                </h2>
                <span className="inline-flex shrink-0 items-center gap-1 rounded-pill bg-tint-green px-2.5 py-1 text-[11px] leading-[15px] font-bold text-primary-link">
                  <Icon icon={MapPin} size={12} strokeWidth={2} /> Near you
                </span>
              </div>

              {showSkeleton ? (
                <div className="grid grid-cols-3 gap-2.5" aria-label="Loading nearby runners">
                  {[0, 1, 2].map((item) => (
                    <div
                      key={item}
                      className="flex h-[130px] flex-col items-center justify-center gap-2 rounded-[17px] border border-line bg-surface p-2.5"
                    >
                      <Skeleton className="h-12 w-12 rounded-pill" />
                      <Skeleton className="h-4 w-14 rounded-sm" />
                      <Skeleton className="h-3 w-16 rounded-sm" />
                    </div>
                  ))}
                </div>
              ) : data.verified_runners_nearby.length ? (
                <ul className="grid grid-cols-3 gap-2.5">
                  {data.verified_runners_nearby.map((runner, index) => {
                    const rating = getRunnerRating(runner.full_name)
                    return (
                      <li
                        key={runner.id}
                        className="flex min-h-[144px] flex-col items-center justify-center gap-1 rounded-[17px] border border-line bg-surface px-2 py-3 text-center"
                      >
                        <Avatar
                          name={runner.full_name}
                          src={runner.avatar_url}
                          size="md"
                          className={`h-12 w-12 ${RUNNER_TINTS[index % RUNNER_TINTS.length]}`}
                          alt={`Verified runner ${runner.full_name}`}
                        />
                        <div className="mt-0.5 flex max-w-full items-center gap-1">
                          <span className="truncate text-[14px] leading-[18px] font-bold text-ink">
                            {getFirstName(runner.full_name)}
                          </span>
                          <VerifiedBadge variant="compact" />
                        </div>
                        <span
                          className="inline-flex items-center gap-0.5 text-[11.5px] leading-[15px] font-bold text-ink"
                          aria-label={`Rated ${rating.average.toFixed(1)} out of 5`}
                        >
                          <Star size={11} aria-hidden="true" className="fill-amber-400 text-amber-500" />
                          <span className="font-numbers">{rating.average.toFixed(1)}</span>
                        </span>
                        <span className="text-[11px] leading-[15px] font-medium text-muted">
                          {runner.distance_km.toFixed(1)} km away
                        </span>
                      </li>
                    )
                  })}
                </ul>
              ) : (
                <p className="rounded-md bg-surface px-4 py-4 text-small text-muted">
                  No verified runners near you right now.
                </p>
              )}

              <div className="flex items-center gap-2 rounded-md bg-tint-green px-3 py-2 text-[12px] leading-[16px] font-medium text-muted">
                <Icon icon={Bell} size={16} className="shrink-0 text-primary-link" />
                <p>
                  {isRunning
                    ? 'We’ll alert you when a new errand has a pickup near you.'
                    : 'When you post, we alert verified runners closest to your pickup.'}
                </p>
              </div>
            </section>
            </div>

            <div className="space-y-6 lg:order-1">
            <section aria-labelledby="campus-errands-heading" className="space-y-2.5">
              <div className="flex items-center justify-between gap-3">
                <h2
                  id="campus-errands-heading"
                  className="font-bricolage text-[25px] leading-[30px] font-extrabold tracking-[-0.6px] text-ink"
                >
                  Campus errands
                </h2>
                <Link
                  to={ROUTES.BROWSE}
                  className="inline-flex min-h-tap items-center gap-1 text-[13px] leading-[18px] font-bold text-primary-link focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                >
                  See all <Icon icon={ArrowRight} size={14} strokeWidth={2.2} />
                </Link>
              </div>

              {showSkeleton ? (
                <div className="grid grid-cols-2 gap-2.5" aria-label="Loading campus errands">
                  {[0, 1].map((item) => (
                    <div key={item} className="overflow-hidden rounded-[18px] border border-line bg-surface">
                      <Skeleton className="h-[70px] w-full rounded-none" />
                      <div className="space-y-2 p-3">
                        <Skeleton className="h-3 w-1/2" />
                        <Skeleton className="h-4 w-full" />
                        <Skeleton className="h-4 w-2/3" />
                      </div>
                    </div>
                  ))}
                </div>
              ) : data.latest_open.length ? (
                <ul className="grid grid-cols-2 gap-2.5 lg:gap-3.5">
                  {data.latest_open.slice(0, 4).map((errand, index) => {
                    const deadline = formatDeadline(errand.deadline)
                      .replace(/^Due /, '')
                      .replace(':00 ', ' ')
                    const posterName = errand.poster?.full_name || 'Ayo A.'
                    const senderRating = getSenderRating(posterName)
                    return (
                      <li key={errand.id} className={index >= 2 ? 'hidden lg:block' : ''}>
                        <Link
                          to={errandDetailPath(errand.id)}
                          className="flex h-full min-h-[208px] flex-col overflow-hidden rounded-[18px] border border-line bg-surface transition-colors hover:border-primary-link focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                        >
                          <CategoryIllustration category={errand.category} className="!h-[70px]" />
                          <div className="flex flex-1 flex-col gap-1 px-3 py-2.5">
                            <p className="text-[10px] leading-[13px] font-bold tracking-[0.35px] uppercase text-muted">
                              {getCategoryLabel(errand.category)}
                            </p>
                            <h3 className="line-clamp-2 min-h-[34px] text-[13.5px] leading-[17px] font-bold text-ink">
                              {errand.title}
                            </h3>
                            <div className="flex items-center justify-between gap-1 pt-0.5">
                              <span className="flex min-w-0 items-center gap-1">
                                <Avatar name={posterName} size="sm" className="!h-4 !w-4" alt="" />
                                <span className="truncate text-[11px] font-medium text-muted">
                                  {posterName}
                                </span>
                              </span>
                              <span className="inline-flex shrink-0 items-center gap-0.5 text-[11px] font-bold text-ink">
                                <Star
                                  size={10}
                                  aria-hidden="true"
                                  className="fill-amber-400 text-amber-500"
                                />
                                <span className="font-numbers">
                                  {senderRating.average.toFixed(1)}
                                </span>
                              </span>
                            </div>
                            <div className="mt-auto flex items-baseline justify-between gap-1 pt-2">
                              <span className="font-numbers text-[14px] leading-[20px] font-bold text-ink">
                                {formatNaira(errand.price_kobo)}
                              </span>
                              <span className="text-[11px] leading-[16px] font-medium text-muted">
                                {deadline}
                              </span>
                            </div>
                          </div>
                        </Link>
                      </li>
                    )
                  })}
                </ul>
              ) : (
                <EmptyState
                  title="No campus errands yet"
                  message="Check back soon to see errands posted around campus."
                  actionLabel="Browse errands"
                  actionTo={ROUTES.BROWSE}
                />
              )}
            </section>

            {isRunning && !hasPayout && (
              <Link
                to={ROUTES.PAYOUT_ACCOUNT}
                state={{
                  returnTo: ROUTES.HOME,
                  reason: 'Add your payout account before accepting errands so we can send your earnings.',
                }}
                className="flex min-h-[64px] items-center gap-3 rounded-[15px] border border-held/20 bg-held-tint px-3.5 py-3 transition-colors hover:border-held/40 focus-visible:outline-2 focus-visible:outline-held"
              >
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[10px] bg-surface text-held">
                  <Icon icon={Landmark} size={20} strokeWidth={1.8} />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-[14px] leading-[19px] font-bold text-ink">
                    Add your payout account
                  </span>
                  <span className="mt-0.5 block text-[12.5px] leading-[17px] font-medium text-held">
                    Required before you can accept any campus errand.
                  </span>
                </span>
                <Icon icon={ChevronRight} size={20} className="shrink-0 text-held" />
              </Link>
            )}

            {isRunning && (
              <div className="rounded-[15px] bg-tint-green px-4 py-3 text-[13px] leading-[18px] text-muted">
                <strong className="block text-[14px] leading-[20px] font-bold text-on-primary-surface">
                  Posting is off in Running mode
                </strong>
                <span className="mt-0.5 block">
                  Switch to Requesting in your profile to post an errand.
                </span>
              </div>
            )}

            {!isLoading && !isRunning && data.attention.length > 0 && (
              <section aria-label="Errands that need your attention" className="space-y-2.5">
                {data.attention.map((item) => {
                  const actionText =
                    item.action === 'CONFIRM'
                      ? `Confirm and release ${formatNaira(item.price_kobo)}`
                      : item.action === 'MARK_DONE'
                        ? 'Mark as done'
                        : item.action === 'FIX_PAYOUT'
                          ? 'Fix payout details'
                          : 'Under review'
                  return (
                    <Link
                      key={item.task_id}
                      to={
                        item.action === 'FIX_PAYOUT'
                          ? ROUTES.PAYOUT_ACCOUNT
                          : errandDetailPath(item.task_id)
                      }
                      className="flex min-h-[64px] items-center gap-3 rounded-[15px] border border-line bg-surface px-3 py-2.5 transition-colors hover:border-primary-link focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                    >
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[10px] bg-held-tint text-held">
                        <Icon icon={Lock} size={20} strokeWidth={1.8} />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-[15px] leading-[20px] font-bold text-ink">
                          {item.title}
                        </span>
                        <span className="mt-0.5 block text-[13px] leading-[18px] font-medium text-primary-link">
                          {actionText}
                        </span>
                      </span>
                      <Icon icon={ChevronRight} size={20} className="shrink-0 text-muted" />
                    </Link>
                  )
                })}
              </section>
            )}
            </div>
          </div>
        )}
      </div>
    </AppLayout>
  )
}

export default HomePage
