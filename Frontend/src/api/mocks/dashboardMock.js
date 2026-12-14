import { applyForcedMockDelayAndErrors } from './forcedState.js'
import { getCurrentMockSessionUser } from './mockStore.js'

const LAGOS_TIME_ZONE = 'Africa/Lagos'

function lagosDeadlineIso(daysFromToday, hour24, minute = 0) {
  const now = new Date()
  const lagosDateParts = new Intl.DateTimeFormat('en-CA', {
    timeZone: LAGOS_TIME_ZONE,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(new Date(now.getTime() + daysFromToday * 24 * 60 * 60 * 1000))

  const year = lagosDateParts.find((p) => p.type === 'year').value
  const month = lagosDateParts.find((p) => p.type === 'month').value
  const day = lagosDateParts.find((p) => p.type === 'day').value
  const hh = String(hour24).padStart(2, '0')
  const mm = String(minute).padStart(2, '0')

  // Africa/Lagos is fixed at UTC+01:00 (WAT).
  return new Date(`${year}-${month}-${day}T${hh}:${mm}:00+01:00`).toISOString()
}

const DEMO_RUNNERS = [
  { id: 'runner-1', full_name: 'Tobi A.', distance_km: 0.3, avatar_url: null },
  { id: 'runner-2', full_name: 'Amara O.', distance_km: 0.6, avatar_url: null },
  { id: 'runner-3', full_name: 'Zainab M.', distance_km: 0.9, avatar_url: null },
]

function buildDemoErrands() {
  const now = Date.now()
  return [
    {
      id: 'errand-open-1',
      title: 'Collect a parcel',
      price_kobo: 200000,
      category: 'PICKUP_DELIVERY',
      meeting_point: 'Moremi gate',
      deadline: lagosDeadlineIso(0, 16, 0),
      status: 'OPEN',
      poster: { id: 'poster-1', full_name: 'Chidi K.', is_verified_student: true },
      created_at: new Date(now - 5 * 60 * 1000).toISOString(),
    },
    {
      id: 'errand-open-2',
      title: 'Buy snacks at the tuck shop',
      price_kobo: 150000,
      category: 'SHOPPING',
      meeting_point: 'New Hall',
      deadline: lagosDeadlineIso(0, 18, 0),
      status: 'OPEN',
      poster: { id: 'poster-2', full_name: 'Seyi B.', is_verified_student: false },
      created_at: new Date(now - 15 * 60 * 1000).toISOString(),
    },
    {
      id: 'errand-open-3',
      title: 'Print and spiral bind my 40-page CSC 301 lab report before afternoon practicals',
      price_kobo: 185050,
      category: 'PRINTING',
      meeting_point: 'Sub printing hub',
      deadline: lagosDeadlineIso(1, 9, 0),
      status: 'OPEN',
      poster: { id: 'poster-3', full_name: 'Damilola F.', is_verified_student: true },
      created_at: new Date(now - 30 * 60 * 1000).toISOString(),
    },
    {
      id: 'errand-open-4',
      title: 'Hold my spot in the Senate clearance queue',
      price_kobo: 100000,
      category: 'QUEUEING',
      meeting_point: 'Senate building',
      deadline: lagosDeadlineIso(1, 11, 0),
      status: 'OPEN',
      poster: { id: 'poster-4', full_name: 'Kemi O.', is_verified_student: true },
      created_at: new Date(now - 60 * 60 * 1000).toISOString(),
    },
    {
      id: 'errand-open-5',
      title: 'Help move a reading lamp from Moremi Hall to Jaja',
      price_kobo: 120000,
      category: 'OTHER',
      meeting_point: 'Jaja porter lodge',
      deadline: lagosDeadlineIso(3, 14, 0),
      status: 'OPEN',
      poster: { id: 'poster-5', full_name: 'Ibrahim S.', is_verified_student: false },
      created_at: new Date(now - 2 * 60 * 60 * 1000).toISOString(),
    },
  ]
}

const DEMO_ATTENTION = [
  {
    task_id: 'errand-att-1',
    title: 'Pick up printouts',
    action: 'CONFIRM',
    price_kobo: 200000,
  },
]

const BUSY_ATTENTION = [
  {
    task_id: 'errand-att-1',
    title: 'Pick up printouts',
    action: 'CONFIRM',
    price_kobo: 200000,
  },
  {
    task_id: 'errand-att-2',
    title: 'Deliver lab manual to Faculty of Science',
    action: 'MARK_DONE',
    price_kobo: 150000,
  },
  {
    task_id: 'errand-att-3',
    title: 'Buy textbook from bookshop',
    action: 'FIX_PAYOUT',
    price_kobo: 300000,
  },
  {
    task_id: 'errand-att-4',
    title: 'Collect parcel from main gate',
    action: 'UNDER_REVIEW',
    price_kobo: 250000,
  },
]

/**
 * MOCK ONLY - DO NOT SHIP TO PRODUCTION.
 * Builds GET /me/dashboard mock payload for the current mock user and ?mock= state.
 */
export async function getDashboardMock({ signal } = {}) {
  const forcedState = await applyForcedMockDelayAndErrors({ signal })
  const sessionUser = getCurrentMockSessionUser()

  const user = sessionUser || {
    full_name: 'Ayo Adeyemi',
    is_verified_student: true,
    has_payout_account: true,
    current_mode: 'REQUESTING',
    is_seeded_demo: true,
  }

  const isEmptyState = forcedState === 'empty' || (!user.is_seeded_demo && forcedState !== 'busy')

  if (isEmptyState) {
    return {
      user: {
        full_name: user.full_name,
        is_verified_student: Boolean(user.is_verified_student),
        has_payout_account: forcedState === 'empty' ? false : Boolean(user.has_payout_account),
        current_mode: user.current_mode || 'REQUESTING',
      },
      counts: { posted_active: 0, running_active: 0 },
      held_kobo: 0,
      earned_kobo: 0,
      attention: [],
      latest_open: [],
      verified_runners_nearby: [],
    }
  }

  return {
    user: {
      full_name: user.full_name,
      is_verified_student: Boolean(user.is_verified_student),
      has_payout_account: Boolean(user.has_payout_account),
      current_mode: user.current_mode || 'REQUESTING',
    },
    counts: { posted_active: 1, running_active: 0 },
    held_kobo: 200000,
    earned_kobo: 350000,
    attention: forcedState === 'busy' ? BUSY_ATTENTION : DEMO_ATTENTION,
    latest_open: buildDemoErrands(),
    verified_runners_nearby: DEMO_RUNNERS,
  }
}
