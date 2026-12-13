import { Home, List, Search, User } from 'lucide-react'
import { NavLink } from 'react-router-dom'
import { ROUTES } from '../../routes.js'
import Icon from './Icon.jsx'

const NAV_ITEMS = [
  { label: 'Home', to: ROUTES.HOME, icon: Home, end: true },
  { label: 'Browse', to: ROUTES.BROWSE, icon: Search, end: false },
  { label: 'My errands', to: ROUTES.MY_ERRANDS, icon: List, end: false },
  { label: 'Profile', to: ROUTES.PROFILE, icon: User, end: false },
]

/**
 * Fixed 64px bottom navigation bar with 4 primary destinations.
 * Uses NavLink so the active route automatically receives aria-current="page".
 */
function BottomNav() {
  return (
    <nav
      aria-label="Main"
      className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-surface pb-[env(safe-area-inset-bottom)] shadow-chrome"
    >
      <ul className="mx-auto grid h-nav w-full max-w-app grid-cols-4">
        {NAV_ITEMS.map((item) => (
          <li key={item.to} className="flex">
            <NavLink
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                // Known design fix #2: active item uses --primary-link instead of --primary for contrast
                `flex min-h-tap w-full flex-col items-center justify-center gap-1 px-1 text-caption transition-colors duration-150 ease-out ${
                  isActive ? 'font-bold text-primary-link' : 'text-muted hover:text-ink'
                }`
              }
            >
              <Icon icon={item.icon} />
              <span className="truncate">{item.label}</span>
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  )
}

export default BottomNav
