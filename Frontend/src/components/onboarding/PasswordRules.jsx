import { Check } from 'lucide-react'
import Icon from '../ui/Icon.jsx'

/**
 * Displays live password rule checklist rows matching Figma node 4:124.
 * Uses both icon/marker and text/SR status so colour is never the only signal.
 */
function PasswordRules({ hasMinLength, hasMaxLength = true, hasLetterAndNumber }) {
  const rules = [
    { id: 'length', label: '8–128 characters', met: hasMinLength && hasMaxLength },
    { id: 'alphanumeric', label: 'at least one letter and one number', met: hasLetterAndNumber },
  ]

  return (
    <ul className="mt-4 space-y-2" aria-label="Password requirements">
      {rules.map((rule) => (
        <li
          key={rule.id}
          className={`flex items-center gap-2 text-small ${
            rule.met ? 'font-bold text-ink' : 'font-medium text-muted'
          }`}
        >
          {rule.met ? (
            <Icon icon={Check} size={16} strokeWidth={2} className="text-primary-link" />
          ) : (
            <span
              aria-hidden="true"
              className="inline-block h-[6px] w-[6px] shrink-0 rounded-pill border border-muted"
            />
          )}
          <span>{rule.label}</span>
          <span className="sr-only">{rule.met ? ' — met' : ' — not met'}</span>
        </li>
      ))}
    </ul>
  )
}

export default PasswordRules
