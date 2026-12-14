import { useEffect, useId, useRef, useState } from 'react'
import { Lock } from 'lucide-react'
import { Navigate, useLocation, useNavigate } from 'react-router-dom'
import PasswordRules from '../../components/onboarding/PasswordRules.jsx'
import StepScreen from '../../components/onboarding/StepScreen.jsx'
import Input from '../../components/ui/Input.jsx'
import { useSignupFlow } from '../../hooks/useSignupFlow.js'
import { ROUTES } from '../../routes.js'
import { hasToken } from '../../utils/authToken.js'
import { validateEmail } from '../../utils/validateEmail.js'
import { validatePassword } from '../../utils/validatePassword.js'

const HEADLINE_PARTS = [
  { text: 'Create your', lineBreak: true },
  { text: 'password', highlight: true },
]

/**
 * Sign-up Step 2 of 4: Password creation with live rule checklist.
 */
function SignupPasswordPage() {
  const inputId = useId()
  const inputRef = useRef(null)
  const navigate = useNavigate()
  const location = useLocation()
  const { stepCount, values, setField } = useSignupFlow()

  const [hasBlurred, setHasBlurred] = useState(false)
  const [hasSubmitted, setHasSubmitted] = useState(false)
  const [dismissedServerError, setDismissedServerError] = useState(false)

  useEffect(() => {
    inputRef.current?.focus()
  }, [])

  if (hasToken()) {
    return <Navigate to={ROUTES.HOME} replace />
  }

  if (!validateEmail(values.email).isValid) {
    return <Navigate to={ROUTES.SIGNUP_EMAIL} replace />
  }

  const routeState = location.state || {}
  const activeServerError = !dismissedServerError ? routeState.serverError : ''

  const validation = validatePassword(values.password)
  const shouldShowLocalError = (hasBlurred || hasSubmitted) && !validation.isValid
  const displayedError = activeServerError || (shouldShowLocalError ? validation.error : '')

  function handleChange(event) {
    setDismissedServerError(true)
    setField('password', event.target.value)
  }

  function handleSubmit(event) {
    event.preventDefault()
    setHasSubmitted(true)

    if (!validation.isValid) {
      inputRef.current?.focus()
      return
    }

    navigate(ROUTES.SIGNUP_NAME)
  }

  return (
    <StepScreen
      step={2}
      totalSteps={stepCount}
      backTo={ROUTES.SIGNUP_EMAIL}
      headlineParts={HEADLINE_PARTS}
      inputId={inputId}
      onSubmit={handleSubmit}
      nextDisabled={!validation.isValid}
    >
      <Input
        id={inputId}
        inputRef={inputRef}
        variant="underline"
        leadingIcon={Lock}
        type="password"
        maxLength={128}
        autoComplete="new-password"
        value={values.password}
        onChange={handleChange}
        onBlur={() => setHasBlurred(true)}
        error={displayedError}
      />

      <PasswordRules
        hasMinLength={validation.hasMinLength}
        hasMaxLength={validation.hasMaxLength}
        hasLetterAndNumber={validation.hasLetterAndNumber}
      />
    </StepScreen>
  )
}

export default SignupPasswordPage
