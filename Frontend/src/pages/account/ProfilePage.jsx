import { useEffect, useState } from 'react'
import { ChevronLeft, ChevronRight, Pencil, Smile } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import AppLayout from '../../components/ui/AppLayout.jsx'
import Avatar from '../../components/ui/Avatar.jsx'
import Button from '../../components/ui/Button.jsx'
import Icon from '../../components/ui/Icon.jsx'
import { getCurrentSessionUser, getMe } from '../../api/authApi.js'
import { getSavedPayoutAccount } from '../../api/payoutApi.js'
import { ROUTES } from '../../routes.js'
import {
  getNamePartSuggestions,
  getShortDisplayName,
  saveDisplayName,
} from '../../utils/displayName.js'
import { hasToken, logout } from '../../utils/authToken.js'
import { getErrorMessage } from '../../utils/getErrorMessage.js'

function ProfilePage() {
  if (!hasToken()) return <GuestProfilePage />
  return <SignedInProfilePage />
}

/**
 * Guest profile matching Figma node 19:112 ("Runr · Guest profile").
 */
function GuestProfilePage() {
  return (
    <div className="min-h-dvh bg-surface text-ink">
      <div className="mx-auto flex min-h-dvh w-full max-w-app flex-col px-6 pt-4 pb-[calc(var(--space-6)+env(safe-area-inset-bottom))]">
        <header className="relative flex h-[56px] items-center justify-center">
          <Link
            to={ROUTES.GUEST_PREVIEW}
            aria-label="Back to guest preview"
            className="absolute left-0 inline-flex h-12 w-12 items-center justify-center rounded-sm text-ink hover:bg-bg"
          >
            <Icon icon={ChevronLeft} />
          </Link>
          <h1 className="text-body font-bold text-ink">Profile</h1>
        </header>

        <main className="flex flex-1 flex-col items-center px-1 pt-[72px] text-center">
          <div className="flex h-[112px] w-[112px] items-center justify-center rounded-pill bg-primary-tint text-primary">
            <Icon icon={Smile} size={56} strokeWidth={2} />
          </div>

          <h2 className="font-bricolage mt-6 text-[44px] leading-[48px] font-extrabold tracking-[-1.4px] text-ink">
            You’re a guest.
          </h2>
          <p className="mt-3 max-w-[330px] text-[15px] leading-[23px] font-medium text-muted">
            Look around as long as you like. Log in when you’re ready to request or run an errand.
          </p>
        </main>

        <div className="pt-6">
          <Link
            to={ROUTES.LOGIN}
            className="inline-flex h-[52px] w-full items-center justify-center rounded-md bg-primary px-4 text-body font-bold text-on-primary transition-colors hover:bg-primary-pressed focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-link"
          >
            Log in
          </Link>
        </div>
      </div>
    </div>
  )
}

/**
 * Signed-in profile matching Figma nodes 19:117 ("Profile · Requesting")
 * and 19:367 ("Profile · Running").
 */
