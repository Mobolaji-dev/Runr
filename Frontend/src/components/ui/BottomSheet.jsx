import { useEffect, useId, useRef } from 'react'
import { X } from 'lucide-react'
import Icon from './Icon.jsx'

const FOCUSABLE_SELECTOR = [
  'a[href]',
  'button:not([disabled])',
  'input:not([disabled])',
  'select:not([disabled])',
  'textarea:not([disabled])',
  '[tabindex]:not([tabindex="-1"])',
].join(',')

/**
 * Accessible confirmation bottom sheet with focus trapping, Escape/backdrop dismissal,
 * body scroll locking, and focus restoration to the opening trigger.
 */
function BottomSheet({ isOpen, onClose, title, children, className = '' }) {
  const titleId = useId()
  const sheetRef = useRef(null)
  const previousFocusRef = useRef(null)
  const onCloseRef = useRef(onClose)

  useEffect(() => {
    onCloseRef.current = onClose
  }, [onClose])

  useEffect(() => {
    if (!isOpen) {
      return undefined
    }

    previousFocusRef.current = document.activeElement
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    const sheetElement = sheetRef.current
    if (sheetElement) {
      const focusable = sheetElement.querySelectorAll(FOCUSABLE_SELECTOR)
      if (focusable.length > 0) {
        focusable[0].focus()
      } else {
        sheetElement.focus()
      }
    }

    function handleKeyDown(event) {
      if (event.key === 'Escape') {
        event.preventDefault()
        onCloseRef.current()
        return
      }

      if (event.key !== 'Tab' || !sheetElement) {
        return
      }

      const focusable = Array.from(sheetElement.querySelectorAll(FOCUSABLE_SELECTOR))
      if (focusable.length === 0) {
        event.preventDefault()
        sheetElement.focus()
        return
      }

      const first = focusable[0]
      const last = focusable[focusable.length - 1]

      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault()
        last.focus()
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault()
        first.focus()
      }
    }

    document.addEventListener('keydown', handleKeyDown)

    return () => {
      document.removeEventListener('keydown', handleKeyDown)
      document.body.style.overflow = previousOverflow
      const previousElement = previousFocusRef.current
      if (previousElement && typeof previousElement.focus === 'function') {
        previousElement.focus()
      }
    }
  }, [isOpen])

  if (!isOpen) {
    return null
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center">
      <div
        aria-hidden="true"
        onClick={onClose}
        className="fixed inset-0 bg-backdrop"
      />

      <div
        ref={sheetRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        className={`runr-sheet-enter relative z-10 w-full max-w-app rounded-t-lg bg-surface px-4 pt-3 pb-[calc(var(--space-6)+env(safe-area-inset-bottom))] shadow-chrome focus:outline-none ${className}`.trim()}
      >
        <div className="mx-auto mb-3 h-1 w-10 rounded-pill bg-line" aria-hidden="true" />

        <div className="flex items-center justify-between gap-2">
          <h2 id={titleId} className="text-heading text-ink">
            {title}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="inline-flex min-h-tap min-w-tap items-center justify-center rounded-sm text-muted hover:text-ink"
          >
            <Icon icon={X} />
          </button>
        </div>

        <div className="mt-4">{children}</div>
      </div>
    </div>
  )
}

export default BottomSheet
