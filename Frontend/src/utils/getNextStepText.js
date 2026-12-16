import { formatNaira } from './formatNaira.js'

/**
 * Computes the single-line next-step instruction shown on errand cards
 * from the current user's role, errand status, payout status, and allowed actions.
 * Uses price_kobo for posters and runner_receives_kobo for runners.
 * @param {object | null | undefined} task
 * @returns {string}
 */
export function getNextStepText(task) {
  if (!task || task.your_role === 'VIEWER') {
    return ''
  }

  const role = task.your_role
  const status = task.status
  const payoutStatus = task.payout_status
  const allowedActions = Array.isArray(task.allowed_actions) ? task.allowed_actions : []

  if (status === 'DISPUTED') {
    return 'Under review. Payment is paused.'
  }

  if (status === 'CANCELLED') {
    return 'Cancelled.'
  }

  if (status === 'EXPIRED') {
    return 'Expired. This errand was never paid for.'
  }

  if (status === 'REFUNDED') {
    return 'Refunded to your payout account.'
  }

  if (status === 'COMPLETED') {
    if (payoutStatus === 'PENDING' || payoutStatus === 'PROCESSING') {
      return 'Payout sending.'
    }
    if (payoutStatus === 'SUCCESS' || payoutStatus === 'SUCCESSFUL') {
      return 'Payout sent.'
    }
    if (payoutStatus === 'FAILED') {
      if (role === 'POSTER') {
        return "Payment confirmed; the runner's payout is being fixed."
      }
      if (role === 'RUNNER') {
        const amountText = formatNaira(task.runner_receives_kobo)
        return `We couldn't send your ${amountText}. Check your payout account.`
      }
    }
    return ''
  }

  if (role === 'POSTER') {
    if (status === 'PENDING_PAYMENT') {
      return 'Payment not completed yet.'
    }
    if (status === 'OPEN') {
      return 'Waiting for a runner.'
    }
    if (status === 'ACCEPTED') {
      const runnerName = task.runner && task.runner.full_name ? task.runner.full_name : 'A runner'
      return `${runnerName} is on it.`
    }
    if (status === 'SUBMITTED') {
      if (allowedActions.includes('CONFIRM')) {
        const priceText = formatNaira(task.price_kobo)
        return `Confirm to release ${priceText}.`
      }
      return 'Waiting for your confirmation.'
    }
  }

  if (role === 'RUNNER') {
    if (status === 'ACCEPTED') {
      return 'Mark as done when you finish.'
    }
    if (status === 'SUBMITTED') {
      return 'Waiting for the poster to confirm.'
    }
  }

  return ''
}
