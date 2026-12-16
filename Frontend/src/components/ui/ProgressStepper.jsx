import { useEffect, useRef, useState } from 'react'
import { AlertTriangle, Check } from 'lucide-react'
import Icon from './Icon.jsx'

const STEP_LABELS = ['Paid', 'Accepted', 'Done', 'Released']

/**
 * Signature 4-step horizontal progress stepper (Paid, Accepted, Done, Released) for Errand detail (S06).
 * Hidden for CANCELLED, EXPIRED, and REFUNDED statuses.
 * Plays the release-moment animation once only when payoutStatus transitions to SUCCESS while mounted.
 */
function ProgressStepper({
  status,
  payoutStatus,
  nextStepText = '',
  acceptedAt = null,
  submittedAt = null,
  className = '',
}) {
  const previousPayoutStatusRef = useRef(payoutStatus)
  const [animateRelease, setAnimateRelease] = useState(false)

  useEffect(() => {
    const previousPayoutStatus = previousPayoutStatusRef.current
    previousPayoutStatusRef.current = payoutStatus

    if (previousPayoutStatus !== 'SUCCESS' && payoutStatus === 'SUCCESS' && status === 'COMPLETED') {
      const frameId = window.requestAnimationFrame(() => {
        setAnimateRelease(true)
      })
      return () => window.cancelAnimationFrame(frameId)
    }

    if (payoutStatus !== 'SUCCESS') {
      const frameId = window.requestAnimationFrame(() => {
        setAnimateRelease(false)
      })
      return () => window.cancelAnimationFrame(frameId)
    }

    return undefined
  }, [payoutStatus, status])

  if (status === 'CANCELLED' || status === 'EXPIRED' || status === 'REFUNDED') {
    return null
  }

  let disputedIndex = -1
  if (status === 'DISPUTED') {
    if (submittedAt) {
      disputedIndex = 2
    } else if (acceptedAt) {
      disputedIndex = 1
    } else {
      disputedIndex = 2
    }
  }

  let currentIndex = 0
  if (status === 'PENDING_PAYMENT') {
    currentIndex = 0
  } else if (status === 'OPEN') {
    currentIndex = 1
  } else if (status === 'ACCEPTED') {
    currentIndex = 2
  } else if (status === 'SUBMITTED') {
    currentIndex = 3
  } else if (status === 'COMPLETED') {
    currentIndex = payoutStatus === 'SUCCESS' ? 4 : 3
  } else if (status === 'DISPUTED') {
    currentIndex = disputedIndex
  }

  function getStepState(stepIndex) {
    if (status === 'DISPUTED') {
      if (stepIndex < disputedIndex) {
        return 'completed'
      }
      if (stepIndex === disputedIndex) {
        return 'disputed'
      }
      return 'future'
    }

    if (stepIndex < currentIndex) {
      return 'completed'
    }
    if (stepIndex === currentIndex) {
      return 'current'
    }
    return 'future'
  }

  return (
    <section className={`w-full ${className}`.trim()} aria-label="Errand progress">
      <ol className="grid grid-cols-4 items-start">
        {STEP_LABELS.map((label, index) => {
          const stepState = getStepState(index)
          const isLastStep = index === STEP_LABELS.length - 1
          const isReleaseCelebration = isLastStep && stepState === 'completed' && animateRelease

          // The connector line after step i fills with --primary once step i is completed
          // and the stepper is not stopped before the next step by a dispute.
          const isConnectorFilled =
            stepState === 'completed' && !(status === 'DISPUTED' && index >= disputedIndex)

          let circleClasses = 'border-2 border-line bg-surface text-muted'
          if (stepState === 'completed') {
            // Known design fix #1: --on-primary check on --primary fill
            circleClasses = 'bg-primary text-on-primary'
          } else if (stepState === 'current') {
            circleClasses = 'border-2 border-held bg-surface text-held'
          } else if (stepState === 'disputed') {
            circleClasses = 'border-2 border-problem bg-problem-tint text-problem'
          }

          let labelClasses = 'text-muted'
          if (stepState === 'current' || stepState === 'disputed') {
            labelClasses = 'font-bold text-ink'
          } else if (stepState === 'completed') {
            labelClasses = 'text-ink'
          }

          return (
            <li
              key={label}
              aria-current={stepState === 'current' || stepState === 'disputed' ? 'step' : undefined}
              className="relative flex flex-col items-center text-center"
            >
              {!isLastStep && (
                <span
                  aria-hidden="true"
                  className={`absolute top-4 left-1/2 h-0.5 w-full ${
                    isConnectorFilled ? 'bg-primary' : 'bg-line'
                  }`}
                />
              )}

              <span className="relative z-10 flex h-8 w-8 items-center justify-center">
                {isReleaseCelebration && (
                  <span
                    aria-hidden="true"
                    className="runr-stepper-ring-pulse absolute inset-0 rounded-pill bg-primary"
                  />
                )}

                <span
                  className={`relative flex h-8 w-8 items-center justify-center rounded-pill ${circleClasses}`}
                >
                  {stepState === 'completed' && (
                    <Check
                      size={18}
                      strokeWidth={2}
                      aria-hidden="true"
                      className={isReleaseCelebration ? 'runr-stepper-check-draw' : ''}
                    />
                  )}

                  {stepState === 'current' && (
                    <span
                      aria-hidden="true"
                      className="h-2.5 w-2.5 rounded-pill bg-held"
                    />
                  )}

                  {stepState === 'disputed' && (
                    <Icon icon={AlertTriangle} className="text-problem" />
                  )}
                </span>
              </span>

              <span className={`mt-2 text-small ${labelClasses}`}>{label}</span>
            </li>
          )
        })}
      </ol>

      {nextStepText && (
        <p className="mt-3 text-small text-muted">{nextStepText}</p>
      )}
    </section>
  )
}

export default ProgressStepper
