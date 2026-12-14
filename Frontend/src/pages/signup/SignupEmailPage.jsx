import { useEffect, useId, useRef, useState } from 'react'
import { Mail } from 'lucide-react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import StepScreen from '../../components/onboarding/StepScreen.jsx'
import Input from '../../components/ui/Input.jsx'
import { useSignupFlow } from '../../hooks/useSignupFlow.js'
import { ROUTES } from '../../routes.js'
import { hasToken } from '../../utils/authToken.js'
import { validateEmail } from '../../utils/validateEmail.js'

const HEADLINE_PARTS = [
  { text: 'What’s your', lineBreak: true },
  { text: 'email', highlight: true },
  { text: ' address?' },
]

/**
 * Sign-up Step 1 of 4: Email address.
 */
function SignupEmailPage() {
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

  const routeState = location.state || {}
  const activeServerError = !dismissedServerError ? routeState.serverError : ''
  const isEmailTakenError = !dismissedServerError && routeState.serverErrorCode === 'EMAIL_TAKEN'

  const validation = validateEmail(values.email)
  const shouldShowLocalError = (hasBlurred || hasSubmitted) && !validation.isValid
  const displayedError = activeServerError || (shouldShowLocalError ? validation.error : '')

  function handleChange(event) {
    setDismissedServerError(true)
    setField('email', event.target.value)
  }

  function handleSubmit(event) {
    event.preventDefault()
    setHasSubmitted(true)

    if (!validation.isValid) {
      inputRef.current?.focus()
      return
    }

    navigate(ROUTES.SIGNUP_PASSWORD)
  }

  return (
    <StepScreen
      step={1}
      totalSteps={stepCount}
      backTo={ROUTES.INTRO}
      headlineParts={HEADLINE_PARTS}
      inputId={inputId}
      onSubmit={handleSubmit}
      nextDisabled={!validation.isValid}
      footerLeft={
        <Link
          to={ROUTES.GUEST_PREVIEW}
          className="inline-flex min-h-tap items-center text-small font-bold text-primary-link underline"
        >
          Continue as guest
        </Link>
      }
    >
      <Input
        id={inputId}
        inputRef={inputRef}
        variant="underline"
        leadingIcon={Mail}
        type="email"
        autoComplete="email"
        autoCapitalize="none"
        spellCheck={false}
        value={values.email}
        onChange={handleChange}
        onBlur={() => setHasBlurred(true)}
        error={displayedError}
      />

      {isEmailTakenError && (
        <p className="mt-2 text-small text-ink">
          <Link to={ROUTES.LOGIN} className="font-bold text-primary-link underline">
            Log in
          </Link>
        </p>
      )}
    </StepScreen>
  )
}

export default SignupEmailPage
