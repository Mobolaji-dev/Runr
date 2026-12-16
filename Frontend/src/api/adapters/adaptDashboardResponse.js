const VALID_ATTENTION_ACTIONS = new Set([
  'CONFIRM',
  'MARK_DONE',
  'FIX_PAYOUT',
  'UNDER_REVIEW',
])

const MAX_ATTENTION_ITEMS = 3
const MAX_LATEST_OPEN_ITEMS = 5
const MAX_VERIFIED_RUNNERS = 3

/**
 * Normalizes GET /me/dashboard (or mock) payloads into a safe DashboardData shape.
 * Caps list lengths, drops unknown attention actions, and defaults ASSUMED fields cleanly.
 */
export function adaptDashboardResponse(raw) {
  const source = raw && typeof raw === 'object' ? raw : {}
  const rawUser = source.user && typeof source.user === 'object' ? source.user : {}
  const rawCounts = source.counts && typeof source.counts === 'object' ? source.counts : {}

  const currentMode = rawUser.current_mode === 'RUNNING' ? 'RUNNING' : 'REQUESTING'

  const user = {
    full_name: typeof rawUser.full_name === 'string' ? rawUser.full_name : '',
    is_verified_student: Boolean(rawUser.is_verified_student),
    has_payout_account: Boolean(rawUser.has_payout_account),
    // ASSUMED field: defaults to REQUESTING when the backend omits it.
    current_mode: currentMode,
  }

  const counts = {
    posted_active: typeof rawCounts.posted_active === 'number' ? rawCounts.posted_active : 0,
    running_active: typeof rawCounts.running_active === 'number' ? rawCounts.running_active : 0,
  }

  const rawAttention = Array.isArray(source.attention) ? source.attention : []
  const attention = rawAttention
    .filter(
      (item) =>
        item &&
        typeof item === 'object' &&
        VALID_ATTENTION_ACTIONS.has(item.action) &&
        item.task_id !== undefined &&
        item.task_id !== null,
    )
    .slice(0, MAX_ATTENTION_ITEMS)
    .map((item) => ({
      task_id: item.task_id,
      title: typeof item.title === 'string' ? item.title : '',
      action: item.action,
      price_kobo: typeof item.price_kobo === 'number' ? item.price_kobo : 0,
    }))

  const rawLatestOpen = Array.isArray(source.latest_open) ? source.latest_open : []
  const latest_open = rawLatestOpen.slice(0, MAX_LATEST_OPEN_ITEMS)

  // ASSUMED field: empty array triggers the "No verified runners near you right now." state.
  const rawRunners = Array.isArray(source.verified_runners_nearby)
    ? source.verified_runners_nearby
    : []
  const verified_runners_nearby = rawRunners
    .filter((runner) => runner && typeof runner === 'object')
    .slice(0, MAX_VERIFIED_RUNNERS)
    .map((runner) => ({
      id: runner.id,
      full_name: typeof runner.full_name === 'string' ? runner.full_name : 'Runner',
      distance_km: typeof runner.distance_km === 'number' ? runner.distance_km : 0,
      avatar_url: typeof runner.avatar_url === 'string' && runner.avatar_url ? runner.avatar_url : null,
    }))

  return {
    user,
    counts,
    held_kobo: typeof source.held_kobo === 'number' ? source.held_kobo : 0,
    earned_kobo: typeof source.earned_kobo === 'number' ? source.earned_kobo : 0,
    attention,
    latest_open,
    verified_runners_nearby,
  }
}
