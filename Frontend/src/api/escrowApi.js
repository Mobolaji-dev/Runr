import { fetchTask, submitTask } from './tasksApi.js'
import { releaseTaskPayout, verifyTaskPayout } from './paymentsApi.js'

/** Loads the live task state used by both participant tracking screens. */
export function fetchErrandTracking({ taskId, signal } = {}) {
  return fetchTask(taskId, { signal })
}

/** Marks the assigned runner's accepted errand as submitted. */
export function markRunnerCompleted({ taskId }) {
  return submitTask(taskId)
}

/** Starts or resumes payout, verifies it with Novac, and refreshes the task state. */
export async function confirmDeliveryAndRelease({ taskId }) {
  await releaseTaskPayout(taskId)
  await verifyTaskPayout(taskId)
  return fetchTask(taskId)
}
