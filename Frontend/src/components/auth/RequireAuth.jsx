import { Navigate } from 'react-router-dom'
import { ROUTES } from '../../routes.js'
import { hasToken } from '../../utils/authToken.js'

/**
 * Shared route guard. Logged-out users reaching a protected route are sent to INTRO.
 */
function RequireAuth({ children }) {
  if (!hasToken()) {
    return <Navigate to={ROUTES.INTRO} replace />
  }

  return children
}

export default RequireAuth
