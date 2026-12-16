/**
 * Validates full_name according to the auth contract (at least two trimmed characters).
 * @param {string} fullName
 * @returns {{ isValid: boolean, trimmed: string, error: string }}
 */
export function validateFullName(fullName) {
  const trimmed = typeof fullName === 'string' ? fullName.trim() : ''

  if (trimmed.length < 2) {
    return {
      isValid: false,
      trimmed,
      error: 'Enter a name with at least 2 characters.',
    }
  }

  return {
    isValid: true,
    trimmed,
    error: '',
  }
}
