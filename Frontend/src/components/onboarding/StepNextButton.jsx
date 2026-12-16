import { ArrowRight, Loader2 } from 'lucide-react'
import Icon from '../ui/Icon.jsx'

/**
 * 52px circular icon-only "next" button anchored at the bottom-right of sign-up steps.
 * Kept icon-only per design decision #4, with descriptive aria-label text.
 */
function StepNextButton({
  disabled = false,
  isLoading = false,
  type = 'submit',
  onClick,
}) {
  const isDisabled = disabled || isLoading

  const appearanceClasses = isDisabled
    ? 'bg-sunken text-muted cursor-not-allowed'
    : 'bg-primary text-on-primary hover:bg-primary-pressed active:bg-primary-pressed'

  return (
    <button
      type={type}
      disabled={isDisabled}
      aria-busy={isLoading || undefined}
      aria-label={isLoading ? 'Creating account' : 'Continue'}
      onClick={onClick}
      className={`inline-flex h-[52px] w-[52px] items-center justify-center rounded-pill transition-colors duration-150 ease-out ${appearanceClasses}`}
    >
      {isLoading ? (
        <Icon icon={Loader2} size={20} className="motion-safe:animate-spin" />
      ) : (
        <Icon icon={ArrowRight} size={20} strokeWidth={2} />
      )}
    </button>
  )
}

export default StepNextButton
