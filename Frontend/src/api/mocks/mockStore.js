import { getStoredUser, getToken, setStoredUser, setToken } from '../../utils/authToken.js'

/**
 * MOCK ONLY - DO NOT SHIP TO PRODUCTION.
 * Stores mock users and session info in localStorage so sign up, log in,
 * and dashboard states work offline without a backend.
 */
const MOCK_USERS_KEY = 'runr_mock_users'
const MOCK_SESSION_KEY = 'runr_mock_session_user_id'
const USE_MEMORY_SESSION = Boolean(import.meta.env.DEV)

let memoryMockSessionUserId = ''

if (USE_MEMORY_SESSION && typeof window !== 'undefined') {
  try {
    window.localStorage.removeItem(MOCK_SESSION_KEY)
  } catch {
    // Ignore storage errors in restricted modes.
  }
}

// Precomputed SHA-256 and fallback digests for the seeded demo account so no plain password is stored.
const SEEDED_DEMO_SHA256 = '008c70392e3abfbd0fa47bbc2ed96aa99bd49e159727fcba0f2e6abeb3a9d601'
const SEEDED_DEMO_FALLBACK_HASH = 'fallback_11_1540'

function fallbackHashString(input) {
  let weightedSum = 0
  for (let i = 0; i < input.length; i += 1) {
    weightedSum += input.charCodeAt(i) * (i + 1)
  }
  return `fallback_${input.length}_${weightedSum.toString(16)}`
}

/**
 * Hashes a password with Web Crypto SHA-256 when available (secure contexts),
 * or falls back to a non-secure deterministic hash on plain HTTP LAN testing.
 */
export async function hashMockPassword(plainText) {
  const value = typeof plainText === 'string' ? plainText : ''

  if (
    typeof window !== 'undefined' &&
    window.crypto &&
    window.crypto.subtle &&
    typeof TextEncoder !== 'undefined'
  ) {
    const encoded = new TextEncoder().encode(value)
    const digest = await window.crypto.subtle.digest('SHA-256', encoded)
    return Array.from(new Uint8Array(digest))
      .map((byte) => byte.toString(16).padStart(2, '0'))
      .join('')
  }

  return fallbackHashString(value)
}

function createSeededDemoUser() {
  return {
    id: 'user-demo-ayo',
    full_name: 'Ayo Adeyemi',
    email: 'ayo@example.com',
    phone: '+2348012345678',
    email_verified: true,
    is_verified_student: true,
    has_payout_account: true,
    payout_account: {
      bank_code: '058',
      bank_name: 'GTBank',
      account_number_masked: '******1234',
      account_name: 'AYO ADEYEMI',
    },
    current_mode: 'REQUESTING',
    created_at: '2026-12-01T10:00:00Z',
    is_seeded_demo: true,
    password_hash: SEEDED_DEMO_SHA256,
    password_fallback_hash: SEEDED_DEMO_FALLBACK_HASH,
  }
}

export function getMockUsers() {
  try {
    const raw = window.localStorage.getItem(MOCK_USERS_KEY)
    if (!raw) {
      const seeded = [createSeededDemoUser()]
      window.localStorage.setItem(MOCK_USERS_KEY, JSON.stringify(seeded))
      return seeded
    }
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : [createSeededDemoUser()]
  } catch {
    return [createSeededDemoUser()]
  }
}

export function saveMockUsers(users) {
  try {
    window.localStorage.setItem(MOCK_USERS_KEY, JSON.stringify(users))
  } catch {
    // Ignore storage errors in restricted modes.
  }
}

export function toPublicSessionUser(record) {
  if (!record) {
    return null
  }
  return {
    id: record.id,
    full_name: record.full_name,
    email: record.email,
    phone: record.phone,
    email_verified: Boolean(record.email_verified),
    is_verified_student: Boolean(record.is_verified_student),
    has_payout_account: Boolean(record.has_payout_account),
    payout_account: record.payout_account || null,
    current_mode: record.current_mode || 'REQUESTING',
    created_at: record.created_at,
    is_seeded_demo: Boolean(record.is_seeded_demo),
  }
}

export function createRandomMockToken() {
  if (typeof window !== 'undefined' && window.crypto && typeof window.crypto.randomUUID === 'function') {
    return `mock_${window.crypto.randomUUID()}`
  }
  return `mock_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`
}

export function setMockSession(userRecord) {
  const token = createRandomMockToken()
  const safeUser = toPublicSessionUser(userRecord)

  setToken(token)
  setStoredUser(safeUser)

  if (USE_MEMORY_SESSION) {
    memoryMockSessionUserId = userRecord.id
  } else {
    try {
      window.localStorage.setItem(MOCK_SESSION_KEY, userRecord.id)
    } catch {
      // Ignore storage errors in restricted modes.
    }
  }

  return { token, user: safeUser }
}

export function getCurrentMockSessionUser() {
  if (!getToken()) {
    return null
  }

  try {
    const sessionUserId = USE_MEMORY_SESSION
      ? memoryMockSessionUserId
      : window.localStorage.getItem(MOCK_SESSION_KEY)
    const users = getMockUsers()
    if (sessionUserId) {
      const matched = users.find((user) => user.id === sessionUserId)
      if (matched) {
        return toPublicSessionUser(matched)
      }
    }
  } catch {
    // Ignore storage errors and fall back cleanly.
  }

  const stored = getStoredUser()
  if (stored) {
    return stored
  }

  return toPublicSessionUser(createSeededDemoUser())
}

export async function verifyMockUserPassword(userRecord, candidatePassword) {
  const candidateHash = await hashMockPassword(candidatePassword)
  if (userRecord.password_hash && candidateHash === userRecord.password_hash) {
    return true
  }
  if (userRecord.password_fallback_hash && candidateHash === userRecord.password_fallback_hash) {
    return true
  }
  return false
}
