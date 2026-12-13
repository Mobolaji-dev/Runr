import { Check, ShieldCheck } from 'lucide-react'
import Icon from './Icon.jsx'

/**
 * Verified student indicator.
 * - `variant="full"` (default): shield-check icon paired with "Verified student".
 * - `variant="compact"`: small green circle with check icon and accessible label "Verified".
 */
function VerifiedBadge({ variant = 'full', className = '' }) {
  if (variant === 'compact') {
    return (
      <span
        role="img"
        aria-label="Verified"
        className={`inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-pill bg-primary text-on-primary ${className}`.trim()}
      >
        <Check size={12} strokeWidth={2.5} aria-hidden="true" />
      </span>
    )
  }

  return (
    <span className={`inline-flex items-center gap-1.5 text-small text-primary-link ${className}`.trim()}>
      {/* Known design fix #2: --primary-link for icon on light backgrounds */}
      <Icon icon={ShieldCheck} className="text-primary-link" />
      <span>Verified student</span>
    </span>
  )
}

export default VerifiedBadge
