import { Check, Lock } from 'lucide-react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import AppLayout from '../../components/ui/AppLayout.jsx'
import Avatar from '../../components/ui/Avatar.jsx'
import Button from '../../components/ui/Button.jsx'
import Icon from '../../components/ui/Icon.jsx'
import { findDemoErrand } from '../../data/demoErrands.js'
import { ROUTES, escrowPaymentPath } from '../../routes.js'
import { formatDeadline } from '../../utils/formatDeadline.js'
import { formatNaira } from '../../utils/formatNaira.js'

/**
 * Runner assigned confirmation screen matching Figma nodes 40:2783 (Amara) and 40:2853 (Tobi),
 * with the sender's next step to proceed into Novac escrow payment.
 */
function RunnerAssignedPage() {
  const { id } = useParams()
  const [searchParams] = useSearchParams()
  const runnerKey = searchParams.get('runner') === 'tobi' ? 'tobi' : 'amara'
  const runner =
    runnerKey === 'tobi'
      ? { name: 'Tobi', price: 250000 }
      : { name: 'Amara', price: 200000 }
  const errand = findDemoErrand(id)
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
              {runner.name} is confirmed for this errand. Other offers are now closed.
            </p>
          </div>

          <section className="rounded-[19px] border border-line bg-surface p-4">
            <div className="flex items-center gap-3">
              <Avatar
                name={runner.name}
                size="md"
                className="h-12 w-12"
                alt={`Runner ${runner.name}`}
              />
              <div>
                <h2 className="text-[16px] leading-[21px] font-bold text-ink">{runner.name}</h2>
                <p className="text-[12px] leading-[16px] font-medium text-primary-link">
                  Verified runner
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
                <dd className="font-numbers font-bold text-ink">{formatNaira(runner.price)}</dd>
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
              Pay into Novac escrow to dispatch {runner.name}. Your money stays held until both
              sides confirm delivery.
            </p>
          </div>
        </div>
      </div>

      <div className="fixed inset-x-0 bottom-0 z-20 bg-bg/95 px-6 pt-2 pb-[calc(16px+env(safe-area-inset-bottom))] backdrop-blur-xs">
        <div className="mx-auto max-w-app">
          <Button
            to={escrowPaymentPath(errand.id, runnerKey, runner.price)}
            className="h-[50px] rounded-[13px] text-[15px]"
          >
            Proceed to pay {formatNaira(runner.price)}
          </Button>
        </div>
      </div>
    </AppLayout>
  )
}

export default RunnerAssignedPage
