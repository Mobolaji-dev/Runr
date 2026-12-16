import { useEffect, useRef, useState } from 'react'
import { ArrowRight, Check, ChevronLeft, Eye, EyeOff, Loader2 } from 'lucide-react'
import { Link, Navigate } from 'react-router-dom'
import campusHero from '../../assets/images/campus-hero.jpg'
import DesktopShowcasePanel from '../../components/onboarding/DesktopShowcasePanel.jsx'
import PasswordRules from '../../components/onboarding/PasswordRules.jsx'
import Button from '../../components/ui/Button.jsx'
import Icon from '../../components/ui/Icon.jsx'
import LogoWordmark from '../../components/ui/LogoWordmark.jsx'
import { useSignup } from '../../hooks/useSignup.js'
import { useSignupFlow } from '../../hooks/useSignupFlow.js'
import { ROUTES } from '../../routes.js'
import { hasToken } from '../../utils/authToken.js'
import { normalizePhoneNumber } from '../../utils/normalizePhoneNumber.js'
import { validateEmail } from '../../utils/validateEmail.js'
import { validateFullName } from '../../utils/validateFullName.js'
import { validatePassword } from '../../utils/validatePassword.js'

const STEP_COPY = {
  email: {
    prefix: 'Welcome to ',
    highlight: 'Runr',
    suffix: '',
    subtitle: 'Campus errands, escrow-backed.',
    helper: '',
  },
  password: {
    prefix: 'Create a ',
    highlight: 'password',
    suffix: '',
    subtitle: '',
    helper: '',
  },
  fullName: {
    prefix: 'What’s your ',
    highlight: 'full name',
    suffix: '?',
    subtitle: '',
    helper: 'Shown to the other student on your errands.',
  },
  phone: {
    prefix: 'What’s your ',
    highlight: 'phone number',
    suffix: '?',
    subtitle: '',
    helper: 'Only shared after an errand is accepted.',
  },
}

/**
 * Intro landing screen:
 * - Mobile (< lg): matches Figma node 4:2 ("Runr intro") and links into the 4-step mobile signup.
 * - Desktop (lg+): minimalist Sana-inspired split with progressive inline signup — each completed
 *   field collapses into a compact editable chip above while the next field fades in highlighted.
 */
