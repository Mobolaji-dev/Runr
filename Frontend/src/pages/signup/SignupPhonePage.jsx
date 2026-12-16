import { useEffect, useId, useRef, useState } from 'react'
import { Link, Navigate, useLocation } from 'react-router-dom'
import StepScreen from '../../components/onboarding/StepScreen.jsx'
import Input from '../../components/ui/Input.jsx'
import { useSignup } from '../../hooks/useSignup.js'
import { useSignupFlow } from '../../hooks/useSignupFlow.js'
import { ROUTES } from '../../routes.js'
import { hasToken } from '../../utils/authToken.js'
import { normalizePhoneNumber } from '../../utils/normalizePhoneNumber.js'
import { validateEmail } from '../../utils/validateEmail.js'
import { validateFullName } from '../../utils/validateFullName.js'
import { validatePassword } from '../../utils/validatePassword.js'

const HEADLINE_PARTS = [
  { text: 'What’s your', lineBreak: true },
  { text: 'phone number', highlight: true },
  { text: '?' },
]

/**
 * Sign-up Step 4 of 4 (ASSUMED copy per spec decision #1): Phone number + account submission.
 */
function SignupPhonePage() {
  const [wasAlreadySignedIn] = useState(() => hasToken())
  const inputId = useId()
  const inputRef = useRef(null)
  const location = useLocation()
  const { stepCount, values, setField, resetFlow } = useSignupFlow()
  const { status, isSubmitting, errorMessage, errorCode, submitSignup, clearError } = useSignup({
    onSuccessReset: resetFlow,
  })

  const [hasBlurred, setHasBlurred] = useState(false)
  const [hasSubmitted, setHasSubmitted] = useState(false)
  const [dismissedRouteError, setDismissedRouteError] = useState(false)

  useEffect(() => {
    inputRef.current?.focus()
  }, [])

  if (wasAlreadySignedIn) {
    return <Navigate to={ROUTES.HOME} replace />
  }

  if (
    status !== 'success' &&
    (!validateEmail(values.email).isValid ||
      !validatePassword(values.password).isValid ||
      !validateFullName(values.fullName).isValid)
  ) {
    return <Navigate to={ROUTES.SIGNUP_EMAIL} replace />
  }

  const routeState = location.state || {}
  const activeRouteError = !dismissedRouteError ? routeState.serverError : ''

  const validation = normalizePhoneNumber(values.phone)
  const shouldShowLocalError = (hasBlurred || hasSubmitted) && !validation.isValid
  const displayedError =
    errorMessage || activeRouteError || (shouldShowLocalError ? validation.error : '')

  function handleChange(event) {
    setDismissedRouteError(true)
    clearError()
    setField('phone', event.target.value)
  }

  function handleSubmit(event) {
    event.preventDefault()
    setHasSubmitted(true)

    if (!validation.isValid || isSubmitting) {
      if (!validation.isValid) {
        inputRef.current?.focus()
      }
      return
    }

    submitSignup(values)
  }

  return (
    <StepScreen
      step={4}
      totalSteps={stepCount}
      backTo={ROUTES.SIGNUP_NAME}
      headlineParts={HEADLINE_PARTS}
      inputId={inputId}
      onSubmit={handleSubmit}
      nextDisabled={!validation.isValid}
      isSubmitting={isSubmitting}
    >
      <Input
        id={inputId}
        inputRef={inputRef}
        variant="underline"
        type="tel"
        inputMode="tel"
        autoComplete="tel"
        placeholder="+234 803 123 4567"
        hint="Use 7–15 digits. Spaces and punctuation are removed. Only shown after an errand is accepted."
        value={values.phone}
        onChange={handleChange}
        onBlur={() => setHasBlurred(true)}
        error={displayedError}
      />
      {errorCode === 'CONFLICT' && (
        <p className="mt-3 text-small text-muted">
          Already have an account? <Link to={ROUTES.LOGIN} className="font-bold text-primary-link underline">Log in</Link>
        </p>
      )}
    </StepScreen>
  )
}

export default SignupPhonePage
