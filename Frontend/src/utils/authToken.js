const AUTH_TOKEN_KEY = 'runr_auth_token'

/**
 * Shared auth token helper. Stores only the session token, never passwords or form drafts.
 */
export function getToken() {
  try {
    return window.localStorage.getItem(AUTH_TOKEN_KEY) || ''
  } catch {
    return ''
  }
}

export function setToken(token) {
  if (!token || typeof token !== 'string') {
    return
  }
  try {
    window.localStorage.setItem(AUTH_TOKEN_KEY, token)
  } catch {
    // Ignore storage errors in restricted browsing modes.
  }
}

export function clearToken() {
  try {
    window.localStorage.removeItem(AUTH_TOKEN_KEY)
  } catch {
    // Ignore storage errors in restricted browsing modes.
  }
}

export function hasToken() {
  return Boolean(getToken())
}
