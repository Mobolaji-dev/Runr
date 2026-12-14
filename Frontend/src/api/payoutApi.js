import { isMockApiEnabled } from '../config/apiMode.js'
import { getStoredUser, setStoredUser } from '../utils/authToken.js'
import { apiClient } from './apiClient.js'

const NIGERIAN_BANKS = [
  { code: '058', name: 'Guaranty Trust Bank (GTBank)' },
  { code: '044', name: 'Access Bank' },
  { code: '057', name: 'Zenith Bank' },
  { code: '033', name: 'United Bank for Africa (UBA)' },
  { code: '011', name: 'First Bank of Nigeria' },
  { code: '999992', name: 'OPay' },
  { code: '50211', name: 'Kuda Bank' },
  { code: '50515', name: 'Moniepoint MFB' },
  { code: '999991', name: 'PalmPay' },
  { code: '070', name: 'Fidelity Bank' },
  { code: '035', name: 'Wema Bank' },
  { code: '232', name: 'Sterling Bank' },
]

// In-memory sandbox override so payout setup & gate testing work smoothly during a dev session.
let sandboxPayoutAccount = undefined

function delay(ms) {
  return new Promise((resolve) => window.setTimeout(resolve, ms))
}

/**
 * Returns the active user's saved payout account (or null if not set yet).
 */
export function getSavedPayoutAccount() {
  if (sandboxPayoutAccount !== undefined) {
    return sandboxPayoutAccount
  }
  const user = getStoredUser()
  if (user && user.has_payout_account && user.payout_account) {
    return user.payout_account
  }
  return null
}

/**
 * True if the current user has a confirmed payout destination saved.
 */
export function hasSavedPayoutAccount() {
  return Boolean(getSavedPayoutAccount())
}

/**
 * Dev/sandbox helper to clear the saved payout account so the runner gate can be tested easily.
 */
export function clearSandboxPayoutAccount() {
  sandboxPayoutAccount = null
  const user = getStoredUser()
  if (user) {
    setStoredUser({ ...user, has_payout_account: false, payout_account: null })
  }
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new Event('runr-payout-change'))
  }
}

/**
 * Loads supported Nigerian banks.
 * Backend contract: GET /banks -> [{ code, name }]
 */
export async function fetchBanks() {
  if (!isMockApiEnabled()) {
    return apiClient.get('/banks')
  }
  await delay(150)
  return NIGERIAN_BANKS
}

/**
 * Resolves a 10-digit NUBAN account number to the registered account holder name.
 * Backend contract: POST /me/payout-account/resolve { bank_code, account_number } -> { account_name }
 */
export async function resolvePayoutAccount({ bankCode, accountNumber }) {
  const digits = String(accountNumber || '').replace(/\D/g, '')
  if (!bankCode || digits.length !== 10) {
    throw {
      status: 400,
      code: 'VALIDATION_ERROR',
      message: 'Select a bank and enter a 10-digit account number.',
    }
  }

  if (!isMockApiEnabled()) {
    return apiClient.post('/me/payout-account/resolve', {
      bank_code: bankCode,
      account_number: digits,
    })
  }

  await delay(500)

  // Allow testing the not-found state with 0000000000
  if (digits === '0000000000') {
    throw {
      status: 400,
      code: 'ACCOUNT_NOT_FOUND',
      message: 'That account number didn’t match a bank account. Check the number and bank, then try again.',
    }
  }

  const user = getStoredUser()
  const baseName = user?.full_name ? user.full_name.toUpperCase() : 'AYO ADEYEMI'
  return {
    account_name: baseName,
    bank_code: bankCode,
    account_number: digits,
  }
}

/**
 * Saves the runner's verified payout account.
 * Backend contract: PUT /me/payout-account { bank_code, account_number, account_name, password? }
 */
export async function savePayoutAccount({ bankCode, bankName, accountNumber, accountName, password }) {
  const digits = String(accountNumber || '').replace(/\D/g, '')

  if (!isMockApiEnabled()) {
    return apiClient.post('/me/payout-account', {
      bank_code: bankCode,
      account_number: digits,
      account_name: accountName,
      ...(password ? { password } : {}),
    })
  }

  await delay(450)
  const resolvedBank = NIGERIAN_BANKS.find((b) => b.code === bankCode)
  const saved = {
    bank_code: bankCode,
    bank_name: bankName || resolvedBank?.name || 'Bank',
    account_number_masked: `******${digits.slice(-4)}`,
    account_name: accountName,
  }

  sandboxPayoutAccount = saved
  const user = getStoredUser()
  if (user) {
    setStoredUser({
      ...user,
      has_payout_account: true,
      payout_account: saved,
    })
  }

  if (typeof window !== 'undefined') {
    window.dispatchEvent(new Event('runr-payout-change'))
  }

  return { payout_account: saved }
}
