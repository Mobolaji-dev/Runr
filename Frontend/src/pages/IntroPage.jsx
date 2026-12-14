import { useState } from 'react'
import { ArrowRight, Lock, ShieldCheck, Star } from 'lucide-react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import campusHero from '../assets/images/campus-hero.jpg'
import Avatar from '../components/ui/Avatar.jsx'
import Button from '../components/ui/Button.jsx'
import Icon from '../components/ui/Icon.jsx'
import LogoWordmark from '../components/ui/LogoWordmark.jsx'
import { useSignupFlow } from '../hooks/useSignupFlow.js'
import { ROUTES } from '../routes.js'
import { hasToken } from '../utils/authToken.js'
import { validateEmail } from '../utils/validateEmail.js'

/**
 * Intro landing screen:
 * - Mobile (< lg): matches Figma node 4:2 ("Runr intro").
 * - Desktop (lg+): clean minimalist 2-column split (no top navbar) with quick email start
 *   on the left and a dark angled Runr app showcase frame on the right.
 */
function IntroPage() {
  const navigate = useNavigate()
  const { setField } = useSignupFlow()
  const [desktopEmail, setDesktopEmail] = useState('')
  const [emailError, setEmailError] = useState('')

  if (hasToken()) {
    return <Navigate to={ROUTES.HOME} replace />
  }

  function handleDesktopEmailSubmit(event) {
    event.preventDefault()
    const trimmed = desktopEmail.trim()
    if (!trimmed) {
      navigate(ROUTES.SIGNUP_EMAIL)
      return
    }
    const validation = validateEmail(trimmed)
    if (!validation.isValid) {
      setEmailError(validation.error)
      return
    }
    setField('email', trimmed)
    navigate(ROUTES.SIGNUP_PASSWORD)
  }

  return (
    <div className="min-h-dvh bg-surface text-ink">
      {/* Mobile layout (< lg) — matches Figma node 4:2 ("Runr intro") */}
      <div className="mx-auto flex min-h-dvh w-full max-w-app flex-col bg-surface lg:hidden">
        <div className="relative min-h-[58dvh] flex-1 overflow-hidden bg-sunken">
          <img
            src={campusHero}
            width={780}
            height={1040}
            decoding="async"
            fetchPriority="high"
            alt="A student walking across campus carrying a parcel"
            className="h-full w-full object-cover object-top"
          />

          <div
            aria-hidden="true"
            className="bg-scrim-top pointer-events-none absolute inset-x-0 top-0 h-[172px]"
          />

          <div className="absolute inset-x-0 top-0 px-6 pt-6">
            <LogoWordmark tone="light" size="hero" />
          </div>
        </div>

        <main className="bg-surface px-6 pt-7 pb-[calc(var(--space-6)+env(safe-area-inset-bottom))] text-center">
          <h1 className="font-body text-hero text-ink">
            Run <span className="text-primary-link">errands</span>.
            <br />
            At a tap.
          </h1>

          <p className="mx-auto mt-3 max-w-[280px] text-small leading-[21px] text-muted">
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

      {/* Desktop layout (lg+) — minimalist Sana-inspired split (no navbar) */}
      <div className="mx-auto hidden min-h-dvh w-full max-w-[1320px] flex-col justify-between px-10 py-7 lg:flex xl:px-14">
        {/* Minimal top-left brand mark only (no navbar) */}
        <header className="flex h-[32px] shrink-0 items-center">
          <span className="inline-flex items-center gap-2">
            <span className="flex h-7 w-7 items-center justify-center rounded-[8px] bg-[#042312] text-[13px] font-extrabold text-primary-bright">
              R
            </span>
            <span className="font-bricolage text-[20px] leading-none font-extrabold tracking-[-0.8px] text-ink">
              Runr
            </span>
          </span>
        </header>

        {/* Main 2-column split */}
        <main className="my-auto grid h-[560px] max-h-[calc(100dvh-100px)] grid-cols-[minmax(0,44%)_1fr] items-center gap-10 xl:gap-14">
          {/* Left minimalist auth entry column */}
          <section className="mx-auto w-full max-w-[360px]">
            <h1 className="font-bricolage text-[32px] leading-[38px] font-extrabold tracking-[-1px] text-ink xl:text-[36px] xl:leading-[42px]">
              Welcome to Runr
              <span className="block font-bold text-muted/65">
                Campus errands, escrow-backed
              </span>
            </h1>

            <div className="mt-7 space-y-4">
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

              <form onSubmit={handleDesktopEmailSubmit} noValidate className="space-y-2.5">
                <div>
                  <label htmlFor="desktop-intro-email" className="sr-only">
                    Email address
                  </label>
                  <input
                    id="desktop-intro-email"
                    type="email"
                    value={desktopEmail}
                    onChange={(event) => {
                      setDesktopEmail(event.target.value)
                      if (emailError) setEmailError('')
                    }}
                    placeholder="you@university.edu.ng"
                    className={`h-[44px] w-full rounded-pill border bg-surface px-4 text-[14px] font-medium text-ink placeholder:text-muted/70 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-link ${
                      emailError ? 'border-problem' : 'border-ink/30 focus:border-ink'
                    }`}
                  />
                  {emailError && (
                    <p role="alert" className="mt-1.5 px-3 text-[12px] font-medium text-problem">
                      {emailError}
                    </p>
                  )}
                </div>

                <button
                  type="submit"
                  className="flex h-[44px] w-full cursor-pointer items-center justify-center rounded-pill bg-[#042312] px-4 text-[14px] font-bold text-white transition-all duration-150 hover:bg-[#0d3520] motion-safe:active:scale-[0.985] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-link"
                >
                  Continue with email
                </button>
              </form>

              <p className="pt-1 text-[12px] leading-[18px] text-muted/80">
                Want to look around first?{' '}
                <Link
                  to={ROUTES.GUEST_PREVIEW}
                  className="font-bold text-ink underline decoration-from-font hover:text-primary-link"
                >
                  Explore campus errands as guest
                </Link>
              </p>
            </div>
          </section>

          {/* Right dark showcase frame with angled live Runr app preview */}
          <div className="relative h-full min-w-0 overflow-hidden rounded-[22px] bg-[#0b1510] shadow-[0_24px_60px_rgba(4,35,18,0.16)]">
            {/* Subtle radial emerald highlight inside the dark frame */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-20 -right-16 h-[320px] w-[320px] rounded-full bg-primary/15 blur-3xl"
            />

            {/* Angled laptop/app window frame */}
            <div className="absolute top-[36px] right-[-36px] bottom-[-28px] left-[42px] overflow-hidden rounded-tl-[18px] border border-white/12 bg-[#101c16] shadow-2xl [transform:perspective(1200px)_rotateY(-9deg)_rotateX(3deg)]">
              {/* Mock app top window bar */}
              <div className="flex h-9 items-center justify-between border-b border-white/8 bg-[#0c1611] px-4">
                <div className="flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-full bg-white/15" />
                  <span className="h-2.5 w-2.5 rounded-full bg-white/15" />
                  <span className="h-2.5 w-2.5 rounded-full bg-white/15" />
                </div>
                <span className="text-[10.5px] font-medium text-white/45">
                  runr · campus workspace
                </span>
                <span className="w-10" />
              </div>

              {/* Mock app interior: mini sidebar + dark dashboard cards */}
              <div className="grid h-[calc(100%-36px)] grid-cols-[132px_1fr]">
                {/* Mini sidebar */}
                <div className="border-r border-white/8 bg-[#0c1711] p-3 text-[11px]">
                  <p className="font-bricolage px-2 text-[15px] font-extrabold text-white">Runr</p>
                  <div className="mt-4 space-y-1 text-white/55">
                    <div className="rounded-[7px] bg-[#1a3425] px-2.5 py-1.5 font-bold text-primary-bright">
                      Market
                    </div>
                    <div className="px-2.5 py-1.5">Browse</div>
                    <div className="px-2.5 py-1.5">My errands</div>
                    <div className="px-2.5 py-1.5">Payouts</div>
                  </div>
                  <div className="mt-6 border-t border-white/8 pt-3 text-[10px] text-white/45">
                    <p className="px-2 font-bold uppercase tracking-wider text-white/35">Status</p>
                    <div className="mt-2 flex items-center gap-1.5 px-2 text-primary-bright">
                      <span className="h-1.5 w-1.5 rounded-full bg-primary" />
                      <span>Escrow active</span>
                    </div>
                  </div>
                </div>

                {/* Main preview cards */}
                <div className="p-6">
                  <p className="font-bricolage text-[20px] leading-[24px] font-bold text-white">
                    Welcome, Comrade
                  </p>
                  <p className="mt-0.5 text-[13px] font-medium text-white/45">
                    What do you need handled on campus today?
                  </p>

                  <div className="mt-5 grid grid-cols-3 gap-3.5">
                    {/* Card 1: Campus parcel photo card */}
                    <div className="flex flex-col justify-between rounded-[14px] border border-white/10 bg-[#182920] p-3">
                      <p className="text-[11px] leading-[15px] font-bold text-white">
                        Pick up a parcel from Main Gate
                      </p>
                      <div className="relative my-3 h-[118px] overflow-hidden rounded-[10px]">
                        <img
                          src={campusHero}
                          width={780}
                          height={1040}
                          decoding="async"
                          alt=""
                          className="absolute inset-0 h-full w-full object-cover object-top"
                        />
                      </div>
                      <div className="flex items-center justify-between text-[10.5px]">
                        <span className="font-numbers font-bold text-primary-bright">₦2,000</span>
                        <span className="text-white/50">Moremi Hall</span>
                      </div>
                    </div>

                    {/* Card 2: Emerald escrow card */}
                    <div className="flex flex-col justify-between rounded-[14px] border border-primary/30 bg-[#132b1e] p-3">
                      <p className="text-[11px] leading-[15px] font-bold text-white">
                        Protected by Novac escrow
                      </p>
                      <div className="my-3 flex h-[118px] flex-col justify-between rounded-[10px] bg-primary p-3 text-on-primary">
                        <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-on-primary/15">
                          <Icon icon={Lock} size={13} strokeWidth={2.4} />
                        </span>
                        <div>
                          <p className="font-numbers text-[18px] leading-none font-extrabold">
                            ₦2,500
                          </p>
                          <p className="mt-1 text-[9.5px] leading-[12px] font-bold opacity-80">
                            Held until both parties confirm
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-1 text-[10.5px] font-medium text-primary-bright">
                        <Icon icon={ShieldCheck} size={12} />
                        <span>Zero blind pay</span>
                      </div>
                    </div>

                    {/* Card 3: Verified runner card */}
                    <div className="flex flex-col justify-between rounded-[14px] border border-white/10 bg-[#17211d] p-3">
                      <p className="text-[11px] leading-[15px] font-bold text-white">
                        Verified runners near you
                      </p>
                      <div className="my-3 flex h-[118px] flex-col items-center justify-center gap-2 rounded-[10px] bg-white/5 p-2 text-center">
                        <Avatar name="Amara O." size="md" className="h-12 w-12" alt="" />
                        <div>
                          <p className="text-[11.5px] font-bold text-white">Amara O.</p>
                          <p className="mt-0.5 inline-flex items-center gap-0.5 text-[10px] font-bold text-amber-300">
                            <Star size={10} className="fill-amber-400 text-amber-400" />
                            <span className="font-numbers">4.9</span>
                          </p>
                        </div>
                      </div>
                      <span className="text-[10.5px] text-white/50">0.4 km away</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </main>

        <div className="h-[12px] shrink-0" aria-hidden="true" />
      </div>
    </div>
  )
}

export default IntroPage