function SignedInProfilePage() {
  const navigate = useNavigate()
  const [user, setUser] = useState(() => getCurrentSessionUser() || {})
  const [profileError, setProfileError] = useState('')
  const [mode, setMode] = useState(() => {
    try {
      return window.localStorage.getItem('runr_preview_mode') || user.current_mode || 'REQUESTING'
    } catch {
      return user.current_mode || 'REQUESTING'
    }
  })
  const [savedPayout, setSavedPayout] = useState(() => getSavedPayoutAccount())
  const [displayName, setDisplayName] = useState(() =>
    getShortDisplayName(user.full_name, 'Comrade'),
  )
  const [isEditingName, setIsEditingName] = useState(false)
  const [draftName, setDraftName] = useState('')

  useEffect(() => {
    const controller = new AbortController()
    getMe({ signal: controller.signal })
      .then((profile) => {
        setUser(profile)
        setDisplayName(getShortDisplayName(profile.full_name, 'Comrade'))
      })
      .catch((error) => {
        if (controller.signal.aborted) return
        if (error?.status === 401 || error?.code === 'UNAUTHENTICATED') {
          logout()
          navigate(ROUTES.LOGIN, { replace: true })
          return
        }
        setProfileError(getErrorMessage(error))
      })
    return () => controller.abort()
  }, [navigate])

  useEffect(() => {
    function syncPayout() {
      setSavedPayout(getSavedPayoutAccount())
    }
    function syncProfile() {
      setDisplayName(getShortDisplayName(user.full_name, 'Comrade'))
    }
    window.addEventListener('runr-payout-change', syncPayout)
    window.addEventListener('runr-profile-change', syncProfile)
    return () => {
      window.removeEventListener('runr-payout-change', syncPayout)
      window.removeEventListener('runr-profile-change', syncProfile)
    }
  }, [user.full_name])

  const isRunning = mode === 'RUNNING'
  const firstName = displayName
  const nameSuggestions = getNamePartSuggestions(user.full_name)

  function handleOpenNameEdit() {
    setDraftName(displayName)
    setIsEditingName(true)
  }

  function handleSaveDisplayName(event) {
    event.preventDefault()
    saveDisplayName(draftName)
    setDisplayName(getShortDisplayName(user.full_name, 'Comrade'))
    setIsEditingName(false)
  }
  const maskedPhone =
    typeof user.phone === 'string' && user.phone.length >= 4
      ? `${user.phone.slice(0, 4)} ••• ••• ${user.phone.slice(-4)}`
      : 'Not added'
  const rawMaskedAccount = savedPayout?.account_number_masked || ''
  const payoutSummary = savedPayout && rawMaskedAccount
    ? `${savedPayout.bank_name ? `${savedPayout.bank_name} · ` : ''}•••• ${rawMaskedAccount.slice(-4)}`
    : 'Not added'

  function handleModeChange(nextMode) {
    setMode(nextMode)
    try {
      window.localStorage.setItem('runr_preview_mode', nextMode)
    } catch {
      /* local preview preference only */
    }
    window.dispatchEvent(new Event('runr-mode-change'))
  }

  function handleSignOut() {
    logout()
    navigate(ROUTES.LOGIN, { replace: true })
  }

  return (
    <AppLayout hideNav className="px-0 pt-0 pb-0 lg:px-8 lg:pt-8 lg:pb-12">
      <div className="min-h-dvh bg-surface text-ink lg:min-h-0 lg:rounded-[22px] lg:border lg:border-line lg:shadow-[0_10px_30px_rgba(11,22,17,0.04)]">
        <div className="mx-auto flex min-h-dvh w-full max-w-app flex-col px-6 pt-4 pb-[calc(var(--space-6)+env(safe-area-inset-bottom))] lg:min-h-0 lg:max-w-none lg:px-8 lg:py-7">
          <header className="relative flex h-[56px] items-center justify-center lg:h-auto lg:justify-start">
            <Link
              to={ROUTES.HOME}
              aria-label="Back to Market"
              className="absolute left-0 inline-flex h-12 w-12 items-center justify-center rounded-sm text-ink hover:bg-bg lg:hidden"
            >
              <Icon icon={ChevronLeft} />
            </Link>
            <h1 className="text-body font-bold text-ink lg:font-bricolage lg:text-[26px] lg:leading-[30px] lg:font-extrabold lg:tracking-[-0.8px]">
              Profile
            </h1>
          </header>

        <main className="flex flex-1 flex-col pt-6">
          {profileError && <p role="alert" className="mb-4 rounded-md bg-problem-tint p-3 text-small text-ink">{profileError}</p>}
          <div className="flex items-center gap-4">
            <Avatar
              name={user.full_name}
              size="lg"
              alt={`Profile for ${firstName}`}
              className="h-20 w-20 bg-primary-tint"
            />
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2">
                <h2 className="font-bricolage break-words text-[30px] leading-[34px] font-extrabold tracking-[-0.8px] text-ink">
                  Comrade {firstName}
                </h2>
                {!isEditingName && (
                  <button
                    type="button"
                    onClick={handleOpenNameEdit}
                    aria-label="Edit dashboard display name"
                    className="inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full bg-bg text-muted transition-colors hover:bg-primary-tint hover:text-primary-link focus-visible:outline-2 focus-visible:outline-primary-link"
                  >
                    <Icon icon={Pencil} size={14} strokeWidth={2.2} />
                  </button>
                )}
              </div>
              {user.is_verified_student && (
                <p className="mt-1 text-[13px] leading-[18px] font-medium text-primary-link">
                  Verified student
                </p>
              )}
            </div>
          </div>

          {isEditingName && (
            <form
              onSubmit={handleSaveDisplayName}
              className="runr-pop-in mt-4 space-y-3 rounded-[16px] border border-line bg-bg p-3.5"
            >
              <div className="flex items-center justify-between gap-2">
                <label htmlFor="profile-display-name" className="text-[12.5px] font-bold text-ink">
                  Dashboard display name
                </label>
                <span className="font-numbers text-[11px] font-medium text-muted">
                  {draftName.trim().length}/14
                </span>
              </div>
              <input
                id="profile-display-name"
                type="text"
                maxLength={14}
                value={draftName}
                onChange={(event) => setDraftName(event.target.value)}
                placeholder="Short name (e.g. Chidi)"
                className="h-11 w-full rounded-[10px] border border-line bg-surface px-3 text-[16px] font-bold text-ink focus:border-primary-link focus:outline-none lg:text-[14px]"
              />
              {nameSuggestions.length > 1 && (
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="text-[11px] font-medium text-muted">Pick from your name:</span>
                  {nameSuggestions.map((part) => (
                    <button
                      key={part}
                      type="button"
                      onClick={() => setDraftName(part.slice(0, 14))}
                      className="cursor-pointer rounded-pill border border-line bg-surface px-2.5 py-0.5 text-[11.5px] font-bold text-ink transition-colors hover:border-primary-link hover:bg-primary-tint hover:text-primary-link"
                    >
                      {part}
                    </button>
                  ))}
                </div>
              )}
              <div className="flex items-center justify-end gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setIsEditingName(false)}
                  className="cursor-pointer rounded-[9px] px-3 py-1.5 text-[12.5px] font-bold text-muted hover:text-ink"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="cursor-pointer rounded-[9px] bg-primary px-3.5 py-1.5 text-[12.5px] font-bold text-on-primary hover:bg-primary-pressed"
                >
                  Save name
                </button>
              </div>
            </form>
          )}

          <section className="mt-7 space-y-2.5" aria-labelledby="mode-heading">
            <h3 id="mode-heading" className="text-heading font-bold text-ink">
              How you use Runr
            </h3>
            <div className="grid grid-cols-2 gap-1 rounded-[14px] border border-line bg-bg p-1">
              {['REQUESTING', 'RUNNING'].map((item) => (
                <button
                  key={item}
                  type="button"
                  aria-pressed={mode === item}
                  onClick={() => handleModeChange(item)}
                  className={`h-12 rounded-[10px] px-2 text-small font-bold transition-colors focus-visible:outline-2 focus-visible:outline-primary-link ${
                    mode === item
                      ? 'bg-on-primary text-surface'
                      : 'text-muted hover:bg-primary-tint/60'
                  }`}
                >
                  {item === 'REQUESTING' ? 'Requesting' : 'Running'}
                </button>
              ))}
            </div>
            <div className="rounded-[14px] bg-primary-tint px-4 py-3.5">
              <h4 className="text-[15px] leading-[20px] font-bold text-ink">
                {isRunning ? 'Earn by running errands' : 'Get an errand done'}
              </h4>
              <p className="mt-1.5 text-small leading-[20px] font-medium text-muted">
                {isRunning
                  ? 'Browse open campus errands, pick one to run, and get paid after it’s confirmed.'
                  : 'Post a campus errand. Your payment is held until you confirm it’s done.'}
              </p>
            </div>
          </section>

          <section className="mt-7 space-y-2.5" aria-labelledby="account-heading">
            <h3 id="account-heading" className="text-heading font-bold text-ink">
              Account
            </h3>
            <dl className="space-y-1">
              <div className="flex min-h-[42px] items-center justify-between gap-4 text-small">
                <dt className="font-bold text-ink">Email</dt>
                <dd className="break-all text-right font-medium text-muted">
                  {user.email || 'Not added'}
                </dd>
              </div>
              <div className="flex min-h-[42px] items-center justify-between gap-4 text-small">
                <dt className="font-bold text-ink">Phone</dt>
                <dd className="text-right font-medium text-muted">{maskedPhone}</dd>
              </div>
              {isRunning && (
                <div className="flex min-h-[46px] items-center justify-between gap-4 text-small">
                  <dt className="font-bold text-ink">Payout account</dt>
                  <dd className="text-right">
                    <Link
                      to={ROUTES.PAYOUT_ACCOUNT}
                      state={{ returnTo: ROUTES.PROFILE }}
                      className="inline-flex min-h-tap items-center gap-1 rounded-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-primary-link"
                    >
                      <span
                        className={
                          savedPayout
                            ? 'font-numbers text-muted'
                            : 'font-bold text-primary-link'
                        }
                      >
                        {savedPayout ? payoutSummary : 'Add payout account'}
                      </span>
                      <Icon
                        icon={ChevronRight}
                        size={16}
                        className={savedPayout ? 'text-muted' : 'text-primary-link'}
                      />
                    </Link>
                  </dd>
                </div>
              )}
            </dl>
          </section>

          <div className="relative z-20 mt-auto space-y-3 pt-8 pb-4">
            <p className="text-center text-[13px] leading-[18px] font-medium text-muted">
              You can switch modes anytime.
            </p>
            <Button
              type="button"
              variant="destructive"
              onClick={handleSignOut}
              className="h-[50px] rounded-[13px] text-[15px]"
            >
              Sign out
            </Button>
          </div>
        </main>
        </div>
      </div>
    </AppLayout>
  )
}

export default ProfilePage
