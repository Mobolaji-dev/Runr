/**
 * Extracts the first word of a user's full name for greetings.
 * Falls back safely when the name is missing or blank.
 * @param {string | null | undefined} fullName
 * @param {string} [fallback='there']
 * @returns {string}
 */
export function getFirstName(fullName, fallback = 'there') {
  if (typeof fullName !== 'string') {
    return fallback
  }

  const trimmed = fullName.trim()
  if (!trimmed) {
    return fallback
  }

  const parts = trimmed.split(/\s+/)
  return parts[0] || fallback
}
