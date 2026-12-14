const AUTH_TOKEN_KEY = 'runr_auth_token'
const AUTH_USER_KEY = 'runr_auth_user'
const USE_MEMORY_ONLY = Boolean(import.meta.env.DEV)

let memoryToken = ''
let memoryUser = null

if (USE_MEMORY_ONLY && typeof window !== 'undefined') {
  try {
    window.localStorage.removeItem(AUTH_TOKEN_KEY)
    window.localStorage.removeItem(AUTH_USER_KEY)
  } catch {
    // Ignore storage errors in restricted browsing modes.
  }
}

/**
 * Shared auth token and session user helper.
 * In dev mode (`import.meta.env.DEV`), sessions live in memory only so refreshing
 * the page starts logged out for easier testing. In production builds, persists to localStorage.
 */
export function getToken() {
  if (USE_MEMORY_ONLY) {
    return memoryToken
  }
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
  if (USE_MEMORY_ONLY) {
    memoryToken = token
    return
  }
  try {
    window.localStorage.setItem(AUTH_TOKEN_KEY, token)
  } catch {
    // Ignore storage errors in restricted browsing modes.
  }
}

export function clearToken() {
  memoryToken = ''
  memoryUser = null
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
  if (USE_MEMORY_ONLY) {
    return memoryUser
  }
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
  if (USE_MEMORY_ONLY) {
    memoryUser = user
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
