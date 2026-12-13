/**
 * Maps backend error codes to plain-language user messages from the Screen Specification.
 * Never expose raw error codes or error.message strings in the UI.
 *
 * TODO: Add exact spec wording for the following codes once finalized:
 * - INVALID_CREDENTIALS
 * - NOT_ALLOWED
 * - INVALID_STATE
 * - ACCOUNT_LOCKED
 * - RATE_LIMITED
 * - EMAIL_TAKEN
 * - PHONE_TAKEN
 * - VALIDATION_ERROR (field-level messages come from error.fields)
 */
export const ERROR_MESSAGES = {
  NOT_FOUND: "We couldn't find that errand.",
  TASK_NOT_AVAILABLE: 'Someone else just accepted this errand.',
  PAYOUT_ACCOUNT_REQUIRED: 'Add a payout account first so you can be paid or refunded.',
  ACCOUNT_NOT_FOUND: "We couldn't find that account. Check the bank and number.",
  RESOLVE_UNAVAILABLE: 'Name check unavailable; enter the account name.',
  EXPIRED: 'This errand was never paid for and has expired.',
  DISPUTED: 'This errand is under review. Payment is paused.',
}

export const FALLBACK_ERROR_MESSAGE = 'Something went wrong. Try again.'

/**
 * Returns a safe, user-facing error message for a backend error payload or code.
 * @param {string | { code?: string, error?: { code?: string } } | null | undefined} errorOrCode
 * @returns {string}
 */
export function getErrorMessage(errorOrCode) {
  let code = null

  if (typeof errorOrCode === 'string') {
    code = errorOrCode
  } else if (errorOrCode && typeof errorOrCode === 'object') {
    if (errorOrCode.error && typeof errorOrCode.error.code === 'string') {
      code = errorOrCode.error.code
    } else if (typeof errorOrCode.code === 'string') {
      code = errorOrCode.code
    }
  }

  if (code && Object.prototype.hasOwnProperty.call(ERROR_MESSAGES, code)) {
    return ERROR_MESSAGES[code]
  }

  return FALLBACK_ERROR_MESSAGE
}
