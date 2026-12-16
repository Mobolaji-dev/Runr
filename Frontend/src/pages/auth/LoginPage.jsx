import { useId, useRef, useState } from 'react'
import { Lock, Mail } from 'lucide-react'
import { Link, Navigate } from 'react-router-dom'
import OnboardingDesktopShell from '../../components/onboarding/OnboardingDesktopShell.jsx'
import OnboardingHeader from '../../components/onboarding/OnboardingHeader.jsx'
import Button from '../../components/ui/Button.jsx'
import Input from '../../components/ui/Input.jsx'
import { useLogin } from '../../hooks/useLogin.js'
import { ROUTES } from '../../routes.js'
import { hasToken } from '../../utils/authToken.js'
import { validateEmail } from '../../utils/validateEmail.js'

/**
 * Login screen matching Figma nodes 4:234 ("Runr · Log in")
 * and 4:285 ("Runr · Log in · Incorrect credentials").
 */
function LoginPage() {
  const [wasAlreadySignedIn] = useState(() => hasToken())
  const emailId = useId()
  const passwordId = useId()
  const passwordInputRef = useRef(null)

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [emailBlurred, setEmailBlurred] = useState(false)

  const { isSubmitting, errorMessage, submitLogin, clearError } = useLogin()

  if (wasAlreadySignedIn) {
    return <Navigate to={ROUTES.HOME} replace />
  }

  const emailValidation = validateEmail(email)
  const showEmailError = emailBlurred && email.length > 0 && !emailValidation.isValid
  const canSubmit = emailValidation.isValid && password.length > 0 && !isSubmitting

  function handleEmailChange(event) {
    clearError()
    setEmail(event.target.value)
  }

  function handlePasswordChange(event) {
    clearError()
    setPassword(event.target.value)
  }

  async function handleSubmit(event) {
    event.preventDefault()
    if (!canSubmit) {
      return
    }

    const result = await submitLogin({ email, password })
    if (!result.ok && ['INVALID_CREDENTIALS', 'UNAUTHENTICATED'].includes(result.code)) {
      setPassword('')
      window.requestAnimationFrame(() => {
        passwordInputRef.current?.focus()
      })
    }
  }

  return (
    <OnboardingDesktopShell
      badgeLabel="WELCOME BACK"
      cardTitle="Pick up a parcel"
      cardSubtitle="Log in to track active errands, review runner offers, or earn on campus."
    >
      <OnboardingHeader backTo={ROUTES.INTRO} showHelp={false} />

      <main className="mt-[54px] flex flex-1 flex-col lg:mt-6">
        <h1 className="font-body text-center text-[44px] leading-[49px] font-bold tracking-[-1.7px] text-ink lg:text-left lg:text-[32px] lg:leading-[36px] lg:tracking-[-1px]">
          Welcome back,
          <br />
          Comrade
        </h1>

        <form
          onSubmit={handleSubmit}
          noValidate
          className="mt-[44px] flex flex-1 flex-col justify-between gap-6 lg:mt-6"
        >
          <div className="space-y-3">
            <Input
              id={emailId}
              variant="card"
              label="Email address"
              leadingIcon={Mail}
              type="email"
              autoComplete="email"
              autoCapitalize="none"
              spellCheck={false}
              placeholder="you@example.com"
              value={email}
              onChange={handleEmailChange}
              onBlur={() => setEmailBlurred(true)}
              error={showEmailError ? emailValidation.error : ''}
            />

            <Input
              id={passwordId}
              inputRef={passwordInputRef}
              variant="card"
              label="Password"
              leadingIcon={Lock}
              type="password"
              autoComplete="current-password"
              placeholder="Enter your password"
              value={password}
              onChange={handlePasswordChange}
              error={errorMessage}
            />
          </div>

          <div className="space-y-2 pt-2">
            <Button
              type="submit"
              variant="primary"
              disabled={!canSubmit}
              isLoading={isSubmitting}
              className="h-[52px] rounded-md"
            >
              Log in
            </Button>

            <p className="flex min-h-[44px] flex-wrap items-center justify-center gap-1 text-small text-muted">
              <span>New to Runr?</span>
              <Link
                to={ROUTES.SIGNUP_EMAIL}
                className="inline-flex min-h-tap items-center px-1 font-bold text-primary-link underline"
              >
                Create an account
              </Link>
            </p>
          </div>
        </form>
      </main>
    </OnboardingDesktopShell>
  )
}

export default LoginPage
