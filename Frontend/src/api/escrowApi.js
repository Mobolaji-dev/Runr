import { isMockApiEnabled } from '../config/apiMode.js'
import { findDemoErrand } from '../data/demoErrands.js'
import { apiClient } from './apiClient.js'

const SANDBOX_STORE = new Map()
const PLATFORM_FEE_RATE = 0.1

function delay(ms) {
  return new Promise((resolve) => window.setTimeout(resolve, ms))
}

function getRunnerProfile(runnerKey) {
  if (runnerKey === 'tobi') {
    return {
      id: 'runner-1',
      key: 'tobi',
      full_name: 'Tobi A.',
      first_name: 'Tobi',
      is_verified_student: true,
      phone: '+2348034567890',
    }
  }
  return {
    id: 'runner-2',
    key: 'amara',
    full_name: 'Amara O.',
    first_name: 'Amara',
    is_verified_student: true,
    phone: '+2348091234567',
  }
}

function ensureSandboxRecord(taskId, { runnerKey = 'amara', priceKobo } = {}) {
  const existing = SANDBOX_STORE.get(taskId)
  if (existing) {
    return existing
  }

  const errand = findDemoErrand(taskId)
  const resolvedPrice =
    typeof priceKobo === 'number' && priceKobo > 0
      ? priceKobo
      : runnerKey === 'tobi'
        ? 250000
        : errand.price_kobo
  const feeKobo = Math.round(resolvedPrice * PLATFORM_FEE_RATE)
  const runnerReceivesKobo = resolvedPrice - feeKobo
  const runner = getRunnerProfile(runnerKey)

  const record = {
    id: errand.id,
    title: errand.title,
    description: errand.description,
    category: errand.category,
    meeting_point: errand.meeting_point,
    dropoff_point: errand.dropoff_point,
    deadline: errand.deadline,
    price_kobo: resolvedPrice,
    fee_kobo: feeKobo,
    runner_receives_kobo: runnerReceivesKobo,
    status: 'PENDING_PAYMENT',
    payout_status: null,
    your_role: 'POSTER',
    runner,
    counterparty_phone: runner.phone,
    novac_reference: null,
    sandbox_mode: true,
    paid_at: null,
    accepted_at: null,
    runner_confirmed_at: null,
    sender_confirmed_at: null,
    completed_at: null,
    auto_release_at: null,
    dispute_reason: null,
    tracking_events: [
      {
        id: 'evt-assigned',
        label: `${runner.first_name} selected as your runner`,
        at: new Date().toISOString(),
        completed: true,
      },
    ],
  }

  SANDBOX_STORE.set(taskId, record)
  return record
}

/**
 * Initiates a Novac escrow payment for an assigned errand.
 * Backend contract: POST /tasks/:id/pay (or POST /tasks returning payment.checkout_url + reference).
 */
export async function initiateEscrowPayment({ taskId, runnerKey = 'amara', priceKobo }) {
  if (!isMockApiEnabled()) {
    return apiClient.post(`/tasks/${encodeURIComponent(taskId)}/pay`, {
      runner_id: runnerKey,
      price_kobo: priceKobo,
    })
  }

  const record = ensureSandboxRecord(taskId, { runnerKey, priceKobo })
  await delay(650)

  const reference = `NVC_SBX_${Date.now().toString(36).toUpperCase()}`
  const now = new Date().toISOString()

  const updated = {
    ...record,
    status: 'ACCEPTED',
    payout_status: null,
    novac_reference: reference,
    paid_at: now,
    accepted_at: now,
    tracking_events: [
      ...record.tracking_events.filter((e) => e.id !== 'evt-paid' && e.id !== 'evt-on-way'),
      {
        id: 'evt-paid',
        label: 'Payment held safely in Novac escrow (Sandbox)',
        at: now,
        completed: true,
      },
      {
        id: 'evt-on-way',
        label: `${record.runner.first_name} is on the way to ${record.meeting_point}`,
        at: now,
        completed: true,
      },
    ],
  }

  SANDBOX_STORE.set(taskId, updated)
  return {
    task: updated,
    payment: {
      reference,
      provider: 'novac_sandbox',
      status: 'HELD',
    },
  }
}

/**
 * Loads the live escrow & parcel tracking state for an errand.
 * Backend contract: GET /tasks/:id (polled every 10s while non-terminal).
 */
export async function fetchErrandTracking({ taskId, runnerKey = 'amara', priceKobo } = {}) {
  if (!isMockApiEnabled()) {
    return apiClient.get(`/tasks/${encodeURIComponent(taskId)}`)
  }

  const existing = SANDBOX_STORE.get(taskId)
  if (existing) {
    return existing
  }

  // If opened directly in dev/sandbox, seed as paid + in-progress so tracking is immediately testable.
  const record = ensureSandboxRecord(taskId, { runnerKey, priceKobo })
  const now = new Date().toISOString()
  const seeded = {
    ...record,
    status: 'ACCEPTED',
    novac_reference: `NVC_SBX_PREVIEW`,
    paid_at: now,
    accepted_at: now,
    tracking_events: [
      ...record.tracking_events,
      {
        id: 'evt-paid',
        label: 'Payment held safely in Novac escrow (Sandbox)',
        at: now,
        completed: true,
      },
      {
        id: 'evt-on-way',
        label: `${record.runner.first_name} is on the way to ${record.meeting_point}`,
        at: now,
        completed: true,
      },
    ],
  }
  SANDBOX_STORE.set(taskId, seeded)
  return seeded
}

