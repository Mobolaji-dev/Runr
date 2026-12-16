import {
  AlertTriangle,
  Bell,
  Check,
  Clock,
  PlayCircle,
  RotateCcw,
  Tag,
  XCircle,
} from 'lucide-react'
import Icon from './Icon.jsx'

/**
 * Renders the errand status pill with both an icon and a label (never colour alone).
 * SUBMITTED copy adapts based on `yourRole` ("Waiting for your confirmation" vs "Waiting for confirmation").
 */
function StatusPill({ status, yourRole, className = '' }) {
  let label = 'Unknown'
  let icon = Clock
  let toneClasses = 'bg-sunken text-muted'
  let iconClass = ''

  if (status === 'PENDING_PAYMENT') {
    label = 'Waiting for payment'
    icon = Clock
    toneClasses = 'bg-sunken text-muted'
  } else if (status === 'OPEN') {
    label = 'Open'
    icon = Tag
    // Contrast fix: --primary-link on --primary-tint (4.91:1) instead of --primary-pressed (2.98:1)
    toneClasses = 'bg-primary-tint text-primary-link'
  } else if (status === 'ACCEPTED') {
    label = 'In progress'
    icon = PlayCircle
    toneClasses = 'bg-held-tint text-held'
  } else if (status === 'SUBMITTED') {
    label = yourRole === 'POSTER' ? 'Waiting for your confirmation' : 'Waiting for confirmation'
    icon = Bell
    toneClasses = 'bg-held-tint text-held'
  } else if (status === 'COMPLETED') {
    label = 'Completed'
    icon = Check
    // Known design fix #1: --on-primary on --primary fill instead of white
    toneClasses = 'bg-primary text-on-primary'
  } else if (status === 'DISPUTED') {
    label = 'Under review'
    icon = AlertTriangle
    // High-contrast ink text on --problem-tint with --problem border/icon so small text stays >= 4.5:1
    toneClasses = 'bg-problem-tint text-ink border border-problem'
    iconClass = 'text-problem'
  } else if (status === 'CANCELLED') {
    label = 'Cancelled'
    icon = XCircle
    toneClasses = 'bg-sunken text-muted'
  } else if (status === 'EXPIRED') {
    label = 'Expired'
    icon = Clock
    toneClasses = 'bg-sunken text-muted'
  } else if (status === 'REFUNDED') {
    label = 'Refunded'
    icon = RotateCcw
    toneClasses = 'bg-held-tint text-held'
  }

  return (
    <span
      className={`inline-flex max-w-full items-center gap-1.5 rounded-pill px-3 py-1 text-caption font-bold ${toneClasses} ${className}`.trim()}
    >
      <Icon icon={icon} className={iconClass} />
      <span className="min-w-0 break-words">{label}</span>
    </span>
  )
}

export default StatusPill
