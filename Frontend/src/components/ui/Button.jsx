import { useId } from 'react'
import { Link } from 'react-router-dom'
import { Loader2 } from 'lucide-react'
import Icon from './Icon.jsx'

/**
 * Shared button supporting primary, secondary, destructive, and text variants.
 * Rule: Only one primary button may be visible per screen.
 * Pass `to` to render an accessible router Link styled as a button.
 */
function Button({
  variant = 'primary',
  isLoading = false,
  disabled = false,
  disabledReason,
  to,
  type = 'button',
  className = '',
  children,
  onClick,
  ...rest
}) {
  const reasonId = useId()
  const isDisabled = disabled || isLoading
  const hasDisabledReason = Boolean(disabled && disabledReason)

  let variantClasses
  if (variant === 'text') {
    if (isDisabled) {
      variantClasses = 'bg-transparent text-muted cursor-not-allowed'
    } else {
      variantClasses =
        'bg-transparent text-primary-link hover:underline focus-visible:underline'
    }
  } else if (isDisabled) {
    variantClasses = 'bg-sunken text-muted border border-transparent cursor-not-allowed'
  } else if (variant === 'secondary') {
    // Known design fix #2: --primary-link for text on white so contrast passes WCAG AA
    variantClasses =
      'bg-surface border-accent border-primary text-primary-link hover:bg-primary-tint active:bg-primary-tint'
  } else if (variant === 'destructive') {
    variantClasses =
      'bg-surface border-accent border-problem text-problem hover:bg-problem-tint active:bg-problem-tint'
  } else {
    variantClasses =
      'bg-primary text-on-primary hover:bg-primary-pressed active:bg-primary-pressed'
  }

  const tactileClasses = isDisabled ? '' : 'motion-safe:active:scale-[0.985]'
  const layoutClasses =
    variant === 'text'
      ? `inline-flex min-h-tap items-center justify-center gap-2 rounded-sm px-2 text-body font-bold transition-all duration-150 ease-out ${tactileClasses}`
      : `inline-flex min-h-tap w-full items-center justify-center gap-2 rounded-sm px-4 py-3 text-body font-bold transition-all duration-150 ease-out ${tactileClasses}`

  const combinedClasses = `${layoutClasses} ${variantClasses} ${className}`.trim()

  const content = isLoading ? (
    <span className="relative inline-flex items-center justify-center">
      <span className="invisible" aria-hidden="true">
        {children}
      </span>
      <span className="absolute inset-0 flex items-center justify-center">
        <Icon icon={Loader2} className="motion-safe:animate-spin" />
        <span className="sr-only">Loading</span>
      </span>
    </span>
  ) : (
    children
  )

  let control
  if (to && !isDisabled) {
    control = (
      <Link
        to={to}
        className={combinedClasses}
        aria-describedby={hasDisabledReason ? reasonId : undefined}
        {...rest}
      >
        {content}
      </Link>
    )
  } else {
    control = (
      <button
        type={type}
        disabled={isDisabled}
        aria-busy={isLoading || undefined}
        aria-describedby={hasDisabledReason ? reasonId : undefined}
        onClick={onClick}
        className={combinedClasses}
        {...rest}
      >
        {content}
      </button>
    )
  }

  if (!hasDisabledReason) {
    return control
  }

  return (
    <div className={variant === 'text' ? 'inline-block' : 'w-full'}>
      {control}
      <p id={reasonId} className="mt-1 text-small text-muted">
        {disabledReason}
      </p>
    </div>
  )
}

export default Button
