import { apiClient } from './apiClient.js'

/** Starts or resumes the checkout attempt for a pending errand draft. */
export function startTaskCheckout(taskId) {
  return apiClient.post(`/tasks/${encodeURIComponent(taskId)}/payment/checkout`)
}

/** Verifies the provider reference after the checkout redirect. */
export function verifyTaskPayment(taskId, transactionReference) {
  return apiClient.post(`/tasks/${encodeURIComponent(taskId)}/payment/verify`, {
    transaction_reference: transactionReference,
  })
}

/** Starts or resumes a payout to the assigned runner. */
export function releaseTaskPayout(taskId) {
  return apiClient.post(`/tasks/${encodeURIComponent(taskId)}/release`)
}

/** Verifies a payout's latest status with the provider. */
export function verifyTaskPayout(taskId) {
  return apiClient.post(`/tasks/${encodeURIComponent(taskId)}/release/verify`)
}
