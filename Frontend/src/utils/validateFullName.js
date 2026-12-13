const FULL_NAME_PATTERN = /^[\p{L}\s'-]+$/u

/**
 * Validates full_name (2 to 80 characters; letters, spaces, hyphens, and apostrophes only).
 * @param {string} fullName
 * @returns {{ isValid: boolean, trimmed: string, error: string }}
 */
export function validateFullName(fullName) {
  const trimmed = typeof fullName === 'string' ? fullName.trim() : ''

  if (trimmed.length < 2 || trimmed.length > 80 || !FULL_NAME_PATTERN.test(trimmed)) {
    return {
      isValid: false,
      trimmed,
      error: 'Use 2 to 80 letters. Spaces, hyphens and apostrophes are fine.',
    }
  }

  return {
    isValid: true,
    trimmed,
    error: '',
  }
}
