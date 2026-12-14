import { useEffect, useState } from 'react'
import { ArrowRight, Clock, Lock, MapPin, ShieldCheck } from 'lucide-react'
import { Link } from 'react-router-dom'
import AppLayout from '../../components/ui/AppLayout.jsx'
import Avatar from '../../components/ui/Avatar.jsx'
import CategoryIllustration from '../../components/ui/CategoryIllustration.jsx'
import Icon from '../../components/ui/Icon.jsx'
import StatusPill from '../../components/ui/StatusPill.jsx'
import { DEMO_ERRANDS } from '../../data/demoErrands.js'
import {
  ROUTES,
  errandOffersPath,
  errandTrackPath,
  runnerTrackPath,
} from '../../routes.js'
import { getCategoryLabel } from '../../utils/categoryLabels.js'
import { formatDeadline } from '../../utils/formatDeadline.js'
import { formatNaira } from '../../utils/formatNaira.js'

/**
 * My Errands screen focused strictly on detailed Active Errands (no Requesting/Running switcher pill).
 * Adapts automatically to the user's active profile mode (Runner vs Sender) and links directly
 * into the live tracking dashboard for each errand.
 */
function MyErrandsPage() {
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

  const isRunning = mode === 'RUNNING'

  const activeErrands = isRunning
    ? [
        {
          ...DEMO_ERRANDS[0],
          status: 'ACCEPTED',
          your_role: 'RUNNER',
          counterparty_name: 'Ayo A.',
          counterparty_role: 'Sender',
          payout_kobo: Math.round(DEMO_ERRANDS[0].price_kobo * 0.9),
          escrow_note: 'Held safely in escrow · releases on confirmation',
          next_action_label: 'Open runner tracking',
          target_path: runnerTrackPath(DEMO_ERRANDS[0].id, 'amara'),
        },
        {
          ...DEMO_ERRANDS[1],
          status: 'SUBMITTED',
          your_role: 'RUNNER',
          counterparty_name: 'Chidi K.',
          counterparty_role: 'Sender',
          payout_kobo: Math.round(DEMO_ERRANDS[1].price_kobo * 0.9),
          escrow_note: 'Marked delivered · waiting for sender confirmation',
          next_action_label: 'View delivery status',
          target_path: runnerTrackPath(DEMO_ERRANDS[1].id, 'amara'),
        },
      ]
    : [
        {
          ...DEMO_ERRANDS[0],
          status: 'ACCEPTED',
          your_role: 'POSTER',
          counterparty_name: 'Amara O.',
          counterparty_role: 'Assigned runner',
          payout_kobo: DEMO_ERRANDS[0].price_kobo,
          escrow_note: 'Held in Novac escrow · runner is on the way',
          next_action_label: 'Track parcel live',
          target_path: errandTrackPath(DEMO_ERRANDS[0].id, 'amara'),
        },
        {
          ...DEMO_ERRANDS[2],
          status: 'OPEN',
          your_role: 'POSTER',
          counterparty_name: '2 runner offers',
          counterparty_role: 'Waiting for your pick',
          payout_kobo: DEMO_ERRANDS[2].price_kobo,
          escrow_note: 'Open for offers · choose a verified runner',
          next_action_label: 'Review offers',
          target_path: errandOffersPath(DEMO_ERRANDS[2].id),
        },
      ]

  return (
    <AppLayout wide className="px-6 pt-4">
      <div className="space-y-5">
        <header className="space-y-1">
          <div className="flex items-center justify-between gap-3">
            <h1 className="font-bricolage text-[34px] leading-[38px] font-extrabold tracking-[-1.1px] text-ink">
              Active errands
            </h1>
            <span className="rounded-pill bg-tint-green px-3 py-1 text-[11px] leading-[16px] font-bold text-primary-link">
              {activeErrands.length} active
            </span>
          </div>
          <p className="text-[13px] leading-[19px] font-medium text-muted">
            {isRunning
              ? 'Errands you accepted and are currently delivering around campus.'
              : 'Your ongoing campus errands, escrow status, and live parcel tracking.'}
          </p>
        </header>

        <section
          aria-label="Active errands list"
          className="grid grid-cols-1 gap-3.5 lg:grid-cols-2 lg:gap-4"
        >
          {activeErrands.map((errand) => {
            const deadline = formatDeadline(errand.deadline)
              .replace(/^Due /, '')
              .replace(':00 ', ' ')

            return (
              <article
                key={errand.id}
                className="overflow-hidden rounded-[19px] border border-line bg-surface"
              >
                <div className="p-4 space-y-3.5">
                  {/* Top row: illustration + title + status */}
                  <div className="flex items-start gap-3">
                    <span className="h-12 w-12 shrink-0 overflow-hidden rounded-[12px]">
                      <CategoryIllustration
                        category={errand.category}
                        className="!h-full !w-full"
                      />
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-[10px] leading-[13px] font-bold tracking-[0.35px] uppercase text-muted">
                          {getCategoryLabel(errand.category)}
                        </span>
                        <StatusPill status={errand.status} yourRole={errand.your_role} />
                      </div>
                      <h2 className="mt-1 text-[16px] leading-[21px] font-bold text-ink">
                        {errand.title}
                      </h2>
                    </div>
                  </div>

                  {/* Route + Deadline */}
                  <div className="space-y-2 rounded-[13px] bg-bg px-3.5 py-2.5 text-[12.5px]">
                    <div className="flex items-center justify-between gap-2">
                      <span className="flex min-w-0 items-center gap-1.5 text-muted">
                        <Icon icon={MapPin} size={14} className="shrink-0 text-primary-link" />
                        <span className="truncate font-bold text-ink">{errand.meeting_point}</span>
                        <span aria-hidden="true">→</span>
                        <span className="truncate font-bold text-ink">{errand.dropoff_point}</span>
                      </span>
                    </div>
                    <div className="flex items-center justify-between gap-2 text-[11.5px] text-muted">
                      <span className="inline-flex items-center gap-1.5">
                        <Icon icon={Clock} size={13} className="shrink-0" />
                        <span>Due {deadline}</span>
                      </span>
                      <span className="inline-flex items-center gap-1 font-bold text-held">
                        <Icon icon={Lock} size={12} strokeWidth={2.2} />
                        <span>Escrow active</span>
                      </span>
                    </div>
                  </div>

                  {/* Counterparty + Payout/Price */}
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex min-w-0 items-center gap-2.5">
                      <Avatar
                        name={errand.counterparty_name}
                        size="sm"
                        className="h-9 w-9"
                        alt={errand.counterparty_name}
                      />
                      <div className="min-w-0">
                        <p className="truncate text-[13px] leading-[17px] font-bold text-ink">
                          {errand.counterparty_name}
                        </p>
                        <p className="inline-flex items-center gap-1 text-[11px] leading-[15px] font-medium text-primary-link">
                          <Icon icon={ShieldCheck} size={12} strokeWidth={2} />
                          <span>{errand.counterparty_role}</span>
                        </p>
                      </div>
                    </div>

                    <div className="shrink-0 text-right">
                      <p className="text-[10.5px] font-medium text-muted">
                        {isRunning ? 'Your payout' : 'Escrow amount'}
                      </p>
                      <p className="font-numbers text-[17px] leading-[21px] font-extrabold text-primary-link">
                        {formatNaira(errand.payout_kobo)}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Footer bar */}
                <Link
                  to={errand.target_path}
                  className="flex min-h-[46px] items-center justify-between gap-2 border-t border-line bg-tint-green/60 px-4 py-2.5 text-[13px] font-bold text-primary-link transition-colors hover:bg-tint-green focus-visible:outline-2 focus-visible:outline-primary-link"
                >
                  <span>{errand.next_action_label}</span>
                  <Icon icon={ArrowRight} size={16} strokeWidth={2.2} />
                </Link>
              </article>
            )
          })}
        </section>

        <Link
          to={ROUTES.BROWSE}
          className="inline-flex min-h-tap items-center gap-1.5 text-[14px] font-bold text-primary-link hover:underline"
        >
          <span>Browse more campus errands</span>
          <Icon icon={ArrowRight} size={15} strokeWidth={2.2} />
        </Link>
      </div>
    </AppLayout>
  )
}

export default MyErrandsPage
