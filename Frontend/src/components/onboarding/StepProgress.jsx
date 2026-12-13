/**
 * Displays "Step N of 4" and a decorative progress bar filled to (step - 1) / totalSteps.
 * The text carries the step meaning for assistive technologies; the bar is aria-hidden.
 */
function StepProgress({ step, totalSteps }) {
  const safeTotal = totalSteps > 0 ? totalSteps : 1
  const completedSteps = Math.max(0, Math.min(step - 1, safeTotal))
  const progressPercent = (completedSteps / safeTotal) * 100

  return (
    <div className="mt-2 flex flex-col items-center gap-2">
      <p className="text-small text-muted">
        Step {step} of {totalSteps}
      </p>
      <div
        aria-hidden="true"
        className="h-1.5 w-3/5 overflow-hidden rounded-pill bg-sunken"
      >
        <div
          className="h-full rounded-pill bg-primary transition-[width] duration-150 ease-out motion-reduce:transition-none"
          style={{ width: `${progressPercent}%` }}
        />
      </div>
    </div>
  )
}

export default StepProgress
