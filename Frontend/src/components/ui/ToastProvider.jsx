import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import Toast from './Toast.jsx'
import { ToastContext } from './ToastContext.js'

const TOAST_DURATION_MS = 4000

/**
 * Provides app-wide toast notifications that auto-dismiss after 4 seconds.
 */
function ToastProvider({ children }) {
  const [message, setMessage] = useState('')
  const timerRef = useRef(null)

  const dismissToast = useCallback(() => {
    if (timerRef.current) {
      window.clearTimeout(timerRef.current)
      timerRef.current = null
    }
    setMessage('')
  }, [])

  const showToast = useCallback((nextMessage) => {
    if (!nextMessage) {
      return
    }

    if (timerRef.current) {
      window.clearTimeout(timerRef.current)
    }

    setMessage(nextMessage)
    timerRef.current = window.setTimeout(() => {
      setMessage('')
      timerRef.current = null
    }, TOAST_DURATION_MS)
  }, [])

  useEffect(() => {
    return () => {
      if (timerRef.current) {
        window.clearTimeout(timerRef.current)
      }
    }
  }, [])

  const value = useMemo(
    () => ({ showToast, dismissToast }),
    [showToast, dismissToast],
  )

  return (
    <ToastContext.Provider value={value}>
      {children}
      <Toast message={message} />
    </ToastContext.Provider>
  )
}

export default ToastProvider
