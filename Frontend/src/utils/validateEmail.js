const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

/**
 * Validates and lowercases an email address per the Runr auth contract.
 * @param {string} email
 * @returns {{ isValid: boolean, normalized: string, error: string }}
 */
export function validateEmail(email) {
  const normalized = typeof email === 'string' ? email.trim().toLowerCase() : ''

  if (!normalized || !EMAIL_PATTERN.test(normalized)) {
    return {
      isValid: false,
      normalized,
      error: 'Enter a valid email address.',
    }
  }

  return {
    isValid: true,
    normalized,
    error: '',
  }
}
