import { applyForcedMockDelayAndErrors } from './forcedState.js'
import {
  getMockUsers,
  hashMockPassword,
  saveMockUsers,
  setMockSession,
  verifyMockUserPassword,
} from './mockStore.js'
import { normalizePhoneNumber } from '../../utils/normalizePhoneNumber.js'
import { validateEmail } from '../../utils/validateEmail.js'
import { validateFullName } from '../../utils/validateFullName.js'
import { validatePassword } from '../../utils/validatePassword.js'

/**
 * MOCK ONLY - DO NOT SHIP TO PRODUCTION.
 * Simulates POST /auth/signup and POST /auth/login against mockStore.js.
 */
export async function mockSignup({ full_name, email, phone, password }) {
  await applyForcedMockDelayAndErrors()

  const normalizedEmail = String(email || '').trim().toLowerCase()
  const normalizedPhone = String(phone || '').trim()
  const trimmedName = String(full_name || '').trim()

  if (normalizedEmail.startsWith('limit@')) {
    throw {
      status: 429,
      code: 'RATE_LIMITED',
      retry_after_seconds: 30,
      error: { code: 'RATE_LIMITED', retry_after_seconds: 30 },
    }
  }

  const fields = {}
  const emailCheck = validateEmail(normalizedEmail)
  if (!emailCheck.isValid) {
    fields.email = emailCheck.error
  }
  const nameCheck = validateFullName(trimmedName)
  if (!nameCheck.isValid) {
    fields.full_name = nameCheck.error
  }
  const phoneCheck = normalizePhoneNumber(normalizedPhone)
  if (!phoneCheck.isValid) {
    fields.phone = phoneCheck.error
  }
  if (typeof password === 'string') {
    const passCheck = validatePassword(password)
    if (!passCheck.isValid) {
      fields.password = passCheck.error
    }
  }

  if (Object.keys(fields).length > 0) {
    throw {
      status: 400,
      code: 'VALIDATION_ERROR',
      fields,
      error: { code: 'VALIDATION_ERROR', fields },
    }
  }

  const users = getMockUsers()

  const emailTakenInStore = users.some(
    (user) => String(user.email || '').toLowerCase() === normalizedEmail,
  )
  if (normalizedEmail.endsWith('@taken.test') || emailTakenInStore) {
    throw {
      status: 409,
      code: 'CONFLICT',
      error: { code: 'CONFLICT', message: 'Email or phone is already registered.' },
    }
  }

  const phoneTakenInStore = users.some(
    (user) => String(user.phone || '').trim() === phoneCheck.normalized,
  )
  if (
    phoneCheck.normalized === '+2348000000000' ||
    phoneCheck.normalized === '08000000000' ||
    phoneTakenInStore
  ) {
    throw {
      status: 409,
      code: 'CONFLICT',
      error: { code: 'CONFLICT', message: 'Email or phone is already registered.' },
    }
  }

  const passwordHash = await hashMockPassword(password || '')
  const newUser = {
    id: `user-mock-${Date.now()}`,
    full_name: nameCheck.trimmed,
    email: emailCheck.normalized,
    phone: phoneCheck.normalized,
    email_verified: true,
    is_verified_student: false,
    has_payout_account: false,
    payout_account: null,
    current_mode: 'REQUESTING',
    created_at: new Date().toISOString(),
    is_seeded_demo: false,
    password_hash: passwordHash,
  }

  saveMockUsers([...users, newUser])
  return setMockSession(newUser)
}

export async function mockLogin({ email, password }) {
  await applyForcedMockDelayAndErrors()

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

  const users = getMockUsers()
  const matchedUser = users.find(
    (user) => String(user.email || '').toLowerCase() === normalizedEmail,
  )

  if (!matchedUser) {
    throw {
      status: 401,
      code: 'INVALID_CREDENTIALS',
      error: { code: 'INVALID_CREDENTIALS' },
    }
  }

  const isPasswordValid = await verifyMockUserPassword(matchedUser, password)
  if (!isPasswordValid) {
    throw {
      status: 401,
      code: 'INVALID_CREDENTIALS',
      error: { code: 'INVALID_CREDENTIALS' },
    }
  }

  return setMockSession(matchedUser)
}
