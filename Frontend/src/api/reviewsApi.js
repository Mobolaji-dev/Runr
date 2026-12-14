import { isMockApiEnabled } from '../config/apiMode.js'
import { getFirstName } from '../utils/getFirstName.js'
import { apiClient } from './apiClient.js'

/**
 * Two-sided star-only review store & API (no text comments):
 * - Sender rates Runner -> shown on Homepage Verified Runners (`POST /tasks/:id/rating`)
 * - Runner rates Sender -> shown on Marketplace errand cards & Errand Detail (`POST /tasks/:id/sender-rating`)
 */
const RUNNER_RATINGS = new Map([
  ['tobi', { total: 68.6, count: 14 }],
  ['amara', { total: 52.8, count: 11 }],
  ['zainab', { total: 44.1, count: 9 }],
])

const SENDER_RATINGS = new Map([
  ['ayo', { total: 58.8, count: 12 }],
  ['chidi', { total: 44.1, count: 9 }],
  ['kemi', { total: 35.0, count: 7 }],
  ['seyi', { total: 28.2, count: 6 }],
  ['damilola', { total: 38.4, count: 8 }],
  ['ibrahim', { total: 24.0, count: 5 }],
])

const TASK_RUNNER_RATINGS = new Map()
const TASK_SENDER_RATINGS = new Map()

function normalizePersonKey(nameOrKey, fallback = 'amara') {
  const first = getFirstName(String(nameOrKey || ''), '').toLowerCase()
  return first || fallback
}

function summarize(map, key, defaultAvg = 4.8) {
  const entry = map.get(key)
  if (!entry || entry.count === 0) {
    return { average: defaultAvg, count: 1 }
  }
  return {
    average: Math.round((entry.total / entry.count) * 10) / 10,
    count: entry.count,
  }
}

export function getRunnerRating(nameOrKey) {
  return summarize(RUNNER_RATINGS, normalizePersonKey(nameOrKey, 'amara'), 4.8)
}

export function getSenderRating(nameOrKey) {
  return summarize(SENDER_RATINGS, normalizePersonKey(nameOrKey, 'ayo'), 4.8)
}

export function getTaskRating(taskId) {
  return TASK_RUNNER_RATINGS.get(taskId) || null
}

export function getTaskSenderRating(taskId) {
  return TASK_SENDER_RATINGS.get(taskId) || null
}

/**
 * Sender submits a star-only rating (1–5) for the runner after completion.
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

  const key = normalizePersonKey(runnerKey, 'amara')
  const previousForTask = TASK_RUNNER_RATINGS.get(taskId)
  const existing = RUNNER_RATINGS.get(key) || { total: 4.8, count: 1 }

  const nextTotal = previousForTask
    ? existing.total - previousForTask + safeRating
    : existing.total + safeRating
  const nextCount = previousForTask ? existing.count : existing.count + 1

  RUNNER_RATINGS.set(key, { total: nextTotal, count: nextCount })
  TASK_RUNNER_RATINGS.set(taskId, safeRating)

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

/**
 * Runner submits a star-only rating (1–5) for the sender based on how they behaved.
 */
export async function submitSenderRating({ taskId, senderName, rating }) {
  const safeRating = Math.max(1, Math.min(5, Math.round(Number(rating) || 0)))
  if (!safeRating) {
    throw new Error('Select a star rating between 1 and 5.')
  }

  if (!isMockApiEnabled()) {
    return apiClient.post(`/tasks/${encodeURIComponent(taskId)}/sender-rating`, {
      sender_name: senderName,
      rating: safeRating,
    })
  }

  const key = normalizePersonKey(senderName, 'ayo')
  const previousForTask = TASK_SENDER_RATINGS.get(taskId)
  const existing = SENDER_RATINGS.get(key) || { total: 4.8, count: 1 }

  const nextTotal = previousForTask
    ? existing.total - previousForTask + safeRating
    : existing.total + safeRating
  const nextCount = previousForTask ? existing.count : existing.count + 1

  SENDER_RATINGS.set(key, { total: nextTotal, count: nextCount })
  TASK_SENDER_RATINGS.set(taskId, safeRating)

  if (typeof window !== 'undefined') {
    window.dispatchEvent(new Event('runr-rating-change'))
  }

  return {
    task_id: taskId,
    sender_key: key,
    rating: safeRating,
    summary: getSenderRating(key),
  }
}
