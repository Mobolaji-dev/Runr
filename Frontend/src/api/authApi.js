import { apiClient } from './apiClient.js'
import { isMockApiEnabled } from '../config/apiMode.js'
import { mockLogin, mockSignup } from './mocks/authMock.js'
import { getCurrentMockSessionUser } from './mocks/mockStore.js'
import { getStoredUser, setStoredUser } from '../utils/authToken.js'

/**
 * Creates a new Runr account. Sends no Authorization header.
 * When VITE_USE_MOCK_API is enabled (default), delegates to mockSignup.
 * @param {{ full_name: string, email: string, phone: string, password: string }} payload
 */
export function signup({ full_name, email, phone, password }) {
  if (isMockApiEnabled()) {
    return mockSignup({ full_name, email, phone, password })
  }

  return apiClient
    .post('/auth/signup', { full_name, email, phone, password }, { includeAuth: false })
    .then((response) => {
      if (response && response.user) {
        setStoredUser(response.user)
      }
      return response
    })
}

/**
 * Authenticates an existing Runr user. Sends no Authorization header.
 * When VITE_USE_MOCK_API is enabled (default), delegates to mockLogin.
 * @param {{ email: string, password: string }} payload
 */
export function login({ email, password }) {
  if (isMockApiEnabled()) {
    return mockLogin({ email, password })
  }

  return apiClient
    .post('/auth/login', { email, password }, { includeAuth: false })
    .then((response) => {
      if (response && response.user) {
        setStoredUser(response.user)
      }
      return response
    })
}

/**
 * Returns the currently logged-in user profile from session state (without adding an unapproved endpoint).
 */
export function getCurrentSessionUser() {
  if (isMockApiEnabled()) {
    return getCurrentMockSessionUser()
  }

  return getStoredUser()
}
