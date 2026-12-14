const VALID_FORCED_STATES = new Set([
  'loading',
  'offline',
  'server',
  'expired',
  'empty',
  'busy',
])

const MIN_LATENCY_MS = 300
const MAX_LATENCY_MS = 600

/**
 * Reads the `?mock=` query parameter in development builds only.
 * Supported values: loading, offline, server, expired, empty, busy.
 */
export function getForcedMockState() {
  if (!import.meta.env.DEV || typeof window === 'undefined') {
    return null
  }

  const params = new URLSearchParams(window.location.search)
  const mockParam = params.get('mock')
  if (mockParam && VALID_FORCED_STATES.has(mockParam)) {
    return mockParam
  }

  // Backward-compatible dev support for earlier ?mockError= / window.__RUNR_MOCK_AUTH_MODE__
  const legacyParam = params.get('mockError')
  if (legacyParam === 'offline') {
    return 'offline'
  }
  if (legacyParam === 'server' || legacyParam === 'serverError') {
    return 'server'
  }

  if (window.__RUNR_MOCK_AUTH_MODE__ === 'offline') {
    return 'offline'
  }
  if (window.__RUNR_MOCK_AUTH_MODE__ === 'serverError') {
    return 'server'
  }

  return null
}

/**
 * Waits between 300ms and 600ms (honouring AbortSignal) and throws forced error states when set.
 */
export async function applyForcedMockDelayAndErrors({ signal } = {}) {
  const latencyMs =
    MIN_LATENCY_MS + Math.floor(Math.random() * (MAX_LATENCY_MS - MIN_LATENCY_MS + 1))

  await new Promise((resolve, reject) => {
    if (signal && signal.aborted) {
      reject(new DOMException('Aborted', 'AbortError'))
      return
    }

    const timerId = window.setTimeout(() => {
      cleanup()
      resolve()
    }, latencyMs)

    function handleAbort() {
      window.clearTimeout(timerId)
      cleanup()
      reject(new DOMException('Aborted', 'AbortError'))
    }

    function cleanup() {
      if (signal) {
        signal.removeEventListener('abort', handleAbort)
      }
    }

    if (signal) {
      signal.addEventListener('abort', handleAbort, { once: true })
    }
  })

  const forcedState = getForcedMockState()

  if (forcedState === 'loading') {
    await new Promise((_, reject) => {
      if (signal && signal.aborted) {
        reject(new DOMException('Aborted', 'AbortError'))
        return
      }
      if (signal) {
        signal.addEventListener(
          'abort',
          () => reject(new DOMException('Aborted', 'AbortError')),
          { once: true },
        )
      }
    })
  }

  if (forcedState === 'offline') {
    throw {
      status: 0,
      code: 'NETWORK_ERROR',
      error: { code: 'NETWORK_ERROR' },
    }
  }

  if (forcedState === 'server') {
    throw {
      status: 500,
      code: 'SERVER_ERROR',
      requestId: 'req_mock_server_500',
      error: { code: 'SERVER_ERROR' },
    }
  }

  if (forcedState === 'expired') {
    throw {
      status: 401,
      code: 'TOKEN_EXPIRED',
      error: { code: 'TOKEN_EXPIRED' },
    }
  }

  return forcedState
}
