import { useEffect, useState } from 'react'
import { ArrowLeft, Clock } from 'lucide-react'
import { Link, useParams } from 'react-router-dom'
import { fetchTask } from '../../api/tasksApi.js'
import AppLayout from '../../components/ui/AppLayout.jsx'
import Button from '../../components/ui/Button.jsx'
import Icon from '../../components/ui/Icon.jsx'
import { ROUTES } from '../../routes.js'
import { formatNaira } from '../../utils/formatNaira.js'

/**
 * Acceptance sent screen matching Figma node 40:2233 ("Runr · Acceptance sent").
 */
function AcceptanceSentPage() {
  const { id } = useParams()
  const [errand, setErrand] = useState(null)
  const [error, setError] = useState('')
  useEffect(() => {
    const controller = new AbortController()
    fetchTask(id, { signal: controller.signal })
      .then(setErrand)
      .catch((requestError) => {
        if (!controller.signal.aborted) setError(requestError?.message || 'Could not load the errand.')
      })
    return () => controller.abort()
  }, [id])

  if (!errand) return <AppLayout hideNav className="px-6 pt-8"><p role={error ? 'alert' : 'status'} className="text-small text-muted">{error || 'Loading your response…'}</p></AppLayout>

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
              Your response is pending. Wait for the requester to choose you before going to the pickup.
            </p>
          </div>

          <div className="rounded-[19px] border border-line bg-surface px-4 py-[15px]">
            <h2 className="text-[16px] leading-[22px] font-bold text-ink">{errand.title}</h2>
            <div className="mt-2.5 flex items-center justify-between gap-3">
              <span className="text-[13px] leading-[19px] font-medium text-muted">
                Accepted price
              </span>
              <span className="font-numbers text-[14px] leading-[20px] font-bold text-primary-link">
                {formatNaira(errand.price_kobo)}
              </span>
            </div>
          </div>
        </div>
      </div>

      <div className="fixed inset-x-0 bottom-0 z-20 bg-bg/95 px-6 pt-2 pb-[calc(16px+env(safe-area-inset-bottom))] backdrop-blur-xs">
        <div className="mx-auto max-w-app space-y-2">
          <Button
            variant="secondary"
            to={ROUTES.BROWSE}
            className="h-[46px] min-h-[46px] rounded-[13px] border-line text-[14px]"
          >
            Back to errands
          </Button>
        </div>
      </div>
    </AppLayout>
  )
}

export default AcceptanceSentPage
