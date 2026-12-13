import HighlightedHeadline from './HighlightedHeadline.jsx'
import OnboardingHeader from './OnboardingHeader.jsx'
import StepNextButton from './StepNextButton.jsx'
import StepProgress from './StepProgress.jsx'

/**
 * Shared layout shell for all four sign-up steps.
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
  children,
}) {
  return (
    <div className="min-h-dvh bg-surface text-ink">
      <div className="mx-auto flex min-h-dvh w-full max-w-app flex-col px-4 pt-2 pb-[calc(var(--space-6)+env(safe-area-inset-bottom))]">
        <OnboardingHeader backTo={backTo} onBack={onBack} showHelp />
        <StepProgress step={step} totalSteps={totalSteps} />

        <main className="mt-8 flex flex-1 flex-col">
          <form onSubmit={onSubmit} noValidate className="flex flex-1 flex-col justify-between gap-6">
            <div>
              <HighlightedHeadline parts={headlineParts} htmlFor={inputId} />
              <div className="mt-8">{children}</div>
            </div>

            <div className="flex justify-end pt-2">
              <StepNextButton disabled={nextDisabled} isLoading={isSubmitting} />
            </div>
          </form>
        </main>
      </div>
    </div>
  )
}

export default StepScreen
