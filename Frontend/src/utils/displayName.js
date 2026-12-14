import { getStoredUser, setStoredUser } from './authToken.js'

const MAX_SHORT_NAME_LENGTH = 14

let customDisplayNameOverride = null

/**
 * Returns the user's saved custom dashboard display name (if set).
 */
export function getSavedDisplayName() {
  if (customDisplayNameOverride !== null) {
    return customDisplayNameOverride
  }
  const user = getStoredUser()
  if (user && typeof user.display_name === 'string' && user.display_name.trim()) {
    return user.display_name.trim()
  }
  return ''
}

/**
 * Updates the user's custom short dashboard name and notifies listeners immediately.
 */
export function saveDisplayName(rawName) {
  const cleaned = String(rawName || '')
    .trim()
    .slice(0, MAX_SHORT_NAME_LENGTH)
  customDisplayNameOverride = cleaned

  const user = getStoredUser()
  if (user) {
    setStoredUser({ ...user, display_name: cleaned || null })
  }

  if (typeof window !== 'undefined') {
    window.dispatchEvent(new Event('runr-profile-change'))
  }

  return cleaned
}

/**
 * Returns a short, crisp display name for dashboard greetings ("Comrade <name>").
 * Priority:
 * 1. User's custom saved display_name (editable in Profile).
 * 2. If 3+ names and first name is long (>10 chars) while middle name is shorter, picks middle name.
 * 3. Otherwise picks the first name, capped cleanly at 12 characters.
 */
export function getShortDisplayName(fullName, fallback = 'Comrade') {
  const custom = getSavedDisplayName()
  if (custom) {
    return custom
  }

  if (typeof fullName !== 'string' || !fullName.trim()) {
    return fallback
  }

  const parts = fullName.trim().split(/\s+/).filter(Boolean)
  if (!parts.length) {
    return fallback
  }

  let candidate = parts[0]
  if (parts.length >= 3 && parts[0].length > 10 && parts[1].length < parts[0].length) {
    candidate = parts[1]
  }

  if (candidate.length > MAX_SHORT_NAME_LENGTH) {
    return `${candidate.slice(0, 12)}…`
  }

  return candidate
}

/**
 * Returns unique name word suggestions from fullName so users with 3+ names
 * can pick their first or middle name in one tap inside Profile.
 */
export function getNamePartSuggestions(fullName) {
  if (typeof fullName !== 'string' || !fullName.trim()) {
    return []
  }
  const seen = new Set()
  return fullName
    .trim()
    .split(/\s+/)
    .filter((word) => {
      const key = word.toLowerCase()
      if (!word || seen.has(key)) return false
      seen.add(key)
      return true
    })
    .slice(0, 3)
}
