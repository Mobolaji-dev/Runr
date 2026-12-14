import { Link } from 'react-router-dom'
import { errandDetailPath } from '../../routes.js'
import { getCategoryLabel } from '../../utils/categoryLabels.js'
import { formatDeadline } from '../../utils/formatDeadline.js'
import { formatNaira } from '../../utils/formatNaira.js'
import { getNextStepText } from '../../utils/getNextStepText.js'
import StatusPill from './StatusPill.jsx'
import VerifiedBadge from './VerifiedBadge.jsx'

/**
 * Shared errand summary card used on Browse, Dashboard, and My Errands.
 * The entire card is a single router Link with no nested interactive elements.
 */
function TaskCard({ task, variant = 'browse', className = '' }) {
  if (!task) {
    return null
  }

  const isMyErrands = variant === 'myErrands'
  const categoryText = getCategoryLabel(task.category)
  const metaLine = task.meeting_point ? `${categoryText} · ${task.meeting_point}` : categoryText
  const deadlineText = formatDeadline(task.deadline)
  const priceText = formatNaira(task.price_kobo)
  const posterName = task.poster && task.poster.full_name ? task.poster.full_name : 'Runr student'
  const isVerified = Boolean(task.poster && task.poster.is_verified_student)
  const nextStepText = isMyErrands ? getNextStepText(task) : ''

  return (
    <Link
      to={errandDetailPath(task.id)}
      className={`block min-h-tap w-full rounded-md border border-line bg-surface p-4 text-left transition-colors duration-150 ease-out hover:border-primary-link active:bg-bg ${className}`.trim()}
    >
      <div className="flex flex-wrap items-start justify-between gap-2">
        <h3 className="line-clamp-2 min-w-0 flex-1 text-heading text-ink">{task.title}</h3>
        {isMyErrands && <StatusPill status={task.status} yourRole={task.your_role} />}
      </div>

      <p className="mt-1 text-small text-muted break-words">{metaLine}</p>

      <div className="mt-3 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <span className="font-numbers text-heading text-ink">{priceText}</span>
        {deadlineText && <span className="text-small text-muted">{deadlineText}</span>}
      </div>

      <div className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-small text-ink">
        <span className="font-medium">{posterName}</span>
        {isVerified && <VerifiedBadge />}
      </div>

      {isMyErrands && nextStepText && (
        <p className="mt-2 border-t border-line pt-2 text-small text-ink">{nextStepText}</p>
      )}
    </Link>
  )
}

export default TaskCard
