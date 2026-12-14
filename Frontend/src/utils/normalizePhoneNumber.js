const INVALID_PHONE_MESSAGE = 'Enter a phone number with 7–15 digits.'

/**
 * Removes phone punctuation and whitespace, preserving a leading plus sign.
 * @param {string} phoneInput
 * @returns {{ isValid: boolean, normalized: string, error: string }}
 */
export function normalizePhoneNumber(phoneInput) {
  const raw = typeof phoneInput === 'string' ? phoneInput.trim() : ''
  const digits = raw.replace(/\D/g, '')
  const normalized = `${raw.startsWith('+') ? '+' : ''}${digits}`
  const isValid = digits.length >= 7 && digits.length <= 15

  return {
    isValid,
    normalized,
    error: isValid ? '' : INVALID_PHONE_MESSAGE,
  }
}
