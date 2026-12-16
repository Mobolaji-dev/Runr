import { useEffect } from 'react'
import { useLocation, useNavigationType } from 'react-router-dom'

/**
 * Wraps the active route tree with subtle, direction-aware page transitions:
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

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' })
  }, [location.pathname])

  const animationClass =
    navigationType === 'POP'
      ? 'runr-page-back'
      : navigationType === 'PUSH'
        ? 'runr-page-forward'
        : 'runr-page-fade'

  return (
    <div key={location.pathname} className={`runr-page-stage ${animationClass}`}>
      {children}
    </div>
  )
}

export default PageTransition
