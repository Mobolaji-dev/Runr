import { House, List, Plus, Search } from 'lucide-react'
import { useEffect, useState } from 'react'
import { NavLink } from 'react-router-dom'
import { ROUTES } from '../../routes.js'
import Icon from './Icon.jsx'

const NAV_ITEMS = [
  { label: 'Market', to: ROUTES.HOME, icon: House, end: true },
  { label: 'Browse', to: ROUTES.BROWSE, icon: Search, end: false },
  { label: 'Post', to: ROUTES.POST_ERRAND, icon: Plus, end: false, raised: true },
  { label: 'My errands', to: ROUTES.MY_ERRANDS, icon: List, end: false },
]

/**
 * Floating bottom navigation bar matching Figma node 19:78 (Requesting: 4 tabs, Running: 3 tabs).
 * Uses NavLink so the active route automatically receives aria-current="page".
 */
function BottomNav() {
  const [isRunning, setIsRunning] = useState(() => {
    try { return window.localStorage.getItem('runr_preview_mode') === 'RUNNING' } catch { return false }
  })

  useEffect(() => {
    function syncMode() {
      try { setIsRunning(window.localStorage.getItem('runr_preview_mode') === 'RUNNING') } catch { setIsRunning(false) }
    }
    window.addEventListener('runr-mode-change', syncMode)
    window.addEventListener('storage', syncMode)
    return () => {
      window.removeEventListener('runr-mode-change', syncMode)
      window.removeEventListener('storage', syncMode)
    }
  }, [])

  const visibleItems = isRunning ? NAV_ITEMS.filter((item) => !item.raised) : NAV_ITEMS

  return (
    <nav
      aria-label="Main"
      className="fixed inset-x-0 bottom-0 z-30 px-4 pb-[calc(14px+env(safe-area-inset-bottom))] lg:hidden"
    >
      <ul
        className={`mx-auto grid h-[64px] w-full max-w-app items-center rounded-[25px] bg-on-primary-surface px-1.5 py-1 text-on-inverse shadow-chrome ${
          isRunning ? 'grid-cols-3' : 'grid-cols-4'
        }`}
      >
        {visibleItems.map((item) => (
          <li key={item.to} className="flex">
            <NavLink
              to={item.to}
              end={item.end}
              className={({ isActive }) => {
                const base =
                  'flex min-h-tap w-full flex-col items-center justify-center gap-0.5 rounded-[20px] px-1 text-[10px] leading-[14px] transition-all duration-200 ease-out motion-safe:active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-bright'
                if (item.raised) {
                  return `${base} font-bold text-primary-tint`
                }
                return `${base} ${
                  isActive
                    ? 'font-bold text-primary-bright'
                    : 'font-medium text-on-inverse-muted hover:text-on-inverse'
                }`
              }}
            >
              {({ isActive }) => (
                <>
                  <span
                    className={
                      item.raised
                        ? 'flex h-[36px] w-[42px] items-center justify-center rounded-[13px] bg-primary text-on-primary transition-transform duration-150 ease-out hover:brightness-105'
                        : `flex h-[28px] w-[42px] items-center justify-center rounded-pill transition-all duration-200 ease-out ${
                            isActive ? 'scale-105 bg-on-primary-border text-primary-bright' : ''
                          }`
                    }
                  >
                    <Icon icon={item.icon} size={20} strokeWidth={item.raised ? 2.2 : 1.8} />
                  </span>
                  <span className="truncate">{item.label}</span>
                </>
              )}
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  )
}

export default BottomNav
