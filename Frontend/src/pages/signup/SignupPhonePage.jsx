import { useEffect, useId, useRef, useState } from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import StepScreen from '../../components/onboarding/StepScreen.jsx'
import Input from '../../components/ui/Input.jsx'
import { useSignup } from '../../hooks/useSignup.js'
import { useSignupFlow } from '../../hooks/useSignupFlow.js'
import { ROUTES } from '../../routes.js'
import { hasToken } from '../../utils/authToken.js'
import { normalizeNigerianPhone } from '../../utils/normalizeNigerianPhone.js'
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
  const inputId = useId()
  const inputRef = useRef(null)
  const location = useLocation()
  const { stepCount, values, setField, resetFlow } = useSignupFlow()
  const { isSubmitting, errorMessage, submitSignup, clearError } = useSignup({
    onSuccessReset: resetFlow,
  })

  const [hasBlurred, setHasBlurred] = useState(false)
  const [hasSubmitted, setHasSubmitted] = useState(false)
  const [dismissedRouteError, setDismissedRouteError] = useState(false)

  useEffect(() => {
    inputRef.current?.focus()
  }, [])

  if (hasToken()) {
    return <Navigate to={ROUTES.HOME} replace />
  }

  if (
    !validateEmail(values.email).isValid ||
    !validatePassword(values.password).isValid ||
    !validateFullName(values.fullName).isValid
  ) {
    return <Navigate to={ROUTES.SIGNUP_EMAIL} replace />
  }

  const routeState = location.state || {}
  const activeRouteError = !dismissedRouteError ? routeState.serverError : ''

  const validation = normalizeNigerianPhone(values.phone)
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

  const phonePrefix = (
    <span className="shrink-0 text-body font-bold text-muted select-none" aria-hidden="true">
      +234
    </span>
  )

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
        leadingAddon={phonePrefix}
        type="tel"
        inputMode="tel"
        autoComplete="tel"
        placeholder="803 123 4567"
        hint="Only shown to the other person once an errand is accepted."
        value={values.phone}
        onChange={handleChange}
        onBlur={() => setHasBlurred(true)}
        error={displayedError}
      />
    </StepScreen>
  )
}

export default SignupPhonePage
