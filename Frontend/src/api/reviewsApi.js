import { isMockApiEnabled } from '../config/apiMode.js'
import { getFirstName } from '../utils/getFirstName.js'
import { apiClient } from './apiClient.js'

/**
 * Star-only runner review store & API (no text comments).
 * Backend contract: POST /tasks/:id/rating with { runner_id, rating: 1..5 }
 */
const RUNNER_RATINGS = new Map([
  ['tobi', { total: 68.6, count: 14 }],
  ['amara', { total: 52.8, count: 11 }],
  ['zainab', { total: 44.1, count: 9 }],
])

const TASK_RATINGS = new Map()

function normalizeRunnerKey(nameOrKey) {
  const first = getFirstName(String(nameOrKey || ''), '').toLowerCase()
  if (first.startsWith('tobi')) return 'tobi'
  if (first.startsWith('amara')) return 'amara'
  if (first.startsWith('zainab')) return 'zainab'
  return first || 'amara'
}

/**
 * Returns the current star rating summary (`{ average, count }`) for a runner.
 */
export function getRunnerRating(nameOrKey) {
  const key = normalizeRunnerKey(nameOrKey)
  const entry = RUNNER_RATINGS.get(key)
  if (!entry || entry.count === 0) {
    return { average: 4.8, count: 1 }
  }
  return {
    average: Math.round((entry.total / entry.count) * 10) / 10,
    count: entry.count,
  }
}

/**
 * Returns the star rating (1..5) already submitted for a task in this session, or null.
 */
export function getTaskRating(taskId) {
  return TASK_RATINGS.get(taskId) || null
}

/**
 * Submits a star-only rating (1–5) from the sender after an errand completes.
 * Updates the runner's homepage rating immediately and notifies listeners.
 */
export async function submitRunnerRating({ taskId, runnerKey, rating }) {
  const safeRating = Math.max(1, Math.min(5, Math.round(Number(rating) || 0)))
  if (!safeRating) {
    throw new Error('Select a star rating between 1 and 5.')
  }

  if (!isMockApiEnabled()) {
    return apiClient.post(`/tasks/${encodeURIComponent(taskId)}/rating`, {
      runner_id: runnerKey,
      rating: safeRating,
    })
  }

  const key = normalizeRunnerKey(runnerKey)
  const previousForTask = TASK_RATINGS.get(taskId)
  const existing = RUNNER_RATINGS.get(key) || { total: 4.8, count: 1 }

  const nextTotal = previousForTask
    ? existing.total - previousForTask + safeRating
    : existing.total + safeRating
  const nextCount = previousForTask ? existing.count : existing.count + 1

  RUNNER_RATINGS.set(key, { total: nextTotal, count: nextCount })
  TASK_RATINGS.set(taskId, safeRating)

  if (typeof window !== 'undefined') {
    window.dispatchEvent(new Event('runr-rating-change'))
  }

  return {
    task_id: taskId,
    runner_key: key,
    rating: safeRating,
    summary: getRunnerRating(key),
  }
}
