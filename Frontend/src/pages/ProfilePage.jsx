import { useState } from 'react'
import { ArrowLeft, Smile } from 'lucide-react'
import { Link } from 'react-router-dom'
import AppLayout from '../components/ui/AppLayout.jsx'
import Avatar from '../components/ui/Avatar.jsx'
import Icon from '../components/ui/Icon.jsx'
import { getCurrentSessionUser } from '../api/authApi.js'
import { ROUTES } from '../routes.js'
import { getFirstName } from '../utils/getFirstName.js'
import { hasToken } from '../utils/authToken.js'

function ProfilePage() {
  if (!hasToken()) return <GuestProfilePage />
  return <SignedInProfilePage />
}

function GuestProfilePage() {
  return (
    <AppLayout hideNav className="bg-surface">
      <div className="flex min-h-[calc(100dvh-24px)] flex-col items-center pb-4 pt-2 text-center">
        <header className="relative flex min-h-tap items-center justify-center"><Link to={ROUTES.HOME} aria-label="Back to Market" className="absolute left-0 inline-flex min-h-tap min-w-tap items-center text-ink"><Icon icon={ArrowLeft} /></Link><h1 className="text-heading font-bold text-ink">Profile</h1></header>
        <div className="my-auto flex flex-col items-center">
          <div className="flex h-40 w-40 items-center justify-center rounded-pill bg-primary-tint text-primary">
            <Icon icon={Smile} className="h-24 w-24" />
          </div>
          <h2 className="mt-10 text-[2.5rem] font-extrabold leading-tight text-ink">You’re a guest.</h2>
          <p className="mt-4 text-title leading-8 text-muted">Look around as long as you like. Log in when you’re ready to request or run an errand.</p>
        </div>
        <Link to={ROUTES.LOGIN} className="inline-flex min-h-[56px] w-full items-center justify-center rounded-md bg-primary px-4 text-heading font-bold text-on-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-link">Log in</Link>
      </div>
    </AppLayout>
  )
}

function SignedInProfilePage() {
  const user = getCurrentSessionUser() || {}
  const [mode, setMode] = useState(() => {
    try {
      return window.localStorage.getItem('runr_preview_mode') || user.current_mode || 'REQUESTING'
    } catch {
      return user.current_mode || 'REQUESTING'
    }
  })
  const isRunning = mode === 'RUNNING'
  const firstName = getFirstName(user.full_name, 'Comrade')
  const maskedPhone = typeof user.phone === 'string' && user.phone.length >= 4
    ? `${user.phone.slice(0, 4)} ••• ••• ${user.phone.slice(-4)}`
    : 'Not added'
  const maskedAccount = user.payout_account?.account_number_masked || 'Not added'

  function handleModeChange(nextMode) {
    setMode(nextMode)
    try { window.localStorage.setItem('runr_preview_mode', nextMode) } catch { /* local preview preference only */ }
    window.dispatchEvent(new Event('runr-mode-change'))
  }

  return (
    <AppLayout hideNav className="bg-surface">
      <div className="flex min-h-[calc(100dvh-24px)] flex-col pb-4">
        <header className="relative flex min-h-tap items-center justify-center"><Link to={ROUTES.HOME} aria-label="Back to Market" className="absolute left-0 inline-flex min-h-tap min-w-tap items-center text-ink"><Icon icon={ArrowLeft} /></Link><h1 className="text-heading font-bold text-ink">Profile</h1></header>
        <div className="mt-10 flex items-center gap-4">
          <Avatar name={user.full_name} size="lg" alt={`Profile for ${firstName}`} className="h-24 w-24" />
          <div className="min-w-0">
            <h2 className="break-words text-title font-extrabold text-ink">Comrade {firstName}</h2>
            {user.is_verified_student && <p className="mt-1 text-body text-primary-link">Verified student</p>}
          </div>
        </div>

        <section className="mt-8" aria-labelledby="mode-heading">
          <h3 id="mode-heading" className="mb-3 text-title font-bold text-ink">How you use Runr</h3>
          <div className="grid grid-cols-2 gap-2 rounded-lg border border-line bg-bg p-1">
            {['REQUESTING', 'RUNNING'].map((item) => (
              <button key={item} type="button" aria-pressed={mode === item} onClick={() => handleModeChange(item)} className={`min-h-14 rounded-md px-2 text-heading font-bold focus-visible:outline-2 focus-visible:outline-primary ${mode === item ? 'bg-on-primary text-on-inverse' : 'text-muted hover:bg-primary-tint'}`}>
                {item === 'REQUESTING' ? 'Requesting' : 'Running'}
              </button>
            ))}
          </div>
          <div className="mt-3 rounded-lg bg-primary-tint p-4">
            <h4 className="text-heading font-bold text-ink">{isRunning ? 'Earn by running errands' : 'Get an errand done'}</h4>
            <p className="mt-2 text-body leading-6 text-muted">{isRunning ? 'Browse open campus errands, pick one to run, and get paid after it’s confirmed.' : 'Post a campus errand. Your payment is held until you confirm it’s done.'}</p>
          </div>
        </section>

        <section className="mt-7" aria-labelledby="account-heading">
          <h3 id="account-heading" className="text-title font-bold text-ink">Account</h3>
          <dl className="mt-2 divide-y divide-line">
            <div className="flex min-h-14 items-center justify-between gap-4"><dt className="text-body font-bold text-ink">Email</dt><dd className="break-all text-right text-body text-muted">{user.email || 'Not added'}</dd></div>
            <div className="flex min-h-14 items-center justify-between gap-4"><dt className="text-body font-bold text-ink">Phone</dt><dd className="text-right text-body text-muted">{maskedPhone}</dd></div>
            <div className="flex min-h-14 items-center justify-between gap-4"><dt className="text-body font-bold text-ink">Payout account</dt><dd className="text-right text-body text-muted">{maskedAccount}</dd></div>
          </dl>
        </section>
        <p className="mt-auto pt-8 text-center text-body text-muted">You can switch modes anytime.</p>
      </div>
    </AppLayout>
  )
}

export default ProfilePage
