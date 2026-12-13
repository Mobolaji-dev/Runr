import { ShieldCheck } from 'lucide-react'
import Icon from './Icon.jsx'

/**
 * Verified student indicator. Always renders an icon paired with the "Verified student" label.
 */
function VerifiedBadge({ className = '' }) {
  return (
    <span className={`inline-flex items-center gap-1.5 text-small text-primary-link ${className}`.trim()}>
      {/* Known design fix #2: --primary-link for icon on light backgrounds */}
      <Icon icon={ShieldCheck} className="text-primary-link" />
      <span>Verified student</span>
    </span>
  )
}

export default VerifiedBadge
