/**
 * Evaluates Runr password rules and returns each rule's met state:
 * - at least 8 characters
 * - at least one letter and one number
 * @param {string} password
 * @returns {{ hasMinLength: boolean, hasLetterAndNumber: boolean, isValid: boolean, error: string }}
 */
export function validatePassword(password) {
  const value = typeof password === 'string' ? password : ''
  const hasMinLength = value.length >= 8
  const hasLetterAndNumber = /[A-Za-z]/.test(value) && /\d/.test(value)
  const isValid = hasMinLength && hasLetterAndNumber

  let error = ''
  if (!hasMinLength) {
    error = 'Password must be at least 8 characters.'
  } else if (!hasLetterAndNumber) {
    error = 'Password must include at least one letter and one number.'
  }

  return {
    hasMinLength,
    hasLetterAndNumber,
    isValid,
    error,
  }
}
