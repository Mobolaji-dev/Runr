import { useEffect, useRef } from 'react'
import { useLocation, useNavigationType } from 'react-router-dom'
import { ROUTES } from '../../routes.js'

const TAB_ROUTES = new Set([
  ROUTES.HOME,
  ROUTES.BROWSE,
  ROUTES.POST_ERRAND,
  ROUTES.MY_ERRANDS,
])

/**
 * Wraps the active route tree with subtle, direction-aware page transitions:
 * - Tab switches (Market / Browse / Post / My errands): gentle lift + fade
 * - Forward push navigation (e.g. Browse -> Errand detail -> Offers -> Pay): subtle right-to-left slide + fade
 * - Back pop navigation: subtle left-to-right slide + fade
 * - Replace: crisp cross-fade
 *
 * Uses CSS animations with `backwards` fill so no transform persists after completion
 * (preserving `position: fixed` bottom bars and sheets).
 */
function PageTransition({ children }) {
  const location = useLocation()
  const navigationType = useNavigationType()
  const prevPathRef = useRef(location.pathname)

  const prevPath = prevPathRef.current
  const isTabSwitch = TAB_ROUTES.has(prevPath) && TAB_ROUTES.has(location.pathname)

  useEffect(() => {
    prevPathRef.current = location.pathname
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' })
  }, [location.pathname])

  let animationClass = 'runr-page-fade'
  if (prevPath !== location.pathname) {
    if (isTabSwitch) {
      animationClass = 'runr-page-tab'
    } else if (navigationType === 'POP') {
      animationClass = 'runr-page-back'
    } else if (navigationType === 'PUSH') {
      animationClass = 'runr-page-forward'
    }
  }

  return (
    <div key={location.pathname} className={`runr-page-stage ${animationClass}`}>
      {children}
    </div>
  )
}

export default PageTransition
