import { apiClient } from './apiClient.js'
import { isMockApiEnabled, mockLogin, mockSignup } from './mocks/authMock.js'

/**
 * Creates a new Runr account. Sends no Authorization header.
 * @param {{ full_name: string, email: string, phone: string, password: string }} payload
 */
export function signup({ full_name, email, phone, password }) {
  if (isMockApiEnabled()) {
    return mockSignup({ full_name, email, phone })
  }

  return apiClient.post(
    '/auth/signup',
    { full_name, email, phone, password },
    { includeAuth: false },
  )
}

/**
 * Authenticates an existing Runr user. Sends no Authorization header.
 * @param {{ email: string, password: string }} payload
 */
export function login({ email, password }) {
  if (isMockApiEnabled()) {
    return mockLogin({ email, password })
  }

  return apiClient.post(
    '/auth/login',
    { email, password },
    { includeAuth: false },
  )
}
