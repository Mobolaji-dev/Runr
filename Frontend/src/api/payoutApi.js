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

/**
 * Returns the active user's saved payout account (or null if not set yet).
 */
export function getSavedPayoutAccount() {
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
 * Loads supported Nigerian banks.
 * Backend contract: GET /banks -> [{ code, name }]
 */
export async function fetchBanks() {
  return apiClient.get('/banks')
}

/**
 * Saves the runner's verified payout account.
 * Backend verifies the details through Novac, then returns the confirmed name and last four digits.
 */
export async function savePayoutAccount({ bankCode, bankName, accountNumber }) {
  const digits = String(accountNumber || '').replace(/\D/g, '')
  const response = await apiClient.put('/me/payout-account', {
    bank_code: bankCode,
    account_number: digits,
  })
  if (
    !response ||
    typeof response.account_name !== 'string' ||
    typeof response.account_number_last4 !== 'string' ||
    typeof response.bank_code !== 'string'
  ) {
    throw { status: 503, code: 'HTTP_ERROR', error: { code: 'HTTP_ERROR' } }
  }
  return persistVerifiedPayoutAccount(response, bankName)
}

function persistVerifiedPayoutAccount(response, bankName) {
  const bank = NIGERIAN_BANKS.find((item) => item.code === response.bank_code)
  const saved = {
    bank_code: response.bank_code,
    bank_name: bankName || bank?.name || 'Bank',
    account_number_masked: `******${response.account_number_last4 || ''}`,
    account_name: response.account_name,
  }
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
