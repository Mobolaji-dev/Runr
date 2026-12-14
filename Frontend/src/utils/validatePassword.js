/**
 * Evaluates Runr password rules and returns each rule's met state:
 * - 8 to 128 characters
 * - at least one letter and one number
 * @param {string} password
 * @returns {{ hasMinLength: boolean, hasMaxLength: boolean, hasLetterAndNumber: boolean, isValid: boolean, error: string }}
 */
export function validatePassword(password) {
  const value = typeof password === 'string' ? password : ''
  const hasMinLength = value.length >= 8
  const hasMaxLength = value.length <= 128
  const hasLetterAndNumber = /[A-Za-z]/.test(value) && /\d/.test(value)
  const isValid = hasMinLength && hasMaxLength && hasLetterAndNumber

  let error = ''
  if (!hasMinLength) {
    error = 'Password must be at least 8 characters.'
  } else if (!hasMaxLength) {
    error = 'Password must be no more than 128 characters.'
  } else if (!hasLetterAndNumber) {
    error = 'Password must include at least one letter and one number.'
  }

  return {
    hasMinLength,
    hasMaxLength,
    hasLetterAndNumber,
    isValid,
    error,
  }
}
