import { apiClient } from './apiClient.js'

function buildQuery(params = {}) {
  const search = new URLSearchParams()
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      search.set(key, String(value))
    }
  })
  const query = search.toString()
  return query ? `?${query}` : ''
}

/** Loads runtime categories, fees, campus suggestions, and authoritative price limits. */
export function fetchTaskConfig({ signal } = {}) {
  return apiClient.get('/config', { signal })
}

/** Loads the public open-errand feed. */
export function fetchTasks({ category, verified_only, limit = 20, cursor, signal } = {}) {
  return apiClient.get(`/tasks${buildQuery({ category, verified_only, limit, cursor })}`, { signal })
}

/** Creates a private PENDING_PAYMENT errand draft. */
export function createTask(payload) {
  return apiClient.post('/tasks', payload)
}

/** Loads an errand and server-authorized actions for the current user. */
export function fetchTask(taskId, { signal } = {}) {
  return apiClient.get(`/tasks/${encodeURIComponent(taskId)}`, { signal })
}

/** Loads the signed-in user's posted errands, including unpaid drafts. */
export function fetchMyTasks({ limit = 20, cursor, signal } = {}) {
  return apiClient.get(`/me/tasks${buildQuery({ limit, cursor })}`, { signal })
}

/** Accepts an open errand at its listed price. */
export function acceptTask(taskId) {
  return apiClient.post(`/tasks/${encodeURIComponent(taskId)}/accept`)
}

/** Loads responses to an errand owned by the signed-in user. */
export function fetchTaskOffers(taskId, { limit = 20, cursor, signal } = {}) {
  return apiClient.get(
    `/tasks/${encodeURIComponent(taskId)}/offers${buildQuery({ limit, cursor })}`,
    { signal },
  )
}

/** Declines a pending runner response. */
export function declineTaskOffer(taskId, offerId) {
  return apiClient.post(
    `/tasks/${encodeURIComponent(taskId)}/offers/${encodeURIComponent(offerId)}/decline`,
  )
}

/** Selects a pending response and returns the updated task. */
export function selectTaskOffer(taskId, offerId) {
  return apiClient.post(
    `/tasks/${encodeURIComponent(taskId)}/offers/${encodeURIComponent(offerId)}/select`,
  )
}

/** Marks an accepted errand complete from the assigned runner's account. */
export function submitTask(taskId) {
  return apiClient.post(`/tasks/${encodeURIComponent(taskId)}/submit`)
}
