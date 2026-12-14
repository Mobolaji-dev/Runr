import { useEffect, useState } from 'react'
import { ArrowLeft } from 'lucide-react'
import { Link } from 'react-router-dom'
import { DEMO_ERRANDS } from '../data/demoErrands.js'
import AppLayout from '../components/ui/AppLayout.jsx'
import CategoryIllustration from '../components/ui/CategoryIllustration.jsx'
import Icon from '../components/ui/Icon.jsx'
import { ROUTES } from '../routes.js'
import { getCategoryLabel } from '../utils/categoryLabels.js'
import { formatDeadline } from '../utils/formatDeadline.js'
import { formatNaira } from '../utils/formatNaira.js'
import { hasToken } from '../utils/authToken.js'

/**
 * Full marketplace browse list matching Figma nodes 40:1842 ("All campus errands")
 * and 40:1972 ("All campus errands · Running").
 */
function BrowsePage() {
  const isAuthenticated = hasToken()
  const [selectedId, setSelectedId] = useState('')
  const [mode, setMode] = useState(() => {
    try {
      return window.localStorage.getItem('runr_preview_mode') || 'REQUESTING'
    } catch {
      return 'REQUESTING'
    }
  })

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

  const isRunning = isAuthenticated && mode === 'RUNNING'
  const errands = DEMO_ERRANDS
  const backTo = isAuthenticated ? ROUTES.HOME : ROUTES.GUEST_PREVIEW
  const subtitle = isRunning
    ? 'Compare pay and deadlines before responding to an errand.'
    : 'See what’s open on campus and compare pay and deadlines.'

  return (
    <AppLayout hideNav className="px-6 pt-3 pb-8">
      <div className="space-y-4">
        <header>
          <div className="flex h-[42px] items-center">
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

          {errands.length ? (
            <ul className="space-y-2.5">
              {errands.map((errand) => {
                const isSelected =
                  selectedId === errand.id ||
                  (isRunning && !selectedId && errand.id === errands[0]?.id)
                const deadline = formatDeadline(errand.deadline)
                  .replace(/^Due /, '')
                  .replace(':00 ', ' ')
                return (
                  <li key={errand.id}>
                    <Link
                      to={`/errands/${errand.id}`}
                      onClick={() => setSelectedId(errand.id)}
                      aria-current={isSelected ? 'true' : undefined}
                      className={`flex min-h-[85px] min-w-0 items-center gap-2.5 rounded-[15px] border bg-surface px-[11px] py-[9px] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary ${
                        isSelected
                          ? 'border-tint-green-accent'
                          : 'border-line hover:border-primary-link'
                      }`}
                    >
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
