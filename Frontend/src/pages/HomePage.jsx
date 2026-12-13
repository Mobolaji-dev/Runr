import { useCallback, useEffect, useState } from 'react'
import { ArrowRight, Bell, MapPin } from 'lucide-react'
import { Link } from 'react-router-dom'
import { getDashboardMock } from '../api/mocks/dashboardMock.js'
import AppLayout from '../components/ui/AppLayout.jsx'
import Avatar from '../components/ui/Avatar.jsx'
import CategoryIllustration from '../components/ui/CategoryIllustration.jsx'
import EmptyState from '../components/ui/EmptyState.jsx'
import ErrorState from '../components/ui/ErrorState.jsx'
import Icon from '../components/ui/Icon.jsx'
import Skeleton from '../components/ui/Skeleton.jsx'
import VerifiedBadge from '../components/ui/VerifiedBadge.jsx'
import { errandDetailPath, ROUTES } from '../routes.js'
import { getCategoryLabel } from '../utils/categoryLabels.js'
import { formatDeadline } from '../utils/formatDeadline.js'
import { formatNaira } from '../utils/formatNaira.js'
import { getFirstName } from '../utils/getFirstName.js'
import { getStoredUser } from '../utils/authToken.js'

function HomePage() {
  const [data, setData] = useState(null)
  const [isLoading, setIsLoading] = useState(true)
  const [hasError, setHasError] = useState(false)
  const [attempt, setAttempt] = useState(0)
  const [previewMode] = useState(() => {
    try { return window.localStorage.getItem('runr_preview_mode') || '' } catch { return '' }
  })

  const loadDashboard = useCallback(async () => {
    setIsLoading(true)
    setHasError(false)
    try {
      const result = await getDashboardMock()
      setData(result)
    } catch {
      setHasError(true)
    } finally {
      setIsLoading(false)
    }
  }, [attempt])

  useEffect(() => {
    loadDashboard()
  }, [loadDashboard])

  const storedUser = getStoredUser()
  const name = data?.user?.full_name || storedUser?.full_name || ''
  const firstName = getFirstName(name, 'Comrade')

  return (
    <AppLayout className="pt-4">
    <div className="space-y-8">
      <header className="relative flex min-h-36 items-center justify-between gap-4 overflow-hidden">
        <div className="relative z-10 min-w-0">
          <p className="text-title text-muted">Welcome,</p>
          <h1 className="mt-1 break-words text-display font-extrabold text-ink">
            Comrade {firstName}
          </h1>
          {data?.user?.is_verified_student && (
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <VerifiedBadge />
              <span aria-hidden="true" className="text-muted">·</span>
              <span className="text-body font-bold text-muted">
                {(previewMode || data.user.current_mode) === 'RUNNING' ? 'Running' : 'Requesting'}
              </span>
            </div>
          )}
        </div>
        <Link to={ROUTES.PROFILE} aria-label={`Open profile for ${firstName}`} className="relative z-10 rounded-pill focus-visible:outline-2 focus-visible:outline-primary-link"><Avatar name={name} size="lg" alt="" className="h-16 w-16" /></Link>
        <div aria-hidden="true" className="pointer-events-none absolute -right-10 -top-14 h-48 w-48 rounded-full border-4 border-primary-tint" />
      </header>

      {hasError ? (
        <ErrorState kind="serverError" onAction={() => setAttempt((count) => count + 1)} />
      ) : (
        <>
          <section aria-labelledby="nearby-runners-heading">
            <div className="mb-4 flex items-center justify-between gap-3">
              <h2 id="nearby-runners-heading" className="text-title font-extrabold text-ink">
                Verified runners
              </h2>
              <span className="inline-flex min-h-10 shrink-0 items-center gap-2 rounded-pill bg-primary-tint px-3 text-small font-bold text-primary-link">
                <Icon icon={MapPin} /> Near you
              </span>
            </div>

            {isLoading ? (
              <div className="grid grid-cols-3 gap-3" aria-label="Loading nearby runners">
                {[0, 1, 2].map((item) => (
                  <div key={item} className="flex min-h-48 flex-col items-center justify-center gap-3 rounded-md border border-line bg-surface p-3">
                    <Skeleton className="h-14 w-14 rounded-pill" />
                    <Skeleton className="h-5 w-16 rounded-sm" />
                    <Skeleton className="h-4 w-20 rounded-sm" />
                  </div>
                ))}
              </div>
            ) : data.verified_runners_nearby.length ? (
              <ul className="grid grid-cols-3 gap-3">
                {data.verified_runners_nearby.map((runner) => (
                  <li key={runner.id} className="flex min-h-48 flex-col items-center justify-center gap-2 rounded-md border border-line bg-surface px-2 py-4 text-center">
                    <Avatar name={runner.full_name} src={runner.avatar_url} size="lg" alt={`Verified runner ${runner.full_name}`} />
                    <div className="flex max-w-full items-center gap-1">
                      <span className="truncate text-heading font-bold text-ink">{getFirstName(runner.full_name)}</span>
                      <VerifiedBadge variant="compact" />
                    </div>
                    <span className="text-small text-muted">{runner.distance_km.toFixed(1)} km away</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="rounded-md bg-surface px-4 py-5 text-body text-muted">No verified runners near you right now.</p>
            )}

            <div className="mt-3 flex items-center gap-3 rounded-md bg-primary-tint px-4 py-3 text-body text-muted">
              <Icon icon={Bell} className="shrink-0 text-primary-link" />
              <p>{(previewMode || data?.user?.current_mode) === 'RUNNING' ? 'We’ll alert you when a new errand has a pickup near you.' : 'When you post, we alert verified runners closest to your pickup.'}</p>
            </div>
          </section>

          <section aria-labelledby="campus-errands-heading">
            <div className="mb-4 flex items-center justify-between gap-3">
              <h2 id="campus-errands-heading" className="text-title font-extrabold text-ink">Campus errands</h2>
              <Link to={ROUTES.BROWSE} className="inline-flex min-h-tap items-center gap-2 text-body font-bold text-primary-link focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary">
                See all <Icon icon={ArrowRight} />
              </Link>
            </div>

            {isLoading ? (
              <div className="grid grid-cols-2 gap-3" aria-label="Loading campus errands">
                {[0, 1].map((item) => (
                  <div key={item} className="overflow-hidden rounded-lg border border-line bg-surface">
                    <Skeleton className="h-32 w-full rounded-none" />
                    <div className="space-y-3 p-3"><Skeleton className="h-4 w-3/4" /><Skeleton className="h-6 w-full" /><Skeleton className="h-5 w-2/3" /></div>
                  </div>
                ))}
              </div>
            ) : data.latest_open.length ? (
              <ul className="grid grid-cols-2 gap-3">
                {data.latest_open.slice(0, 2).map((errand) => {
                  const deadline = formatDeadline(errand.deadline).replace(/^Due /, '')
                  return (
                    <li key={errand.id}>
                      <Link to={errandDetailPath(errand.id)} className="block h-full min-h-80 overflow-hidden rounded-lg border border-line bg-surface focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary hover:border-primary-link">
                        <CategoryIllustration category={errand.category} className="!h-32" />
                        <div className="flex min-h-48 flex-col p-3">
                          <p className="text-caption font-bold text-muted">{getCategoryLabel(errand.category)}</p>
                          <h3 className="mt-1 line-clamp-2 text-heading font-bold text-ink">{errand.title}</h3>
                          <div className="mt-auto flex flex-wrap items-baseline justify-between gap-x-2 gap-y-1 pt-4">
                            <span className="font-numbers text-heading font-bold text-ink">{formatNaira(errand.price_kobo)}</span>
                            <span className="text-small text-muted">{deadline}</span>
                          </div>
                        </div>
                      </Link>
                    </li>
                  )
                })}
              </ul>
            ) : (
              <EmptyState title="No campus errands yet" message="Check back soon to see errands posted around campus." actionLabel="Browse errands" actionTo={ROUTES.BROWSE} />
            )}
          </section>

          {(previewMode || data?.user?.current_mode) === 'RUNNING' && (
            <p className="rounded-lg bg-tint-green p-4 text-body text-muted"><strong className="block text-heading text-on-primary-surface">Posting is off in Running mode</strong>Switch to Requesting in your profile to post an errand.</p>
          )}

          {!isLoading && (previewMode || data?.user?.current_mode) !== 'RUNNING' && data.attention.length > 0 && (
            <section aria-label="Errands that need your attention" className="space-y-3">
              {data.attention.map((item) => {
                const actionText = item.action === 'CONFIRM'
                  ? `Confirm and release ${formatNaira(item.price_kobo)}`
                  : item.action === 'MARK_DONE'
                    ? 'Mark as done'
                    : item.action === 'FIX_PAYOUT'
                      ? 'Fix payout details'
                      : 'Under review'
                return (
                  <Link key={item.task_id} to={errandDetailPath(item.task_id)} className="flex min-h-24 items-center gap-4 rounded-lg border border-line bg-surface p-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary hover:border-primary-link">
                    <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-md bg-held-tint text-held">
                      <Icon icon={Bell} className="h-7 w-7" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-heading font-bold text-ink">{item.title}</span>
                      <span className="mt-1 block text-body text-primary-link">{actionText}</span>
                    </span>
                    <Icon icon={ArrowRight} className="shrink-0 text-muted" />
                  </Link>
                )
              })}
            </section>
          )}
        </>
      )}
    </div>
    </AppLayout>
  )
}

export default HomePage
