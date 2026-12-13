const NORMALIZED_NIGERIAN_PHONE_PATTERN = /^\+234[789][01]\d{8}$/
const INVALID_PHONE_MESSAGE = 'Enter a valid Nigerian mobile number, like 0803 123 4567.'

/**
 * Normalizes Nigerian mobile input (080..., 070..., 081..., 090..., 091..., +234...,
 * or 10 digits after a visible +234 prefix) into +234 followed by 10 digits.
 * @param {string} phoneInput
 * @returns {{ isValid: boolean, normalized: string, error: string }}
 */
export function normalizeNigerianPhone(phoneInput) {
  const raw = typeof phoneInput === 'string' ? phoneInput.trim() : ''
  if (!raw) {
    return { isValid: false, normalized: '', error: INVALID_PHONE_MESSAGE }
  }

  // Strip spaces, dashes, and parentheses while preserving a leading plus if present.
  const hasLeadingPlus = raw.startsWith('+')
  const digitsOnly = raw.replace(/\D/g, '')

  let candidate = ''
  if (hasLeadingPlus && digitsOnly.startsWith('234')) {
    candidate = `+${digitsOnly}`
  } else if (digitsOnly.startsWith('234') && digitsOnly.length === 13) {
    candidate = `+${digitsOnly}`
  } else if (digitsOnly.startsWith('0') && digitsOnly.length === 11) {
    candidate = `+234${digitsOnly.slice(1)}`
  } else if (/^[789][01]\d{8}$/.test(digitsOnly)) {
    candidate = `+234${digitsOnly}`
  }

  if (!NORMALIZED_NIGERIAN_PHONE_PATTERN.test(candidate)) {
    return {
      isValid: false,
      normalized: '',
      error: INVALID_PHONE_MESSAGE,
    }
  }

  return {
    isValid: true,
    normalized: candidate,
    error: '',
  }
}
