import { useEffect, useState } from 'react'
import { House, Landmark, List, Plus, Search, User } from 'lucide-react'
import { Link, NavLink } from 'react-router-dom'
import { getCurrentSessionUser } from '../../api/authApi.js'
import { hasSavedPayoutAccount } from '../../api/payoutApi.js'
import { ROUTES } from '../../routes.js'
import { hasToken } from '../../utils/authToken.js'
import { getShortDisplayName } from '../../utils/displayName.js'
import Avatar from './Avatar.jsx'
import Icon from './Icon.jsx'

/**
 * Desktop-only (lg+) left navigation sidebar matching the Figma 39:2 dark-emerald bar (#123322).
 * Includes a 1-click Requesting / Running mode toggle so users & judges can switch sides seamlessly.
 */
function DesktopSidebar() {
  const isSignedIn = hasToken()
  const user = getCurrentSessionUser() || {}
  const [firstName, setFirstName] = useState(() =>
    getShortDisplayName(user.full_name, 'Comrade'),
  )

  const [mode, setMode] = useState(() => {
    try {
      return window.localStorage.getItem('runr_preview_mode') || user.current_mode || 'REQUESTING'
    } catch {
      return user.current_mode || 'REQUESTING'
    }
  })
  const [hasPayout, setHasPayout] = useState(() => hasSavedPayoutAccount())

  useEffect(() => {
    function syncMode() {
      try {
        setMode(window.localStorage.getItem('runr_preview_mode') || 'REQUESTING')
      } catch {
        setMode('REQUESTING')
      }
    }
    function syncPayout() {
      setHasPayout(hasSavedPayoutAccount())
    }
    function syncProfile() {
      setFirstName(getShortDisplayName(user.full_name, 'Comrade'))
    }
    window.addEventListener('runr-mode-change', syncMode)
    window.addEventListener('storage', syncMode)
    window.addEventListener('runr-payout-change', syncPayout)
    window.addEventListener('runr-profile-change', syncProfile)
    return () => {
      window.removeEventListener('runr-mode-change', syncMode)
      window.removeEventListener('storage', syncMode)
      window.removeEventListener('runr-payout-change', syncPayout)
      window.removeEventListener('runr-profile-change', syncProfile)
    }
  }, [user.full_name])

  function handleModeChange(nextMode) {
    setMode(nextMode)
    try {
      window.localStorage.setItem('runr_preview_mode', nextMode)
    } catch {
      /* preview preference only */
    }
    window.dispatchEvent(new Event('runr-mode-change'))
  }

  const isRunning = isSignedIn && mode === 'RUNNING'

  const navItems = [
    { label: 'Market', to: isSignedIn ? ROUTES.HOME : ROUTES.GUEST_PREVIEW, icon: House, end: true },
    { label: 'Browse errands', to: ROUTES.BROWSE, icon: Search, end: false },
    ...(isSignedIn
      ? [
          { label: 'My errands', to: ROUTES.MY_ERRANDS, icon: List, end: false },
          ...(isRunning
            ? [
                {
                  label: 'Payout account',
                  to: ROUTES.PAYOUT_ACCOUNT,
                  icon: Landmark,
                  end: false,
                  badge: !hasPayout ? 'Setup' : null,
                },
              ]
            : []),
          { label: 'Profile', to: ROUTES.PROFILE, icon: User, end: false },
        ]
      : []),
  ]

  return (
    <aside
      aria-label="Desktop navigation"
      className="fixed inset-y-0 left-0 z-30 hidden w-[244px] flex-col justify-between bg-[#123322] px-4 py-6 text-on-inverse lg:flex"
    >
      <div className="space-y-6">
        {/* Brand mark */}
        <Link
          to={isSignedIn ? ROUTES.HOME : ROUTES.INTRO}
          className="block px-2 focus-visible:outline-2 focus-visible:outline-primary-bright"
        >
          <span className="font-bricolage block text-[28px] leading-[30px] font-extrabold tracking-[-1.2px] text-white">
            Runr
          </span>
          <span className="mt-0.5 block text-[11px] font-medium text-[#aedec1]">
            Campus errands · Escrow protected
          </span>
        </Link>

        {/* 1-click Mode Switcher for signed-in users */}
        {isSignedIn && (
          <div className="space-y-1.5 px-1">
            <p className="px-1 text-[10px] font-bold tracking-[0.12em] uppercase text-[#aedec1]/80">
              Active mode
            </p>
            <div className="grid grid-cols-2 gap-1 rounded-[12px] bg-[#0a2115] p-1">
              {[
                { key: 'REQUESTING', label: 'Requesting' },
                { key: 'RUNNING', label: 'Running' },
              ].map((opt) => (
                <button
                  key={opt.key}
                  type="button"
                  aria-pressed={mode === opt.key}
                  onClick={() => handleModeChange(opt.key)}
                  className={`h-8 rounded-[9px] text-[12px] font-bold transition-all duration-150 focus-visible:outline-2 focus-visible:outline-primary-bright ${
                    mode === opt.key
                      ? 'bg-primary text-on-primary shadow-xs'
                      : 'text-[#ccded1] hover:text-white'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Primary Post Errand CTA in Requesting mode */}
        {isSignedIn && !isRunning && (
          <Link
            to={ROUTES.POST_ERRAND}
            className="flex h-[44px] w-full items-center justify-center gap-2 rounded-[12px] bg-primary px-3 text-[14px] font-bold text-on-primary transition-all duration-150 hover:bg-primary-pressed motion-safe:active:scale-[0.985] focus-visible:outline-2 focus-visible:outline-primary-bright"
          >
            <Icon icon={Plus} size={18} strokeWidth={2.4} />
            <span>Post an errand</span>
          </Link>
        )}

        {/* Navigation Links */}
        <nav aria-label="Main desktop">
          <ul className="space-y-1">
            {navItems.map((item) => (
              <li key={item.to}>
                <NavLink
                  to={item.to}
                  end={item.end}
                  className={({ isActive }) =>
                    `flex h-[42px] items-center justify-between gap-2 rounded-[11px] px-3 text-[13.5px] transition-all duration-150 focus-visible:outline-2 focus-visible:outline-primary-bright ${
                      isActive
                        ? 'bg-[#244b34] font-bold text-primary-bright'
                        : 'font-medium text-[#ccded1] hover:bg-[#1a402b] hover:text-white'
                    }`
                  }
                >
                  <span className="flex min-w-0 items-center gap-2.5">
                    <Icon icon={item.icon} size={18} strokeWidth={2} />
                    <span className="truncate">{item.label}</span>
                  </span>
                  {item.badge && (
                    <span className="rounded-pill bg-primary px-2 py-0.5 text-[10px] font-bold text-on-primary">
                      {item.badge}
                    </span>
                  )}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>
      </div>

      {/* Bottom account card */}
      <div className="border-t border-[#244b34] pt-4">
        {isSignedIn ? (
          <Link
            to={ROUTES.PROFILE}
            className="flex items-center gap-3 rounded-[12px] px-2 py-2 transition-colors hover:bg-[#1a402b] focus-visible:outline-2 focus-visible:outline-primary-bright"
          >
            <Avatar
              name={user.full_name}
              size="sm"
              className="h-9 w-9 shrink-0 bg-primary-tint"
              alt=""
            />
            <div className="min-w-0">
              <p className="truncate text-[13px] leading-[17px] font-bold text-white">
                Comrade {firstName}
              </p>
              <p className="truncate text-[11px] leading-[15px] font-medium text-[#aedec1]">
                {user.is_verified_student ? 'Verified student' : 'Campus member'}
              </p>
            </div>
          </Link>
        ) : (
          <Link
            to={ROUTES.LOGIN}
            className="flex h-[42px] w-full items-center justify-center rounded-[11px] bg-primary text-[13.5px] font-bold text-on-primary transition-colors hover:bg-primary-pressed"
          >
            Log in
          </Link>
        )}
      </div>
    </aside>
  )
}

export default DesktopSidebar
