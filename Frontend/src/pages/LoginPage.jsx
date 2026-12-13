import { useId, useRef, useState } from 'react'
import { Lock, Mail } from 'lucide-react'
import { Link, Navigate } from 'react-router-dom'
import OnboardingHeader from '../components/onboarding/OnboardingHeader.jsx'
import Button from '../components/ui/Button.jsx'
import Input from '../components/ui/Input.jsx'
import { useLogin } from '../hooks/useLogin.js'
import { ROUTES } from '../routes.js'
import { hasToken } from '../utils/authToken.js'
import { validateEmail } from '../utils/validateEmail.js'

/**
 * Login screen matching Runr___Log_in.png and Runr___Log_in___Incorrect_credentials.png.
 */
function LoginPage() {
  const emailId = useId()
  const passwordId = useId()
  const passwordInputRef = useRef(null)

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [emailBlurred, setEmailBlurred] = useState(false)

  const { isSubmitting, errorMessage, submitLogin, clearError } = useLogin()

  if (hasToken()) {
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
    if (!result.ok && result.code === 'INVALID_CREDENTIALS') {
      setPassword('')
      window.requestAnimationFrame(() => {
        passwordInputRef.current?.focus()
      })
    }
  }

  return (
    <div className="min-h-dvh bg-surface text-ink">
      <div className="mx-auto flex min-h-dvh w-full max-w-app flex-col px-4 pt-2 pb-[calc(var(--space-6)+env(safe-area-inset-bottom))]">
        <OnboardingHeader backTo={ROUTES.INTRO} showHelp={false} />

        <main className="mt-8 flex flex-1 flex-col">
          <h1 className="text-center text-display text-ink">
            Welcome back,
            <br />
            Comrade
          </h1>

          <form
            onSubmit={handleSubmit}
            noValidate
            className="mt-8 flex flex-1 flex-col justify-between gap-6"
          >
            <div className="space-y-4">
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

            <div className="space-y-3 pt-2">
              <Button
                type="submit"
                variant="primary"
                disabled={!canSubmit}
                isLoading={isSubmitting}
              >
                Log in
              </Button>

              <p className="flex flex-wrap items-center justify-center gap-1 text-small text-muted">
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
      </div>
    </div>
  )
}

export default LoginPage
