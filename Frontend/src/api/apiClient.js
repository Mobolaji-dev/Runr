import { getToken } from '../utils/authToken.js'

const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || 'https://runr.pxxlspace.cv').replace(/\/$/, '')

function normalizeFieldErrors(fields) {
  if (Array.isArray(fields)) {
    return fields.reduce((result, entry) => {
      if (entry && typeof entry.field === 'string' && typeof entry.message === 'string') {
        result[entry.field] = entry.message
      }
      return result
    }, {})
  }

  if (!fields || typeof fields !== 'object') return undefined
  return Object.fromEntries(
    Object.entries(fields).map(([field, value]) => [
      field,
      typeof value === 'string' ? value : value && typeof value.message === 'string' ? value.message : String(value),
    ]),
  )
}

/**
 * Shared HTTP client for Runr API requests.
 * Normalizes network and error responses to `{ status, code, retry_after_seconds, fields, error }`.
 * Never logs request payloads, tokens, or passwords.
 */
async function request(path, { method = 'GET', body, includeAuth = true, signal } = {}) {
  const headers = {
    Accept: 'application/json',
  }

  if (body !== undefined) {
    headers['Content-Type'] = 'application/json'
  }

  if (includeAuth) {
    const token = getToken()
    if (token) {
      headers.Authorization = `Bearer ${token}`
    }
  }

  let response
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
      signal,
    })
  } catch {
    throw {
      status: 0,
      code: 'NETWORK_ERROR',
      error: { code: 'NETWORK_ERROR' },
    }
  }

  let payload
  try {
    payload = await response.json()
  } catch {
    payload = null
  }

  if (!response.ok) {
    const apiError = payload && typeof payload.error === 'object' ? payload.error : {}
    const fallbackCode = response.status >= 500 ? 'SERVER_ERROR' : 'UNKNOWN_ERROR'
    const code = typeof apiError.code === 'string' ? apiError.code : fallbackCode
    const fields = normalizeFieldErrors(apiError.fields)
    const requestId = response.headers ? response.headers.get('x-request-id') : null

    throw {
      status: response.status,
      path,
      code,
      requestId: requestId || null,
      retry_after_seconds:
        typeof apiError.retry_after_seconds === 'number'
          ? apiError.retry_after_seconds
          : undefined,
      fields,
      error: {
        ...apiError,
        code,
        fields,
      },
    }
  }

  return payload
}

export const apiClient = {
  get(path, options) {
    return request(path, { ...options, method: 'GET' })
  },
  post(path, body, options) {
    return request(path, { ...options, method: 'POST', body })
  },
  put(path, body, options) {
    return request(path, { ...options, method: 'PUT', body })
  },
}
