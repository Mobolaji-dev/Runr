import { useCallback, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { signup as signupApi } from '../api/authApi.js'
import { ROUTES } from '../routes.js'
import { setToken } from '../utils/authToken.js'
import { getErrorMessage } from '../utils/getErrorMessage.js'
import { normalizePhoneNumber } from '../utils/normalizePhoneNumber.js'
import { validateEmail } from '../utils/validateEmail.js'

const FIELD_STEP_ORDER = [
  { field: 'email', route: ROUTES.SIGNUP_EMAIL },
  { field: 'password', route: ROUTES.SIGNUP_PASSWORD },
  { field: 'full_name', route: ROUTES.SIGNUP_NAME },
  { field: 'phone', route: ROUTES.SIGNUP_PHONE },
]

/**
 * State machine hook for submitting the 4-step sign-up payload (`idle | submitting | error | success`).
 * Maps API errors back to the earliest offending step or keeps them on step 4.
 */
export function useSignup({ onSuccessReset, onFieldError } = {}) {
  const navigate = useNavigate()
  const [status, setStatus] = useState('idle')
  const [errorMessage, setErrorMessage] = useState('')
  const [errorCode, setErrorCode] = useState(null)
  const isSubmittingRef = useRef(false)

  const submitSignup = useCallback(
    async ({ email, password, fullName, phone }) => {
      if (isSubmittingRef.current) {
        return
      }

      const emailResult = validateEmail(email)
      const phoneResult = normalizePhoneNumber(phone)
      const trimmedName = typeof fullName === 'string' ? fullName.trim() : ''

      isSubmittingRef.current = true
      setStatus('submitting')
      setErrorMessage('')
      setErrorCode(null)

      try {
        const response = await signupApi({
          full_name: trimmedName,
          email: emailResult.normalized,
          phone: phoneResult.normalized,
          password,
        })

        setToken(response.token)

        const welcomeName =
          response.user && response.user.full_name ? response.user.full_name : trimmedName

        navigate(ROUTES.WELCOME, {
          replace: true,
          state: { fullName: welcomeName, fromAuth: true },
        })

        if (onSuccessReset) {
          onSuccessReset()
        }
        setStatus('success')
      } catch (err) {
        setStatus('error')
        setErrorCode(err && err.code ? err.code : null)

        if (err && ['EMAIL_TAKEN', 'PHONE_TAKEN'].includes(err.code)) {
          const message = getErrorMessage(err)
          const field = err.code === 'PHONE_TAKEN' ? 'phone' : 'email'
          if (onFieldError) {
            onFieldError({ field, message, code: err.code })
            return
          }
          const route = field === 'phone' ? ROUTES.SIGNUP_PHONE : ROUTES.SIGNUP_EMAIL
          navigate(route, {
            state: {
              serverError: message,
              serverErrorCode: err.code,
            },
          })
          return
        }

        if (err && err.code === 'CONFLICT') {
          const message = getErrorMessage(err)
          if (onFieldError) {
            onFieldError({ field: 'phone', message, code: 'CONFLICT' })
          } else {
            setErrorMessage(message)
          }
          return
        }

        if (err && err.code === 'VALIDATION_ERROR' && err.fields) {
          for (const entry of FIELD_STEP_ORDER) {
            if (err.fields[entry.field]) {
              const fieldError = String(err.fields[entry.field])
              if (onFieldError) {
                onFieldError({
                  field: entry.field === 'full_name' ? 'fullName' : entry.field,
                  message: fieldError,
                  code: 'VALIDATION_ERROR',
                })
                return
              }
              if (entry.route === ROUTES.SIGNUP_PHONE) {
                setErrorMessage(fieldError)
              } else {
                navigate(entry.route, {
                  state: {
                    serverError: fieldError,
                    serverErrorCode: 'VALIDATION_ERROR',
                  },
                })
              }
              return
            }
          }
        }

        setErrorMessage(getErrorMessage(err))
      } finally {
        isSubmittingRef.current = false
      }
    },
    [navigate, onFieldError, onSuccessReset],
  )

  const clearError = useCallback(() => {
    setErrorMessage('')
    setErrorCode(null)
    if (status === 'error') {
      setStatus('idle')
    }
  }, [status])

  return {
    status,
    isSubmitting: status === 'submitting',
    errorMessage,
    errorCode,
    submitSignup,
    clearError,
  }
}
