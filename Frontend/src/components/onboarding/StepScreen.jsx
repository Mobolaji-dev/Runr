import HighlightedHeadline from './HighlightedHeadline.jsx'
import OnboardingHeader from './OnboardingHeader.jsx'
import StepNextButton from './StepNextButton.jsx'
import StepProgress from './StepProgress.jsx'

/**
 * Shared layout shell for all sign-up steps.
 * Uses 100dvh so the circular Continue button stays reachable above mobile keyboards.
 */
function StepScreen({
  step,
  totalSteps,
  backTo,
  onBack,
  headlineParts,
  inputId,
  onSubmit,
  nextDisabled = false,
  isSubmitting = false,
  footerLeft = null,
  children,
}) {
  return (
    <div className="min-h-dvh bg-surface text-ink">
      <div className="mx-auto flex min-h-dvh w-full max-w-app flex-col px-6 pt-4 pb-[calc(var(--space-6)+env(safe-area-inset-bottom))]">
        <OnboardingHeader backTo={backTo} onBack={onBack} showHelp />
        <StepProgress step={step} totalSteps={totalSteps} />

        <main className="mt-[52px] flex flex-1 flex-col">
          <form onSubmit={onSubmit} noValidate className="flex flex-1 flex-col justify-between gap-6">
            <div>
              <HighlightedHeadline parts={headlineParts} htmlFor={inputId} />
              <div className="mt-6">{children}</div>
            </div>

            <div
              className={`flex items-center pt-4 ${footerLeft ? 'justify-between gap-4' : 'justify-end'}`}
            >
              {footerLeft}
              <StepNextButton disabled={nextDisabled} isLoading={isSubmitting} />
            </div>
          </form>
        </main>
      </div>
    </div>
  )
}

export default StepScreen
