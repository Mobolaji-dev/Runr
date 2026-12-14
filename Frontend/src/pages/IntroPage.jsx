import { ArrowRight } from 'lucide-react'
import { Link, Navigate } from 'react-router-dom'
import campusHero from '../assets/images/campus-hero.jpg'
import Button from '../components/ui/Button.jsx'
import Icon from '../components/ui/Icon.jsx'
import LogoWordmark from '../components/ui/LogoWordmark.jsx'
import { ROUTES } from '../routes.js'
import { hasToken } from '../utils/authToken.js'

/**
 * Intro landing screen matching Figma node 4:2 ("Runr intro").
 * Redirects authenticated users straight to HOME.
 */
function IntroPage() {
  if (hasToken()) {
    return <Navigate to={ROUTES.HOME} replace />
  }

  return (
    <div className="min-h-dvh bg-surface text-ink lg:bg-[#f8faf6]">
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

      {/* Desktop layout (lg+) — proportional adaptation of Figma node 39:2 ("Runr intro · Desktop") */}
      <div className="mx-auto hidden min-h-dvh w-full max-w-[1160px] flex-col justify-center gap-4 px-8 py-5 lg:flex xl:px-10">
        <header className="flex h-[38px] shrink-0 items-center justify-between">
          <span className="font-bricolage text-[26px] leading-[30px] font-extrabold tracking-[-1px] text-ink">
            Runr
          </span>
          <p className="text-[13px] leading-[18px] font-medium text-[#40584a]">
            For students, by students
          </p>
        </header>

        <main className="grid h-[480px] shrink-0 grid-cols-[minmax(0,46%)_1fr] items-stretch gap-4">
          {/* Left welcome & account actions card */}
          <section className="flex flex-col justify-center gap-6 overflow-hidden rounded-[20px] bg-[#eaf4ea] px-8 py-7 xl:px-10">
            <div className="space-y-3.5">
              <div className="inline-flex items-center gap-2">
                <span aria-hidden="true" className="h-2 w-2 rounded-full bg-primary" />
                <span className="text-[11px] leading-[16px] font-bold tracking-[1.4px] uppercase text-primary-link">
                  Campus errands
                </span>
              </div>

              <h1 className="font-bricolage text-[46px] leading-[1.02] font-extrabold tracking-[-1.8px] text-ink xl:text-[54px] xl:tracking-[-2.2px]">
                Run <span className="text-primary-link">errands</span>.
                <br />
                At a tap.
              </h1>

              <p className="max-w-[340px] text-[15px] leading-[23px] font-medium text-muted">
                Get things done on campus, or earn by running errands for other students.
              </p>
            </div>

            <div className="w-full max-w-[300px] space-y-1.5">
              <Button
                variant="primary"
                to={ROUTES.SIGNUP_EMAIL}
                className="relative h-[48px] rounded-[12px] text-[15px]"
              >
                <span>Continue</span>
                <span className="absolute right-4 flex items-center" aria-hidden="true">
                  <Icon icon={ArrowRight} size={18} strokeWidth={2} />
                </span>
              </Button>

              <p className="flex h-[36px] items-center gap-1 text-[13px] leading-[18px] font-medium text-muted">
                <span>Already have an account?</span>
                <Link
                  to={ROUTES.LOGIN}
                  className="font-bold text-ink underline decoration-from-font hover:text-primary-link"
                >
                  Log in
                </Link>
              </p>
            </div>
          </section>

          {/* Right campus hero card */}
          <div className="relative h-full min-w-0 overflow-hidden rounded-[20px] bg-sunken">
            <img
              src={campusHero}
              width={780}
              height={1040}
              decoding="async"
              fetchPriority="high"
              alt="A student walking across campus carrying a parcel"
              className="absolute inset-0 h-full w-full object-cover object-[center_18%]"
            />

            <div className="runr-pop-in absolute bottom-4 left-4 rounded-[14px] bg-surface px-4 py-3 shadow-[0_8px_24px_rgba(11,22,17,0.12)]">
              <p className="text-[10px] leading-[14px] font-bold tracking-[1.2px] uppercase text-primary-link">
                Example errand
              </p>
              <p className="mt-0.5 text-[15px] leading-[20px] font-bold text-ink">
                Pick up a parcel
              </p>
              <p className="mt-0.5 text-[11.5px] leading-[16px] font-medium text-[#40584a]">
                From the pickup point to your hall.
              </p>
            </div>
          </div>
        </main>

        {/* Bottom dark emerald "Ways to use Runr" strip */}
        <footer className="flex min-h-[82px] shrink-0 items-center gap-6 rounded-[18px] bg-[#123322] px-6 py-3.5">
          <div className="w-[180px] shrink-0 xl:w-[200px]">
            <p className="text-[10px] leading-[14px] font-bold tracking-[1.2px] uppercase text-[#aedec1]">
              Runr, two ways
            </p>
            <p className="font-bricolage mt-0.5 text-[20px] leading-[24px] font-extrabold tracking-[-0.4px] text-white">
              How it works
            </p>
          </div>

          <div aria-hidden="true" className="h-10 w-px shrink-0 bg-[#43634f]" />

          <div className="flex min-w-0 flex-1 items-center gap-3.5">
            <span className="font-numbers flex h-[30px] w-[30px] shrink-0 items-center justify-center rounded-full bg-[#244b34] text-[11px] font-bold tracking-[0.3px] text-[#c9f3d2]">
              01
            </span>
            <div className="min-w-0">
              <p className="text-[14.5px] leading-[20px] font-bold text-white">Request an errand</p>
              <p className="mt-0.5 text-[12.5px] leading-[18px] font-medium text-[#ccded1]">
                Get a pickup or drop-off handled.
              </p>
            </div>
          </div>

          <div aria-hidden="true" className="h-10 w-px shrink-0 bg-[#43634f]" />

          <div className="flex min-w-0 flex-1 items-center gap-3.5">
            <span className="font-numbers flex h-[30px] w-[30px] shrink-0 items-center justify-center rounded-full bg-[#244b34] text-[11px] font-bold tracking-[0.3px] text-[#c9f3d2]">
              02
            </span>
            <div className="min-w-0">
              <p className="text-[14.5px] leading-[20px] font-bold text-white">Run an errand</p>
              <p className="mt-0.5 text-[12.5px] leading-[18px] font-medium text-[#ccded1]">
                Earn by helping another student.
              </p>
            </div>
          </div>
        </footer>
      </div>
    </div>
  )
}

export default IntroPage
