import { AlertTriangle, Check, Clock, Lock, RotateCcw } from 'lucide-react'
import { formatNaira } from '../../utils/formatNaira.js'
import Icon from './Icon.jsx'

/**
 * Full-width escrow status strip displayed on Errand detail (S06).
 * Uses only API-provided kobo amounts and never calculates fees in the UI.
 */
function MoneyStrip({
  status,
  payoutStatus,
  yourRole,
  priceKobo,
  runnerReceivesKobo,
  accountLast4,
  className = '',
}) {
  if (yourRole === 'VIEWER') {
    return null
  }

  let message = ''
  let icon = Lock
  let toneClasses = 'bg-held-tint text-held'
  let iconClass = ''

  if (status === 'OPEN' || status === 'ACCEPTED' || status === 'SUBMITTED') {
    icon = Lock
    toneClasses = 'bg-held-tint text-held'
    if (yourRole === 'POSTER') {
      message = `${formatNaira(priceKobo)} is held safely until you confirm.`
    } else if (yourRole === 'RUNNER') {
      message = `${formatNaira(runnerReceivesKobo)} is held and will be released when the poster confirms.`
    }
  } else if (status === 'COMPLETED') {
    if (payoutStatus === 'PENDING' || payoutStatus === 'PROCESSING') {
      icon = Clock
      toneClasses = 'bg-held-tint text-held'
      if (yourRole === 'POSTER') {
        message = `Sending ${formatNaira(runnerReceivesKobo)} to the runner.`
      } else if (yourRole === 'RUNNER') {
        message = `Sending ${formatNaira(runnerReceivesKobo)} to your account.`
      }
    } else if (payoutStatus === 'SUCCESS' || payoutStatus === 'SUCCESSFUL') {
      icon = Check
      // Known design fix #1: --on-primary on --primary fill instead of white
      toneClasses = 'bg-primary text-on-primary'
      if (yourRole === 'POSTER') {
        message = `Released. ${formatNaira(runnerReceivesKobo)} was sent to the runner.`
      } else if (yourRole === 'RUNNER') {
        const accountSuffix = accountLast4 ? ` ending ${accountLast4}` : ''
        message = `Released. ${formatNaira(runnerReceivesKobo)} is on its way to your account${accountSuffix}.`
      }
    } else if (payoutStatus === 'FAILED') {
      icon = AlertTriangle
      toneClasses = 'bg-problem-tint text-ink border border-problem'
      iconClass = 'text-problem'
      if (yourRole === 'POSTER') {
        message = 'Payout failed. We are retrying.'
      } else if (yourRole === 'RUNNER') {
        message = 'Payout failed. Check your payout account.'
      }
    }
  } else if (status === 'DISPUTED') {
    icon = AlertTriangle
    toneClasses = 'bg-problem-tint text-ink border border-problem'
    iconClass = 'text-problem'
    message = 'Release is paused while we review.'
  } else if (status === 'REFUNDED') {
    if (yourRole !== 'POSTER') {
      return null
    }
    icon = RotateCcw
    toneClasses = 'bg-held-tint text-held'
    message = `${formatNaira(priceKobo)} was refunded to your payout account.`
  }

  if (!message) {
    return null
  }

  return (
    <div
      className={`flex w-full items-start gap-3 rounded-sm px-4 py-3 text-small font-bold ${toneClasses} ${className}`.trim()}
    >
      <Icon icon={icon} className={iconClass} />
      <p className="min-w-0 flex-1 break-words">{message}</p>
    </div>
  )
}

export default MoneyStrip
