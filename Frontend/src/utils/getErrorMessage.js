/**
 * Maps backend error codes to plain-language user messages from the Screen Specification.
 * Never expose raw error codes or error.message strings in the UI.
 *
 * TODO: Add exact spec wording for the remaining codes once finalized:
 * - NOT_ALLOWED
 * - INVALID_STATE
 * - ACCOUNT_LOCKED
 * - VALIDATION_ERROR (field-level messages come from error.fields)
 */
export const ERROR_MESSAGES = {
  NOT_FOUND: "We couldn't find that errand.",
  FORBIDDEN: 'You do not have permission to do that with this errand.',
  TASK_NOT_AVAILABLE: 'Someone else just accepted this errand.',
  PAYOUT_ACCOUNT_REQUIRED: 'Add a payout account first so you can be paid or refunded.',
  ACCOUNT_NOT_FOUND: "We couldn't find that account. Check the bank and number.",
  RESOLVE_UNAVAILABLE: 'Name check unavailable; enter the account name.',
  EXPIRED: 'This errand was never paid for and has expired.',
  DISPUTED: 'This errand is under review. Payment is paused.',
  INVALID_CREDENTIALS: 'Email or password is incorrect',
  UNAUTHENTICATED: 'Email or password is incorrect',
  EMAIL_TAKEN: 'This email already has an account.',
  PHONE_TAKEN: 'This phone number already has an account.',
  CONFLICT: 'This email or phone number is already registered. Review your details or log in.',
  HTTP_ERROR: 'The authentication service is unavailable. Try again shortly.',
  VALIDATION_ERROR: 'Check the highlighted fields and try again.',
  TOKEN_EXPIRED: 'Your session expired. Please log in again.',
  NETWORK_ERROR: 'No connection. Check your network and try again.',
  SERVER_ERROR: 'Something went wrong on our side. Try again.',
}

export const FALLBACK_ERROR_MESSAGE = 'Something went wrong. Try again.'

/**
 * Returns a safe, user-facing error message for a backend error payload or code.
 * Handles RATE_LIMITED dynamically using retry_after_seconds when provided.
 * @param {string | { code?: string, retry_after_seconds?: number, error?: { code?: string, retry_after_seconds?: number } } | null | undefined} errorOrCode
 * @returns {string}
 */
export function getErrorMessage(errorOrCode) {
  let code = null
  let retryAfterSeconds = null
  let requestPath = ''

  if (typeof errorOrCode === 'string') {
    code = errorOrCode
  } else if (errorOrCode && typeof errorOrCode === 'object') {
    if (typeof errorOrCode.path === 'string') requestPath = errorOrCode.path
    if (errorOrCode.error && typeof errorOrCode.error.code === 'string') {
      code = errorOrCode.error.code
      if (typeof errorOrCode.error.retry_after_seconds === 'number') {
        retryAfterSeconds = errorOrCode.error.retry_after_seconds
      }
    } else if (typeof errorOrCode.code === 'string') {
      code = errorOrCode.code
    }

    if (retryAfterSeconds === null && typeof errorOrCode.retry_after_seconds === 'number') {
      retryAfterSeconds = errorOrCode.retry_after_seconds
    }
  }

  if (code === 'CONFLICT' && (requestPath.startsWith('/tasks') || requestPath.startsWith('/me/tasks'))) {
    return 'This errand changed or is no longer available. Refresh and try again.'
  }

  if (code === 'RATE_LIMITED') {
    if (typeof retryAfterSeconds === 'number' && retryAfterSeconds > 0) {
      return `Too many attempts. Try again in ${Math.ceil(retryAfterSeconds)} seconds.`
    }
    return 'Too many attempts. Try again in a minute.'
  }

  if (code && Object.prototype.hasOwnProperty.call(ERROR_MESSAGES, code)) {
    return ERROR_MESSAGES[code]
  }

  return FALLBACK_ERROR_MESSAGE
}
