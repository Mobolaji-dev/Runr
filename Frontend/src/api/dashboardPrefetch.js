import { fetchDashboard } from './dashboardApi.js'

const PREFETCH_TTL_MS = 30 * 1000

let cachedPrefetch = null

/**
 * Starts a single dashboard prefetch and caches the promise with a timestamp.
 * Subsequent calls within 30 seconds reuse the in-flight or settled promise.
 */
export function startDashboardPrefetch() {
  const now = Date.now()

  if (cachedPrefetch && now - cachedPrefetch.startedAt < PREFETCH_TTL_MS) {
    return cachedPrefetch.promise
  }

  const promise = fetchDashboard().catch((error) => {
    throw error
  })

  cachedPrefetch = {
    promise,
    startedAt: now,
  }

  // Attach a no-op catch handler so background prefetch failures never trigger unhandledrejection.
  promise.catch(() => {})

  return promise
}

/**
 * Returns the cached dashboard prefetch promise if it is less than 30 seconds old,
 * then clears it so subsequent refreshes perform a fresh request.
 * @returns {Promise<unknown> | null}
 */
export function takePrefetchedDashboard() {
  if (!cachedPrefetch) {
    return null
  }

  const isFresh = Date.now() - cachedPrefetch.startedAt < PREFETCH_TTL_MS
  const promise = cachedPrefetch.promise
  cachedPrefetch = null

  return isFresh ? promise : null
}
