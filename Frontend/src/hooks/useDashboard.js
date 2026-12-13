import { useCallback, useEffect, useState } from 'react'
import { fetchDashboard } from '../api/dashboardApi.js'
import { takePrefetchedDashboard } from '../api/dashboardPrefetch.js'
import { getForcedMockState } from '../api/mocks/forcedState.js'
import { clearToken } from '../utils/authToken.js'

const SKELETON_DELAY_MS = 200
const REQUEST_TIMEOUT_MS = 15 * 1000

/**
 * Fetches Home dashboard data on every mount with a 15-second timeout,
 * 200ms delayed skeleton display, and spec-compliant error mapping.
 */
export function useDashboard() {
  const [status, setStatus] = useState('loading')
  const [showSkeleton, setShowSkeleton] = useState(false)
  const [data, setData] = useState(null)
  const [errorKind, setErrorKind] = useState(null)
  const [attempt, setAttempt] = useState(0)

  const retry = useCallback(() => {
    setAttempt((count) => count + 1)
  }, [])

  useEffect(() => {
    const controller = new AbortController()
    let isCancelled = false
    let timedOut = false

    const skeletonTimerId = window.setTimeout(() => {
      if (!isCancelled) {
        setShowSkeleton(true)
      }
    }, SKELETON_DELAY_MS)

    const timeoutTimerId = window.setTimeout(() => {
      timedOut = true
      controller.abort()
    }, REQUEST_TIMEOUT_MS)

    async function loadDashboard() {
      setStatus('loading')
      setShowSkeleton(false)
      setErrorKind(null)

      try {
        const hasForcedMock = Boolean(getForcedMockState())
        const prefetchedPromise = !hasForcedMock && attempt === 0 ? takePrefetchedDashboard() : null
        const result = prefetchedPromise
          ? await prefetchedPromise
          : await fetchDashboard({ signal: controller.signal })

        if (isCancelled) {
          return
        }

        setData(result)
        setStatus('success')
      } catch (err) {
        if (isCancelled) {
          return
        }

        if (err && err.name === 'AbortError' && !timedOut) {
          return
        }

        if (err && (err.status === 401 || err.code === 'TOKEN_EXPIRED')) {
          clearToken()
          setErrorKind('sessionExpired')
          setStatus('error')
          return
        }

        if (timedOut || (err && err.code === 'NETWORK_ERROR')) {
          setErrorKind('noConnection')
          setStatus('error')
          return
        }

        if (err && (err.code === 'SERVER_ERROR' || (typeof err.status === 'number' && err.status >= 500))) {
          console.error('Dashboard request failed', { requestId: err.requestId || null })
          setErrorKind('serverError')
          setStatus('error')
          return
        }

        setErrorKind('serverError')
        setStatus('error')
      } finally {
        window.clearTimeout(skeletonTimerId)
        window.clearTimeout(timeoutTimerId)
      }
    }

    loadDashboard()

    return () => {
      isCancelled = true
      window.clearTimeout(skeletonTimerId)
      window.clearTimeout(timeoutTimerId)
      controller.abort()
    }
  }, [attempt])

  return {
    status,
    showSkeleton,
    data,
    errorKind,
    retry,
  }
}
