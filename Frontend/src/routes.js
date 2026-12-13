/**
 * ASSUMED route constants for Runr.
 * Keep every route path in this single file so pages and components never hard-code paths.
 */
export const ROUTES = {
  HOME: '/',
  INTRO: '/start',
  SIGNUP_EMAIL: '/signup/email',
  SIGNUP_PASSWORD: '/signup/password',
  SIGNUP_NAME: '/signup/name',
  SIGNUP_PHONE: '/signup/phone',
  WELCOME: '/welcome',
  BROWSE: '/browse',
  MY_ERRANDS: '/my-errands',
  POST_ERRAND: '/post-errand',
  PROFILE: '/profile',
  EARNINGS: '/earnings',
  PAYOUT_ACCOUNT: '/payout-account',
  LOGIN: '/login',
  DEV_COMPONENTS: '/dev/components',
  GUEST_PREVIEW: '/guest-preview',
  GUEST_PROFILE: '/guest-profile',
}

/**
 * Returns the route path for a single errand detail screen (S06).
 * @param {string | number} id
 * @returns {string}
 */
export function errandDetailPath(id) {
  if (id === null || id === undefined || id === '') {
    return ROUTES.MY_ERRANDS
  }
  return `/errands/${id}`
}

/**
 * Returns the My Errands route filtered by role when provided.
 * @param {'poster' | 'runner' | 'POSTER' | 'RUNNER'} [role]
 * @returns {string}
 */
export function myErrandsPath(role) {
  if (!role) {
    return ROUTES.MY_ERRANDS
  }

  const normalized = String(role).toLowerCase()
  if (normalized === 'poster' || normalized === 'runner') {
    return `${ROUTES.MY_ERRANDS}?role=${normalized}`
  }

  return ROUTES.MY_ERRANDS
}

export function errandOffersPath(id) {
  return `${errandDetailPath(id)}/offers`
}

export function runnerAssignedPath(id, runner = 'amara') {
  return `${errandDetailPath(id)}/assigned?runner=${encodeURIComponent(runner)}`
}

export function counterofferPath(id) {
  return `${errandDetailPath(id)}/counteroffer`
}
