import Button from './Button.jsx'
import Icon from './Icon.jsx'

/**
 * Centred empty-state block with title, message, and one action button.
 */
function EmptyState({
  icon,
  title,
  message,
  actionLabel,
  onAction,
  actionTo,
  actionVariant = 'primary',
  className = '',
}) {
  return (
    <div
      className={`flex w-full flex-col items-center justify-center rounded-md border border-line bg-surface px-4 py-8 text-center ${className}`.trim()}
    >
      {icon && (
        <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-pill bg-primary-tint text-primary-link">
          <Icon icon={icon} />
        </div>
      )}

      {title && <h2 className="text-heading text-ink">{title}</h2>}

      {message && <p className="mt-2 max-w-[60ch] text-body text-muted">{message}</p>}

      {actionLabel && (
        <div className="mt-6 w-full">
          <Button variant={actionVariant} to={actionTo} onClick={onAction}>
            {actionLabel}
          </Button>
        </div>
      )}
    </div>
  )
}

export default EmptyState