/**
 * Runner marks the parcel delivered / errand done (transitions ACCEPTED -> SUBMITTED).
 * Backend contract: POST /tasks/:id/submit
 */
export async function markRunnerCompleted({ taskId }) {
  if (!isMockApiEnabled()) {
    return apiClient.post(`/tasks/${encodeURIComponent(taskId)}/submit`)
  }

  const record = ensureSandboxRecord(taskId)
  await delay(450)
  const now = new Date()
  const autoRelease = new Date(now.getTime() + 24 * 60 * 60 * 1000).toISOString()

  const updated = {
    ...record,
    status: 'SUBMITTED',
    runner_confirmed_at: now.toISOString(),
    submitted_at: now.toISOString(),
    auto_release_at: autoRelease,
    tracking_events: [
      ...record.tracking_events.filter((e) => e.id !== 'evt-submitted'),
      {
        id: 'evt-submitted',
        label: `${record.runner.first_name} marked the parcel delivered`,
        at: now.toISOString(),
        completed: true,
      },
    ],
  }
  SANDBOX_STORE.set(taskId, updated)
  return updated
}

/**
 * Sender confirms delivery so escrow funds release to the runner.
 * Backend contract: POST /tasks/:id/confirm (sets COMPLETED and triggers Novac payout).
 */
export async function confirmDeliveryAndRelease({ taskId }) {
  if (!isMockApiEnabled()) {
    return apiClient.post(`/tasks/${encodeURIComponent(taskId)}/confirm`)
  }

  const record = ensureSandboxRecord(taskId)
  await delay(650)
  const now = new Date().toISOString()

  const updated = {
    ...record,
    status: 'COMPLETED',
    payout_status: 'SUCCESS',
    sender_confirmed_at: now,
    completed_at: now,
    tracking_events: [
      ...record.tracking_events.filter((e) => e.id !== 'evt-released'),
      {
        id: 'evt-released',
        label: `Both parties confirmed · Escrow released to ${record.runner.first_name}`,
        at: now,
        completed: true,
      },
    ],
  }
  SANDBOX_STORE.set(taskId, updated)
  return updated
}

/**
 * Freezes escrow release and flags the errand for review.
 * Backend contract: POST /tasks/:id/report
 */
export async function reportTrackingProblem({ taskId, reason = 'Parcel issue reported' }) {
  if (!isMockApiEnabled()) {
    return apiClient.post(`/tasks/${encodeURIComponent(taskId)}/report`, {
      reason_code: 'OTHER',
      details: reason,
    })
  }

  const record = ensureSandboxRecord(taskId)
  await delay(400)
  const now = new Date().toISOString()

  const updated = {
    ...record,
    status: 'DISPUTED',
    dispute_reason: reason,
    tracking_events: [
      ...record.tracking_events.filter((e) => e.id !== 'evt-disputed'),
      {
        id: 'evt-disputed',
        label: 'Problem reported · Escrow release paused for review',
        at: now,
        completed: true,
      },
    ],
  }
  SANDBOX_STORE.set(taskId, updated)
  return updated
}

/**
 * Sends an optional post-release tip to the runner via a separate Novac payment/webhook.
 * 100% of the tip goes to the runner (no platform fee).
 * Backend contract: POST /tasks/:id/tip with { runner_id, tip_kobo } -> triggers separate Novac webhook.
 */
export async function sendRunnerTip({ taskId, runnerKey = 'amara', tipKobo }) {
  if (!isMockApiEnabled()) {
    return apiClient.post(`/tasks/${encodeURIComponent(taskId)}/tip`, {
      runner_id: runnerKey,
      tip_kobo: tipKobo,
    })
  }

  const record = ensureSandboxRecord(taskId, { runnerKey })
  await delay(600)
  const now = new Date().toISOString()
  const tipReference = `NVC_TIP_SBX_${Date.now().toString(36).toUpperCase()}`
  const formattedTip = `₦${Math.round(tipKobo / 100).toLocaleString('en-NG')}`

  const updated = {
    ...record,
    tip_kobo: tipKobo,
    tip_reference: tipReference,
    tip_paid_at: now,
    tracking_events: [
      ...record.tracking_events.filter((e) => e.id !== 'evt-tip'),
      {
        id: 'evt-tip',
        label: `Tip of ${formattedTip} sent to ${record.runner.first_name} via Novac Sandbox`,
        at: now,
        completed: true,
      },
    ],
  }

  SANDBOX_STORE.set(taskId, updated)
  return {
    task: updated,
    tip: {
      amount_kobo: tipKobo,
      reference: tipReference,
      provider: 'novac_sandbox',
      status: 'SUCCESS',
    },
  }
}
