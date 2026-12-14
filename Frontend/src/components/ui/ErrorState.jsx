import { AlertTriangle, LogIn, WifiOff } from 'lucide-react'
import { ROUTES } from '../../routes.js'
import Button from './Button.jsx'
import Icon from './Icon.jsx'

const ERROR_STATE_CONFIG = {
  noConnection: {
    icon: WifiOff,
    message: 'No connection. Check your network and try again.',
    actionLabel: 'Retry',
  },
  sessionExpired: {
    icon: LogIn,
    message: 'Your session expired. Please log in again.',
    actionLabel: 'Log in',
    to: ROUTES.LOGIN,
  },
  serverError: {
    icon: AlertTriangle,
    message: 'Something went wrong on our side. Try again.',
    actionLabel: 'Retry',
  },
}

/**
 * Renders full-state recovery UI for ST02 (noConnection), ST03 (sessionExpired),
 * and ST04 (serverError) without performing any fetching or token handling itself.
 */
function ErrorState({ kind = 'serverError', onAction, className = '' }) {
  const config = ERROR_STATE_CONFIG[kind] || ERROR_STATE_CONFIG.serverError

  return (
    <div
      role="alert"
      className={`flex w-full flex-col items-center justify-center rounded-md border border-line bg-surface px-4 py-8 text-center ${className}`.trim()}
    >
      <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-pill bg-problem-tint text-problem">
        <Icon icon={config.icon} />
      </div>

      <p className="max-w-[60ch] text-body text-ink">{config.message}</p>

      <div className="mt-6 w-full">
        <Button variant="primary" to={config.to} onClick={onAction}>
          {config.actionLabel}
        </Button>
      </div>
    </div>
  )
}

export default ErrorState