function IntroPage() {
  const [wasAlreadySignedIn] = useState(() => hasToken())
  const { values, setField, resetFlow } = useSignupFlow()
  const [activeStep, setActiveStep] = useState('email')
  const [stepError, setStepError] = useState('')
  const [stepErrorCode, setStepErrorCode] = useState('')
  const [showPassword, setShowPassword] = useState(false)

  const { isSubmitting, errorMessage, submitSignup, clearError } = useSignup({
    onSuccessReset: resetFlow,
    onFieldError: ({ field, message, code }) => {
      setStepError(message)
      setStepErrorCode(code || '')
      if (['email', 'password', 'fullName', 'phone'].includes(field)) {
        setActiveStep(field)
      }
    },
  })

  const emailRef = useRef(null)
  const passwordRef = useRef(null)
  const nameRef = useRef(null)
  const phoneRef = useRef(null)

  useEffect(() => {
    const refMap = {
      email: emailRef,
      password: passwordRef,
      fullName: nameRef,
      phone: phoneRef,
    }
    if (activeStep !== 'email') {
      refMap[activeStep]?.current?.focus()
    }
  }, [activeStep])

  if (wasAlreadySignedIn) {
    return <Navigate to={ROUTES.HOME} replace />
  }

  function jumpToStep(step) {
    setStepError('')
    setStepErrorCode('')
    clearError()
    setActiveStep(step)
  }

  function handleStepSubmit(event) {
    event.preventDefault()
    setStepError('')
    setStepErrorCode('')
    clearError()

    if (activeStep === 'email') {
      const check = validateEmail(values.email)
      if (!check.isValid) {
        setStepError(check.error)
        emailRef.current?.focus()
        return
      }
      setActiveStep('password')
      return
    }

    if (activeStep === 'password') {
      const check = validatePassword(values.password)
      if (!check.isValid) {
        setStepError(check.error)
        passwordRef.current?.focus()
        return
      }
      setActiveStep('fullName')
      return
    }

    if (activeStep === 'fullName') {
      const check = validateFullName(values.fullName)
      if (!check.isValid) {
        setStepError(check.error)
        nameRef.current?.focus()
        return
      }
      setActiveStep('phone')
      return
    }

    if (activeStep === 'phone') {
      const check = normalizePhoneNumber(values.phone)
      if (!check.isValid) {
        setStepError(check.error)
        phoneRef.current?.focus()
        return
      }
      if (!isSubmitting) {
        submitSignup(values)
      }
    }
  }

  const stepIndex = ['email', 'password', 'fullName', 'phone'].indexOf(activeStep)
  const copy = STEP_COPY[activeStep]
  const activeError = stepError || errorMessage
  const passwordValidation = validatePassword(values.password)

  const completedChips = []
  if (stepIndex > 0 && values.email) {
    completedChips.push({ step: 'email', label: 'Email', value: values.email })
  }
  if (stepIndex > 1 && values.password) {
    completedChips.push({ step: 'password', label: 'Password', value: '••••••••' })
  }
  if (stepIndex > 2 && values.fullName) {
    completedChips.push({ step: 'fullName', label: 'Name', value: values.fullName })
  }

  return (
    <div className="min-h-dvh bg-surface text-ink">
      {/* Mobile layout (< lg) — full-bleed responsive editorial hero dissolving smoothly into white */}
      <div className="mx-auto flex h-dvh max-h-dvh w-full max-w-app flex-col overflow-hidden bg-surface lg:hidden">
        <div className="relative min-h-[52dvh] flex-1 w-full overflow-hidden bg-sunken">
          <img
            src={campusHero}
            width={960}
            height={720}
            decoding="async"
            fetchPriority="high"
            alt="A campus student runner handing a parcel to another student on sunlit university steps"
            className="absolute inset-0 h-full w-full object-cover object-[center_26%]"
          />

          <div
            aria-hidden="true"
            className="bg-scrim-top pointer-events-none absolute inset-x-0 top-0 h-[120px]"
          />

          {/* Deep multi-stop waterfall dissolve so no square bottom edge ever shows */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-[44%]"
            style={{
              background:
                'linear-gradient(to bottom, rgba(255,255,255,0) 0%, rgba(255,255,255,0.14) 32%, rgba(255,255,255,0.62) 68%, rgba(255,255,255,0.94) 88%, #ffffff 100%)',
            }}
          />

          <div className="absolute inset-x-0 top-0 px-6 pt-5">
            <LogoWordmark tone="light" size="hero" />
          </div>
        </div>

        <main className="relative z-10 -mt-8 shrink-0 bg-transparent px-6 pt-2 pb-[calc(var(--space-5)+env(safe-area-inset-bottom))] text-center">
          <h1 className="font-bricolage text-[38px] leading-[42px] font-extrabold tracking-[-1.2px] text-ink">
            Run <span className="text-primary-link">errands</span>.
            <br />
            At a tap.
          </h1>

          <p className="mx-auto mt-2.5 max-w-[280px] text-small leading-[21px] text-muted">
            Get things done on campus, or earn by running errands for other students.
          </p>

          <div className="mt-6">
            <Button
              variant="primary"
              to={ROUTES.SIGNUP_EMAIL}
              className="relative h-[52px] rounded-md px-12"
            >
              <span>Continue</span>
              <span className="absolute right-4 flex items-center" aria-hidden="true">
                <Icon icon={ArrowRight} size={20} strokeWidth={2} />
              </span>
            </Button>
          </div>

          <p className="mt-2 flex flex-wrap items-center justify-center gap-1 text-small text-muted">
            <span>Already have an account?</span>
            <Link
              to={ROUTES.LOGIN}
              className="inline-flex min-h-tap items-center px-1 font-bold text-ink underline"
            >
              Log in
            </Link>
          </p>
        </main>
      </div>

      {/* Desktop layout (lg+) — minimalist split with progressive inline fade signup */}
      <div className="mx-auto hidden min-h-dvh w-full max-w-[1320px] flex-col gap-6 px-10 py-7 lg:flex xl:px-14">
        {/* Minimal top-left brand mark only (no navbar) */}
        <header className="flex h-[32px] shrink-0 items-center">
          <span className="inline-flex items-center gap-2">
            <img
              src="/favicon.svg?v=2"
              width={28}
              height={28}
              alt=""
              className="h-7 w-7 shrink-0 rounded-[8px]"
            />
            <span className="font-bricolage text-[20px] leading-none font-extrabold tracking-[-0.8px] text-ink">
              Runr
            </span>
          </span>
        </header>

        {/* Main 2-column split */}
        <main className="my-auto grid h-[540px] max-h-[calc(100dvh-112px)] grid-cols-[minmax(0,44%)_1fr] items-center gap-10 xl:gap-14">
          {/* Left progressive inline signup column */}
          <section className="mx-auto w-full max-w-[372px] py-2">
            {/* Clean, concise headline with normal body subtitle */}
            <div key={`heading-${activeStep}`} className="runr-pop-in">
              {stepIndex > 0 && (
                <div className="mb-3 flex items-center gap-2.5">
                  <button
                    type="button"
                    aria-label="Go back to previous step"
                    onClick={() => {
                      const prev = ['email', 'password', 'fullName', 'phone'][stepIndex - 1]
                      if (prev) jumpToStep(prev)
                    }}
                    className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-line bg-surface text-ink transition-colors hover:border-ink/40 hover:bg-bg focus-visible:outline-2 focus-visible:outline-primary-link"
                  >
                    <Icon icon={ChevronLeft} size={17} strokeWidth={2.2} />
                  </button>
                  <p className="text-[11px] font-bold tracking-[0.12em] uppercase text-primary-link">
                    Step {stepIndex + 1} of 4
                  </p>
                </div>
              )}
              <h1 className="font-bricolage text-[32px] leading-[38px] font-extrabold tracking-[-0.9px] text-ink xl:text-[36px] xl:leading-[42px]">
                {copy.prefix}
                <span className="text-primary-link">{copy.highlight}</span>
                {copy.suffix}
              </h1>
              {copy.subtitle && (
                <p className="mt-1.5 text-[15px] leading-[22px] font-medium text-muted">
                  {copy.subtitle}
                </p>
              )}
            </div>

            <div className="mt-6 space-y-4">
              {/* Show Log in + "or" only on the initial email step */}
              {activeStep === 'email' && (
                <div className="runr-pop-in space-y-4">
                  <Link
                    to={ROUTES.LOGIN}
                    className="flex h-[44px] w-full items-center justify-center rounded-pill border border-line bg-surface px-4 text-[14px] font-bold text-ink transition-all duration-150 hover:border-ink/40 hover:bg-bg motion-safe:active:scale-[0.985] focus-visible:outline-2 focus-visible:outline-primary-link"
                  >
                    Log in to your account
                  </Link>

                  <div className="flex items-center gap-3 text-[12px] font-medium text-muted/75">
                    <span className="h-px flex-1 bg-line/70" />
                    <span>or</span>
                    <span className="h-px flex-1 bg-line/70" />
                  </div>
                </div>
              )}

              {/* Compact editable chips for already-completed fields */}
              {completedChips.length > 0 && (
                <div className="space-y-1.5" aria-label="Completed details">
                  {completedChips.map((chip) => (
                    <button
                      key={chip.step}
                      type="button"
                      onClick={() => jumpToStep(chip.step)}
                      className="runr-pop-in flex w-full items-center justify-between gap-3 rounded-[12px] border border-line/80 bg-bg/70 px-3.5 py-2 text-left text-[12.5px] transition-colors hover:border-primary-link hover:bg-tint-green/50 focus-visible:outline-2 focus-visible:outline-primary-link"
                    >
                      <span className="flex min-w-0 items-center gap-2">
                        <span className="flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-primary-tint text-primary-link">
                          <Icon icon={Check} size={11} strokeWidth={2.6} />
                        </span>
                        <span className="shrink-0 font-medium text-muted">{chip.label}</span>
                        <span className="truncate font-bold text-ink">{chip.value}</span>
                      </span>
                      <span className="shrink-0 text-[11px] font-bold text-primary-link">Edit</span>
                    </button>
                  ))}
                </div>
              )}

              {/* Active highlighted field with smooth fade transition */}
              <form
                key={`form-${activeStep}`}
                onSubmit={handleStepSubmit}
                noValidate
                className="runr-pop-in space-y-3"
              >
                {activeStep === 'email' && (
                  <div>
                    <label htmlFor="desktop-intro-email" className="sr-only">
                      Email address
                    </label>
                    <input
                      ref={emailRef}
                      id="desktop-intro-email"
                      type="email"
                      autoComplete="email"
                      value={values.email}
                      onChange={(event) => {
                        setField('email', event.target.value)
                        if (stepError) setStepError('')
                      }}
                      placeholder="you@university.edu.ng"
                      className={`h-[44px] w-full rounded-pill border bg-surface px-4 text-[14px] font-medium text-ink placeholder:text-muted/70 transition-all focus:outline-none ${
                        activeError
                          ? 'border-problem ring-2 ring-problem/20'
                          : 'border-ink/30 focus:border-primary-link focus:ring-2 focus:ring-primary/25'
                      }`}
                    />
                  </div>
                )}

                {activeStep === 'password' && (
                  <div>
                    <label
                      htmlFor="desktop-intro-password"
                      className="mb-1.5 block text-[12px] font-bold text-primary-link"
                    >
                      Password (8–128 characters)
                    </label>
                    <div className="relative">
                      <input
                        ref={passwordRef}
                        id="desktop-intro-password"
                        type={showPassword ? 'text' : 'password'}
                        maxLength={128}
                        autoComplete="new-password"
                        value={values.password}
                        onChange={(event) => {
                          setField('password', event.target.value)
                          if (stepError) setStepError('')
                        }}
                        placeholder="Create a strong password"
                        className={`h-[46px] w-full rounded-pill border bg-surface pr-11 pl-4 text-[14px] font-medium text-ink placeholder:text-muted/70 transition-all focus:outline-none ${
                          activeError
                            ? 'border-problem ring-2 ring-problem/20'
                            : 'border-primary-link ring-2 ring-primary/20'
                        }`}
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword((prev) => !prev)}
                        aria-label={showPassword ? 'Hide password' : 'Show password'}
                        className="absolute top-1/2 right-3 -translate-y-1/2 rounded-full p-1.5 text-muted hover:text-ink"
                      >
                        <Icon icon={showPassword ? EyeOff : Eye} size={16} />
                      </button>
                    </div>
                    <div className="mt-2.5 px-1">
                      <PasswordRules
                        hasMinLength={passwordValidation.hasMinLength}
                        hasMaxLength={passwordValidation.hasMaxLength}
                        hasLetterAndNumber={passwordValidation.hasLetterAndNumber}
                      />
                    </div>
                  </div>
                )}

                {activeStep === 'fullName' && (
                  <div>
                    <label
                      htmlFor="desktop-intro-name"
                      className="mb-1.5 block text-[12px] font-bold text-primary-link"
                    >
                      Full name
                    </label>
                    <input
                      ref={nameRef}
                      id="desktop-intro-name"
                      type="text"
                      autoComplete="name"
                      value={values.fullName}
                      onChange={(event) => {
                        setField('fullName', event.target.value)
                        if (stepError) setStepError('')
                      }}
                      placeholder="e.g. Ayo Adeyemi"
                      className={`h-[46px] w-full rounded-pill border bg-surface px-4 text-[14px] font-medium text-ink placeholder:text-muted/70 transition-all focus:outline-none ${
                        activeError
                          ? 'border-problem ring-2 ring-problem/20'
                          : 'border-primary-link ring-2 ring-primary/20'
                      }`}
                    />
                  </div>
                )}

                {activeStep === 'phone' && (
                  <div>
                    <label
                      htmlFor="desktop-intro-phone"
                      className="mb-1.5 block text-[12px] font-bold text-primary-link"
                    >
                      Phone number
                    </label>
                    <div
                      className={`flex h-[46px] items-center rounded-pill border bg-surface px-4 transition-all ${
                        activeError
                          ? 'border-problem ring-2 ring-problem/20'
                          : 'border-primary-link ring-2 ring-primary/20'
                      }`}
                    >
                      <input
                        ref={phoneRef}
                        id="desktop-intro-phone"
                        type="tel"
                        inputMode="tel"
                        autoComplete="tel"
                        value={values.phone}
                        onChange={(event) => {
                          setField('phone', event.target.value)
                          if (stepError) setStepError('')
                          clearError()
                        }}
                        placeholder="+234 803 123 4567"
                        className="font-numbers h-full w-full bg-transparent text-[14px] font-medium text-ink placeholder:text-muted/70 focus:outline-none"
                      />
                    </div>
                  </div>
                )}

                {activeError && (
                  <p role="alert" className="px-3 text-[12px] font-medium text-problem">
                    {activeError}{' '}
                    {['EMAIL_TAKEN', 'CONFLICT'].includes(stepErrorCode) && (
                      <Link to={ROUTES.LOGIN} className="font-bold text-primary-link underline">
                        Log in instead
                      </Link>
                    )}
                  </p>
                )}

                {copy.helper && !activeError && (
                  <p className="px-3 text-[12px] leading-[17px] font-medium text-muted">
                    {copy.helper}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className={`flex h-[45px] w-full cursor-pointer items-center justify-center gap-2 rounded-pill px-4 text-[14px] font-bold transition-all duration-150 motion-safe:active:scale-[0.985] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-link ${
                    activeStep === 'phone'
                      ? 'bg-primary text-on-primary hover:bg-primary-pressed'
                      : 'bg-[#042312] text-white hover:bg-[#0d3520]'
                  }`}
                >
                  {isSubmitting ? (
                    <>
                      <Icon icon={Loader2} size={16} className="motion-safe:animate-spin" />
                      <span>Creating account…</span>
                    </>
                  ) : activeStep === 'email' ? (
                    <span>Continue with email</span>
                  ) : activeStep === 'phone' ? (
                    <span>Create account</span>
                  ) : (
                    <>
                      <span>Continue</span>
                      <Icon icon={ArrowRight} size={16} />
                    </>
                  )}
                </button>
              </form>

              {activeStep === 'email' && (
                <div className="pt-1 text-[12px] leading-[18px] text-muted/80">
                  <p>
                    Want to look around first?{' '}
                    <Link
                      to={ROUTES.GUEST_PREVIEW}
                      className="font-bold text-ink underline decoration-from-font hover:text-primary-link"
                    >
                      Explore as guest
                    </Link>
                  </p>
                </div>
              )}
            </div>
          </section>

          {/* Right dark showcase frame */}
          <DesktopShowcasePanel />
        </main>

        <div className="h-[12px] shrink-0" aria-hidden="true" />
      </div>
    </div>
  )
}

export default IntroPage
