/**
 * Transient notification banner positioned above the fixed bottom navigation bar.
 * Uses --text fill with white (--surface) text and aria-live="polite".
 */
function Toast({ message, className = '' }) {
  if (!message) {
    return null
  }

  return (
    <div
      role="status"
      aria-live="polite"
      className={`pointer-events-none fixed inset-x-0 bottom-[calc(var(--nav-height)+var(--space-4)+env(safe-area-inset-bottom))] z-40 mx-auto w-full max-w-app px-4 ${className}`.trim()}
    >
      <div className="pointer-events-auto rounded-md bg-ink px-4 py-3 text-small font-bold text-surface shadow-chrome">
        {message}
      </div>
    </div>
  )
}

export default Toast
