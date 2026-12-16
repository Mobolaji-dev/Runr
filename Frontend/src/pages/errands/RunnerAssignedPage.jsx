import { useEffect, useState } from 'react'
import { Check, Lock } from 'lucide-react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { fetchTask } from '../../api/tasksApi.js'
import AppLayout from '../../components/ui/AppLayout.jsx'
import Avatar from '../../components/ui/Avatar.jsx'
import Button from '../../components/ui/Button.jsx'
import Icon from '../../components/ui/Icon.jsx'
import { ROUTES, errandTrackPath } from '../../routes.js'
import { formatDeadline } from '../../utils/formatDeadline.js'
import { formatNaira } from '../../utils/formatNaira.js'

/**
 * Runner assigned confirmation screen matching Figma nodes 40:2783 (Amara) and 40:2853 (Tobi),
 * with the sender's next step to proceed into Novac escrow payment.
 */
function RunnerAssignedPage() {
  const { id } = useParams()
  const navigate = useNavigate()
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

  if (!errand) return <AppLayout hideNav className="px-6 pt-8"><p role={error ? 'alert' : 'status'} className="text-small text-muted">{error || 'Loading assigned runner…'}</p></AppLayout>
  const runner = errand.runner || {}
  const deadline = formatDeadline(errand.deadline).replace(/^Due /, '').replace(':00 ', ' ')

  return (
    <AppLayout hideNav className="px-6 pt-3 pb-28">
      <div className="space-y-4">
        <header className="flex h-[44px] items-center justify-between gap-2">
          <Link
            to={ROUTES.MY_ERRANDS}
            className="inline-flex min-h-tap items-center text-[13px] leading-[18px] font-bold text-muted hover:text-ink focus-visible:outline-2 focus-visible:outline-primary-link"
          >
            My errands
          </Link>
          <span className="rounded-pill bg-tint-green px-2.5 py-1 text-[11px] leading-[15px] font-bold text-primary-link">
            Requesting mode
          </span>
        </header>

        <div className="space-y-4 pt-2">
          <div
            className="flex h-[56px] w-[56px] items-center justify-center rounded-[16px] bg-tint-green text-primary-link"
            aria-hidden="true"
          >
            <Icon icon={Check} size={28} strokeWidth={2} />
          </div>

          <div className="space-y-1.5">
            <h1 className="font-bricolage text-[35px] leading-[39px] font-extrabold tracking-[-1px] text-ink">
              Runner assigned
            </h1>
            <p className="text-[14px] leading-[21px] font-medium text-muted">
              {runner.full_name || 'Your runner'} is confirmed for this errand. Other offers are now closed.
            </p>
          </div>

          <section className="rounded-[19px] border border-line bg-surface p-4">
            <div className="flex items-center gap-3">
              <Avatar
                name={runner.full_name}
                size="md"
                className="h-12 w-12"
                alt={`Runner ${runner.full_name || ''}`}
              />
              <div>
                <h2 className="text-[16px] leading-[21px] font-bold text-ink">{runner.full_name}</h2>
                <p className="text-[12px] leading-[16px] font-medium text-primary-link">
                  {runner.is_verified_student ? 'Verified student' : 'Campus runner'}
                </p>
              </div>
            </div>

            <dl className="mt-4 space-y-3 text-[14px] leading-[20px]">
              <div className="flex justify-between gap-3">
                <dt className="font-medium text-muted">Errand</dt>
                <dd className="text-right font-bold text-ink">{errand.title}</dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="font-medium text-muted">Agreed price</dt>
                <dd className="font-numbers font-bold text-ink">{formatNaira(errand.price_kobo)}</dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="font-medium text-muted">Deadline</dt>
                <dd className="font-bold text-ink">{deadline}</dd>
              </div>
            </dl>
          </section>

          <div className="flex items-start gap-2.5 rounded-[16px] bg-held-tint px-4 py-3 text-[13px] leading-[19px] font-medium text-held">
            <Icon icon={Lock} size={18} strokeWidth={2} className="mt-0.5 shrink-0" />
            <p>
              Your payment is already held. {runner.full_name || 'The runner'} will see the errand details and can now begin.
            </p>
          </div>
        </div>
      </div>

      <div className="fixed inset-x-0 bottom-0 z-20 bg-bg/95 px-6 pt-2 pb-[calc(16px+env(safe-area-inset-bottom))] backdrop-blur-xs">
        <div className="mx-auto max-w-app">
          <Button
            onClick={() => navigate(errandTrackPath(errand.id), { replace: true })}
            className="h-[50px] rounded-[13px] text-[15px]"
          >
            Track errand
          </Button>
        </div>
      </div>
    </AppLayout>
  )
}

export default RunnerAssignedPage
