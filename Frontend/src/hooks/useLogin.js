import { useCallback, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { login as loginApi } from '../api/authApi.js'
import { ROUTES } from '../routes.js'
import { setToken } from '../utils/authToken.js'
import { getErrorMessage } from '../utils/getErrorMessage.js'
import { validateEmail } from '../utils/validateEmail.js'

/**
 * State machine hook for user login (`idle | submitting | error | success`).
 * Navigates to HOME on success and maps backend error codes to spec messages.
 */
export function useLogin() {
  const navigate = useNavigate()
  const [status, setStatus] = useState('idle')
  const [errorMessage, setErrorMessage] = useState('')
  const [errorCode, setErrorCode] = useState(null)
  const isSubmittingRef = useRef(false)

  const submitLogin = useCallback(
    async ({ email, password }) => {
      if (isSubmittingRef.current) {
        return { ok: false, code: null }
      }

      const emailResult = validateEmail(email)
      isSubmittingRef.current = true
      setStatus('submitting')
      setErrorMessage('')
      setErrorCode(null)

      try {
        const response = await loginApi({
          email: emailResult.normalized,
          password,
        })

        setToken(response.token)
        const welcomeName =
          response.user && response.user.full_name ? response.user.full_name : ''
        navigate(ROUTES.WELCOME, {
          replace: true,
          state: { fullName: welcomeName, fromAuth: true },
        })
        setStatus('success')
        return { ok: true, code: null }
      } catch (err) {
        const code = err && err.code ? err.code : null
        setStatus('error')
        setErrorCode(code)
        setErrorMessage(getErrorMessage(err))
        return { ok: false, code }
      } finally {
        isSubmittingRef.current = false
      }
    },
    [navigate],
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
    submitLogin,
    clearError,
  }
}
