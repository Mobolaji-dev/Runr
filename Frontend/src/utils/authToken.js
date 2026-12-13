const AUTH_TOKEN_KEY = 'runr_auth_token'
const AUTH_USER_KEY = 'runr_auth_user'

/**
 * Shared auth token and session user helper.
 * Stores only the session token and non-sensitive user profile fields, never passwords.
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
    window.localStorage.removeItem(AUTH_USER_KEY)
  } catch {
    // Ignore storage errors in restricted browsing modes.
  }
}

export function hasToken() {
  return Boolean(getToken())
}

export function getStoredUser() {
  try {
    const raw = window.localStorage.getItem(AUTH_USER_KEY)
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}

export function setStoredUser(user) {
  if (!user || typeof user !== 'object') {
    return
  }
  try {
    window.localStorage.setItem(AUTH_USER_KEY, JSON.stringify(user))
  } catch {
    // Ignore storage errors in restricted browsing modes.
  }
}

export function logout() {
  clearToken()
}
