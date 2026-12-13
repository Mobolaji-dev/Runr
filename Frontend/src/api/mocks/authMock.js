/**
 * Mock auth & prefetch responses enabled via VITE_USE_MOCK_API.
 * In development, mocks are active unless VITE_USE_MOCK_API is explicitly "false".
 * In production builds, mocks are only active if VITE_USE_MOCK_API === "true".
 *
 * Dev-only forced error modes for testing:
 * - Add `?mockError=offline` or `?mockError=server` to the URL, OR
 * - Call `setMockAuthErrorMode('offline' | 'serverError' | null)` / set `window.__RUNR_MOCK_AUTH_MODE__`.
 */
export function isMockApiEnabled() {
  if (import.meta.env.VITE_USE_MOCK_API === 'true') {
    return true
  }
  if (import.meta.env.VITE_USE_MOCK_API === 'false') {
    return false
  }
  return Boolean(import.meta.env.DEV)
}

function getForcedErrorMode() {
  if (!import.meta.env.DEV || typeof window === 'undefined') {
    return null
  }

  const queryMode = new URLSearchParams(window.location.search).get('mockError')
  if (queryMode === 'offline') {
    return 'offline'
  }
  if (queryMode === 'server' || queryMode === 'serverError') {
    return 'serverError'
  }

  if (window.__RUNR_MOCK_AUTH_MODE__ === 'offline' || window.__RUNR_MOCK_AUTH_MODE__ === 'serverError') {
    return window.__RUNR_MOCK_AUTH_MODE__
  }

  return null
}

export function setMockAuthErrorMode(mode) {
  if (import.meta.env.DEV && typeof window !== 'undefined') {
    window.__RUNR_MOCK_AUTH_MODE__ = mode || null
  }
}

function delay(ms) {
  return new Promise((resolve) => window.setTimeout(resolve, ms))
}

function throwForcedErrorIfSet() {
  const forcedMode = getForcedErrorMode()
  if (forcedMode === 'offline') {
    throw {
      status: 0,
      code: 'NETWORK_ERROR',
      error: { code: 'NETWORK_ERROR' },
    }
  }
  if (forcedMode === 'serverError') {
    throw {
      status: 500,
      code: 'SERVER_ERROR',
      error: { code: 'SERVER_ERROR' },
    }
  }
}

export async function mockSignup({ full_name, email, phone }) {
  await delay(350)
  throwForcedErrorIfSet()

  const normalizedEmail = String(email || '').trim().toLowerCase()
  const normalizedPhone = String(phone || '').trim()

  if (normalizedEmail.startsWith('limit@')) {
    throw {
      status: 429,
      code: 'RATE_LIMITED',
      retry_after_seconds: 30,
      error: { code: 'RATE_LIMITED', retry_after_seconds: 30 },
    }
  }

  if (normalizedEmail.endsWith('@taken.test')) {
    throw {
      status: 409,
      code: 'EMAIL_TAKEN',
      error: { code: 'EMAIL_TAKEN' },
    }
  }

  if (normalizedPhone === '+2348000000000' || normalizedPhone === '08000000000') {
    throw {
      status: 409,
      code: 'PHONE_TAKEN',
      error: { code: 'PHONE_TAKEN' },
    }
  }

  return {
    token: 'mock-runr-session-token',
    user: {
      id: 'user-mock-1',
      full_name,
      email: normalizedEmail,
      phone: normalizedPhone,
      is_verified_student: true,
      has_payout_account: false,
    },
  }
}

export async function mockLogin({ email, password }) {
  await delay(350)
  throwForcedErrorIfSet()

  const normalizedEmail = String(email || '').trim().toLowerCase()

  if (normalizedEmail.startsWith('limit@')) {
    throw {
      status: 429,
      code: 'RATE_LIMITED',
      retry_after_seconds: 30,
      error: { code: 'RATE_LIMITED', retry_after_seconds: 30 },
    }
  }

  if (password === 'wrongpass1') {
    throw {
      status: 401,
      code: 'INVALID_CREDENTIALS',
      error: { code: 'INVALID_CREDENTIALS' },
    }
  }

  return {
    token: 'mock-runr-session-token',
    user: {
      id: 'user-mock-1',
      full_name: 'Agba Osla',
      email: normalizedEmail,
      is_verified_student: true,
      has_payout_account: true,
    },
  }
}

export async function mockFetchDashboard() {
  await delay(400)
  return {
    user: {
      id: 'user-mock-1',
      full_name: 'Agba Osla',
      is_verified_student: true,
      has_payout_account: false,
    },
    active_errands: [],
  }
}
