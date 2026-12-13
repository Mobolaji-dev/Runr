import Button from './Button.jsx'

/**
 * Full-width inline banner with a single message and one text action button.
 * Supports "info" (--primary-tint) and "problem" (--problem-tint) tones.
 */
function Banner({ tone = 'info', message, actionLabel, onAction, to, className = '' }) {
  const containerClasses =
    tone === 'problem'
      ? 'bg-problem-tint border border-problem text-ink'
      : 'bg-primary-tint text-ink'

  return (
    <div
      role={tone === 'problem' ? 'alert' : undefined}
      className={`flex w-full flex-wrap items-center justify-between gap-x-3 gap-y-1 rounded-md px-4 py-3 ${containerClasses} ${className}`.trim()}
    >
      <p className="min-w-0 flex-1 text-small font-bold text-ink">{message}</p>

      {actionLabel && (
        <Button
          variant="text"
          to={to}
          onClick={onAction}
          className={tone === 'problem' ? 'text-problem' : ''}
        >
          {actionLabel}
        </Button>
      )}
    </div>
  )
}

export default Banner
