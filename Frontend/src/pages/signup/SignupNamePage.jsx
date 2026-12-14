import { useEffect, useId, useRef, useState } from 'react'
import { Navigate, useLocation, useNavigate } from 'react-router-dom'
import StepScreen from '../../components/onboarding/StepScreen.jsx'
import SuggestionChips from '../../components/onboarding/SuggestionChips.jsx'
import Input from '../../components/ui/Input.jsx'
import { useSignupFlow } from '../../hooks/useSignupFlow.js'
import { ROUTES } from '../../routes.js'
import { hasToken } from '../../utils/authToken.js'
import { validateEmail } from '../../utils/validateEmail.js'
import { validateFullName } from '../../utils/validateFullName.js'
import { validatePassword } from '../../utils/validatePassword.js'

const HEADLINE_PARTS = [
  { text: 'What should we', lineBreak: true },
  { text: 'call you?', highlight: true },
]

/**
 * Sign-up Step 3 of 4: Full name with UI-only "Comrade /" prefix and nickname chips.
 */
function SignupNamePage() {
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

  if (!validateEmail(values.email).isValid || !validatePassword(values.password).isValid) {
    return <Navigate to={ROUTES.SIGNUP_EMAIL} replace />
  }

  const routeState = location.state || {}
  const activeServerError = !dismissedServerError ? routeState.serverError : ''

  const validation = validateFullName(values.fullName)
  const shouldShowLocalError = (hasBlurred || hasSubmitted) && !validation.isValid
  const displayedError = activeServerError || (shouldShowLocalError ? validation.error : '')

  function handleChange(event) {
    setDismissedServerError(true)
    setField('fullName', event.target.value)
  }

  function handleNicknameSelect(nickname) {
    setDismissedServerError(true)
    setField('fullName', nickname)
    inputRef.current?.focus()
  }

  function handleSubmit(event) {
    event.preventDefault()
    setHasSubmitted(true)

    if (!validation.isValid) {
      inputRef.current?.focus()
      return
    }

    navigate(ROUTES.SIGNUP_PHONE)
  }

  const comradePrefix = (
    <span className="flex shrink-0 items-center gap-2.5 select-none" aria-hidden="true">
      <span className="text-body font-bold text-ink">Comrade</span>
      <span className="text-body font-medium text-primary-link">/</span>
    </span>
  )

  return (
    <StepScreen
      step={3}
      totalSteps={stepCount}
      backTo={ROUTES.SIGNUP_PASSWORD}
      headlineParts={HEADLINE_PARTS}
      inputId={inputId}
      onSubmit={handleSubmit}
      nextDisabled={!validation.isValid}
    >
      <Input
        id={inputId}
        inputRef={inputRef}
        variant="underline"
        leadingAddon={comradePrefix}
        type="text"
        autoComplete="name"
        placeholder="Your name"
        value={values.fullName}
        onChange={handleChange}
        onBlur={() => setHasBlurred(true)}
        error={displayedError}
      />

      <SuggestionChips selectedValue={values.fullName} onSelect={handleNicknameSelect} />
    </StepScreen>
  )
}

export default SignupNamePage
