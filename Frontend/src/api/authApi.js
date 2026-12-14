import { apiClient } from './apiClient.js'
import { getStoredUser, setStoredUser, setToken } from '../utils/authToken.js'
import { normalizePhoneNumber } from '../utils/normalizePhoneNumber.js'

function validateAuthResponse(response) {
  if (
    !response ||
    typeof response.token !== 'string' ||
    !response.token ||
    !response.user ||
    typeof response.user !== 'object'
  ) {
    throw {
      status: 503,
      code: 'HTTP_ERROR',
      error: { code: 'HTTP_ERROR' },
    }
  }
  setToken(response.token)
  setStoredUser(response.user)
  return response
}

/**
 * Creates a new Runr account. Sends no Authorization header.
 * @param {{ full_name: string, email: string, phone: string, password: string }} payload
 * @returns {Promise<{ token: string, user: { id: string, full_name: string, email: string, phone: string, created_at: string } }>}
 */
export function signup({ full_name, email, phone, password }) {
  const normalizedEmail = String(email || '').trim().toLowerCase()
  const normalizedPhone = normalizePhoneNumber(phone).normalized
  return apiClient
    .post('/auth/signup', {
      full_name: String(full_name || '').trim(),
      email: normalizedEmail,
      phone: normalizedPhone,
      password,
    }, { includeAuth: false })
    .then(validateAuthResponse)
}

/**
 * Authenticates an existing Runr user. Sends no Authorization header.
 * @param {{ email: string, password: string }} payload
 * @returns {Promise<{ token: string, user: { id: string, full_name: string, email: string, phone: string, created_at: string } }>}
 */
export function login({ email, password }) {
  const normalizedEmail = String(email || '').trim().toLowerCase()
  return apiClient
    .post('/auth/login', { email: normalizedEmail, password }, { includeAuth: false })
    .then(validateAuthResponse)
}

/** Fetches and caches the authenticated profile from GET /me. */
export async function getMe({ signal } = {}) {
  const user = await apiClient.get('/me', { signal })
  if (!user || typeof user !== 'object' || typeof user.id !== 'string') {
    throw { status: 503, code: 'HTTP_ERROR', error: { code: 'HTTP_ERROR' } }
  }
  setStoredUser(user)
  return user
}

/** Returns the currently available session profile synchronously from the local session cache. */
export function getCurrentSessionUser() {
  return getStoredUser()
}
