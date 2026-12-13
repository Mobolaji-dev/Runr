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
 * Floating bottom navigation bar with 4 primary destinations.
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
      className="fixed inset-x-0 bottom-0 z-30 px-4 pb-[calc(16px+env(safe-area-inset-bottom))]"
    >
      <ul className={`mx-auto grid min-h-[76px] w-full max-w-app items-center rounded-[32px] bg-on-primary px-3 text-on-inverse shadow-chrome ${isRunning ? 'grid-cols-3' : 'grid-cols-4'}`}>
        {visibleItems.map((item) => (
          <li key={item.to} className="flex">
            <NavLink
              to={item.to}
              end={item.end}
              className={({ isActive }) => {
                const base = 'flex min-h-tap w-full flex-col items-center justify-center gap-1 rounded-[24px] px-1 text-caption transition-colors duration-150 ease-out focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-bright'
                if (item.raised) {
                  return `${base} font-bold text-on-primary`
                }
                return `${base} ${isActive ? 'font-bold text-primary-bright' : 'text-on-inverse-muted hover:text-on-inverse'}`
              }}
            >
              <span className={item.raised ? 'flex h-12 w-12 items-center justify-center rounded-[20px] bg-primary text-on-primary' : ''}>
                <Icon icon={item.icon} />
              </span>
              <span className="truncate">{item.label}</span>
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  )
}

export default BottomNav
