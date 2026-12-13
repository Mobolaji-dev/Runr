import { Check } from 'lucide-react'
import Icon from '../ui/Icon.jsx'

/**
 * Displays live password rule checklist rows with both icon and text/SR status.
 */
function PasswordRules({ hasMinLength, hasLetterAndNumber }) {
  const rules = [
    { id: 'length', label: 'at least 8 characters', met: hasMinLength },
    { id: 'alphanumeric', label: 'at least one letter and one number', met: hasLetterAndNumber },
  ]

  return (
    <ul className="mt-4 space-y-2" aria-label="Password requirements">
      {rules.map((rule) => (
        <li
          key={rule.id}
          className={`flex items-center gap-2 text-small ${
            rule.met ? 'font-bold text-ink' : 'text-muted'
          }`}
        >
          {rule.met ? (
            <Icon icon={Check} className="text-primary-link" />
          ) : (
            <span
              aria-hidden="true"
              className="mx-1.5 inline-block h-3 w-3 shrink-0 rounded-pill border border-muted"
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
