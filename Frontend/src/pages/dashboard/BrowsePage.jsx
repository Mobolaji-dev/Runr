import { useEffect, useState } from 'react'
import { ArrowLeft, Star } from 'lucide-react'
import { Link } from 'react-router-dom'
import { getSenderRating } from '../../api/reviewsApi.js'
import { fetchTasks } from '../../api/tasksApi.js'
import AppLayout from '../../components/ui/AppLayout.jsx'
import Avatar from '../../components/ui/Avatar.jsx'
import CategoryIllustration from '../../components/ui/CategoryIllustration.jsx'
import Icon from '../../components/ui/Icon.jsx'
import VerifiedBadge from '../../components/ui/VerifiedBadge.jsx'
import { ROUTES } from '../../routes.js'
import { getCategoryLabel } from '../../utils/categoryLabels.js'
import { formatDeadline } from '../../utils/formatDeadline.js'
import { formatNaira } from '../../utils/formatNaira.js'
import { hasToken } from '../../utils/authToken.js'
import { getErrorMessage } from '../../utils/getErrorMessage.js'

/**
 * Full marketplace browse list matching Figma nodes 40:1842 ("All campus errands")
 * and 40:1972 ("All campus errands · Running").
 */
function BrowsePage() {
  const isAuthenticated = hasToken()
  const [selectedId, setSelectedId] = useState('')
  const [errands, setErrands] = useState([])
  const [isLoadingErrands, setIsLoadingErrands] = useState(true)
  const [loadError, setLoadError] = useState('')
  const [mode, setMode] = useState(() => {
    try {
      return window.localStorage.getItem('runr_preview_mode') || 'REQUESTING'
    } catch {
      return 'REQUESTING'
    }
  })
  const [, setRatingTick] = useState(0)

  useEffect(() => {
    const controller = new AbortController()
    fetchTasks({ signal: controller.signal })
      .then((response) => setErrands(Array.isArray(response?.items) ? response.items : []))
      .catch((error) => {
        if (!controller.signal.aborted) {
          setLoadError(getErrorMessage(error))
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setIsLoadingErrands(false)
      })
    return () => controller.abort()
  }, [])

  useEffect(() => {
    function syncMode() {
      try {
        setMode(window.localStorage.getItem('runr_preview_mode') || 'REQUESTING')
      } catch {
        setMode('REQUESTING')
      }
    }
    function syncRatings() {
      setRatingTick((n) => n + 1)
    }
    window.addEventListener('runr-mode-change', syncMode)
    window.addEventListener('storage', syncMode)
    window.addEventListener('runr-rating-change', syncRatings)
    return () => {
      window.removeEventListener('runr-mode-change', syncMode)
      window.removeEventListener('storage', syncMode)
      window.removeEventListener('runr-rating-change', syncRatings)
    }
  }, [])

  const isRunning = isAuthenticated && mode === 'RUNNING'
  const backTo = isAuthenticated ? ROUTES.HOME : ROUTES.GUEST_PREVIEW
  const subtitle = isRunning
    ? 'Compare pay and deadlines before responding to an errand.'
    : 'See what’s open on campus and compare pay and deadlines.'

  return (
    <AppLayout wide hideNav className="px-6 pt-3 pb-8">
      <div className="space-y-4">
        <header>
          <div className="flex h-[42px] items-center lg:hidden">
            <Link
              to={backTo}
              className="inline-flex min-h-tap items-center gap-[7px] text-[13px] leading-[18px] font-bold text-ink focus-visible:outline-2 focus-visible:outline-primary-link"
            >
              <Icon icon={ArrowLeft} size={18} strokeWidth={2} />
              <span>Market</span>
            </Link>
          </div>

          <div className="mt-2 space-y-1.5">
            <h1 className="font-bricolage text-[36px] leading-[41px] font-extrabold tracking-[-1.1px] text-ink">
              Campus errands
            </h1>
            <p className="text-[13px] leading-[19px] font-medium text-muted">{subtitle}</p>
          </div>
        </header>

        <section aria-labelledby="open-errands-heading" className="space-y-2.5 pt-1">
          <div className="flex items-center justify-between gap-3">
            <h2
              id="open-errands-heading"
              className="font-bricolage text-[19px] leading-[24px] font-extrabold tracking-[-0.3px] text-ink"
            >
              Open errands
            </h2>
            <span className="rounded-pill bg-tint-green px-2.5 py-0.5 text-[11px] leading-[16px] font-bold text-primary-link">
              {errands.length} open
            </span>
          </div>

          {isLoadingErrands ? (
            <p role="status" className="rounded-[15px] bg-surface p-4 text-small text-muted">Loading open errands…</p>
          ) : loadError ? (
            <p role="alert" className="rounded-[15px] bg-problem-tint p-4 text-small text-ink">{loadError}</p>
          ) : errands.length ? (
            <ul className="grid grid-cols-1 gap-2.5 md:grid-cols-2 xl:grid-cols-3 lg:gap-3.5">
              {errands.map((errand) => {
                const isSelected =
                  selectedId === errand.id ||
                  (isRunning && !selectedId && errand.id === errands[0]?.id)
                const deadline = formatDeadline(errand.deadline)
                  .replace(/^Due /, '')
                  .replace(':00 ', ' ')
                const posterName = errand.poster?.full_name || 'Ayo A.'
                const senderRating = getSenderRating(posterName)
                return (
                  <li key={errand.id}>
                    <Link
                      to={`/errands/${errand.id}`}
                      state={{ task: errand }}
                      onClick={() => setSelectedId(errand.id)}
                      aria-current={isSelected ? 'true' : undefined}
                      className={`block rounded-[15px] border bg-surface px-[11px] py-[10px] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary ${
                        isSelected
                          ? 'border-tint-green-accent'
                          : 'border-line hover:border-primary-link'
                      }`}
                    >
                      <div className="flex min-w-0 items-center gap-2.5">
                        <span className="h-12 w-12 shrink-0 overflow-hidden rounded-[12px]">
                          <CategoryIllustration
                            category={errand.category}
                            className="!h-full !w-full"
                          />
                        </span>

                        <span className="min-w-0 flex-1">
                          <span className="block text-[13.5px] leading-[17px] font-bold text-ink">
                            {errand.title}
                          </span>
                          <span className="mt-0.5 block text-[11px] leading-[15px] font-medium text-muted">
                            {getCategoryLabel(errand.category)}
                          </span>
                        </span>

                        <span className="flex w-[96px] shrink-0 flex-col items-end gap-0.5 text-right">
                          <span className="font-numbers text-[15px] leading-[19px] font-bold text-primary-link">
                            {formatNaira(errand.price_kobo)}
                          </span>
                          <span className="text-[10.5px] leading-[15px] font-medium text-muted">
                            {deadline}
                          </span>
                        </span>
                      </div>

                      <div className="mt-2 flex items-center justify-between gap-2 border-t border-line/70 pt-2">
                        <span className="flex min-w-0 items-center gap-1.5">
                          <Avatar name={posterName} size="sm" className="!h-5 !w-5" alt="" />
                          <span className="truncate text-[11.5px] font-bold text-ink">
                            {posterName}
                          </span>
                          {errand.poster?.is_verified_student && (
                            <VerifiedBadge variant="compact" />
                          )}
                        </span>
                        <span
                          className="inline-flex shrink-0 items-center gap-1 rounded-pill bg-bg px-2 py-0.5 text-[11px] font-bold text-ink"
                          aria-label={`Sender rated ${senderRating.average.toFixed(1)} out of 5`}
                        >
                          <Star
                            size={11}
                            aria-hidden="true"
                            className="fill-amber-400 text-amber-500"
                          />
                          <span className="font-numbers">{senderRating.average.toFixed(1)}</span>
                          <span className="font-medium text-muted">sender</span>
                        </span>
                      </div>
                    </Link>
                  </li>
                )
              })}
            </ul>
          ) : (
            <p className="rounded-[15px] bg-surface p-4 text-small text-muted">
              No open errands right now. Check back soon.
            </p>
          )}
        </section>
      </div>
    </AppLayout>
  )
}

export default BrowsePage
