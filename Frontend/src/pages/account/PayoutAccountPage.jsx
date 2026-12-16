import { useEffect, useId, useState } from 'react'
import { ArrowLeft, Landmark } from 'lucide-react'
import { useLocation, useNavigate } from 'react-router-dom'
import {
  fetchBanks,
  getSavedPayoutAccount,
  savePayoutAccount,
} from '../../api/payoutApi.js'
import AppLayout from '../../components/ui/AppLayout.jsx'
import Button from '../../components/ui/Button.jsx'
import Icon from '../../components/ui/Icon.jsx'
import { useToast } from '../../hooks/useToast.js'
import { ROUTES } from '../../routes.js'
import { getErrorMessage } from '../../utils/getErrorMessage.js'

/**
 * Payout account setup screen (Screen Spec S10 & runr_design.md Section 5.6).
 * Submits bank and account details to the backend, which verifies the owner through Novac.
 */
function PayoutAccountPage() {
  const idPrefix = useId()
  const navigate = useNavigate()
  const location = useLocation()
  const { showToast } = useToast()

  const existingAccount = getSavedPayoutAccount()
  const isUpdating = Boolean(existingAccount)
  const returnTo = location.state?.returnTo || ROUTES.PROFILE
  const gateReason = location.state?.reason || ''

  const [banks, setBanks] = useState([])
  const [bankCode, setBankCode] = useState(existingAccount?.bank_code || '')
  const [accountNumber, setAccountNumber] = useState('')
  const [confirmedOwner, setConfirmedOwner] = useState(false)
  const [isSaving, setIsSaving] = useState(false)
  const [saveError, setSaveError] = useState('')

  useEffect(() => {
    let cancelled = false
    fetchBanks()
      .then((list) => {
        if (!cancelled && Array.isArray(list)) {
          setBanks(list)
        }
      })
      .catch(() => {})
    return () => {
      cancelled = true
    }
  }, [])

  const digits = accountNumber.replace(/\D/g, '')
  const canSave = Boolean(
    bankCode &&
      digits.length === 10 &&
      confirmedOwner &&
      !isSaving,
  )

  function handleAccountChange(event) {
    const cleaned = event.target.value.replace(/\D/g, '').slice(0, 10)
    setAccountNumber(cleaned)
    setSaveError('')
    setConfirmedOwner(false)
  }

  async function handleSubmit(event) {
    event.preventDefault()
    if (!canSave) return

    setIsSaving(true)
    setSaveError('')
    try {
      const saved = await savePayoutAccount({
        bankCode,
        bankName: banks.find((bank) => bank.code === bankCode)?.name,
        accountNumber: digits,
      })
      showToast(`Payout account saved for ${saved.payout_account.account_name}.`)
      navigate(returnTo, { replace: true })
    } catch (err) {
      setSaveError(getErrorMessage(err))
      setIsSaving(false)
    }
  }

  return (
    <AppLayout hideNav className="px-6 pt-3 pb-32">
      <div className="space-y-4">
        <header className="flex h-[44px] items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="inline-flex min-h-tap items-center gap-[7px] text-[13px] leading-[18px] font-bold text-ink focus-visible:outline-2 focus-visible:outline-primary-link"
          >
            <Icon icon={ArrowLeft} size={18} strokeWidth={2} />
            <span>Back</span>
          </button>
          <span className="rounded-pill bg-tint-green px-2.5 py-1 text-[11px] leading-[15px] font-bold text-primary-link">
            Payout setup
          </span>
        </header>

        <div className="space-y-1.5">
          <h1 className="font-bricolage text-[34px] leading-[38px] font-extrabold tracking-[-1px] text-ink">
            {isUpdating ? 'Update payout account' : 'Add payout account'}
          </h1>
          <p className="text-[14px] leading-[21px] font-medium text-muted">
            This is where your runner earnings and any refunds are sent.
          </p>
        </div>

        {gateReason && (
          <div
            role="status"
            className="flex items-start gap-2.5 rounded-[15px] bg-held-tint px-4 py-3 text-[13px] leading-[19px] font-medium text-held"
          >
            <Icon icon={Landmark} size={18} className="mt-0.5 shrink-0" />
            <p>{gateReason}</p>
          </div>
        )}

        {isUpdating && existingAccount && (
          <div className="flex items-center justify-between gap-3 rounded-[15px] border border-line bg-surface px-4 py-3 text-[13px]">
            <div className="min-w-0">
              <p className="text-[11px] font-medium text-muted">Current payout account</p>
              <p className="truncate font-bold text-ink">
                {existingAccount.bank_name} · •••• {existingAccount.account_number_masked.slice(-4)}
              </p>
              <p className="text-[12px] font-medium text-muted">{existingAccount.account_name}</p>
            </div>
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          <section className="space-y-4 rounded-[19px] border border-line bg-surface p-4">
            {/* Bank Select */}
            <div>
              <label htmlFor={`${idPrefix}-bank`} className="mb-1.5 block text-[13px] font-bold text-ink">
                Bank name
              </label>
              <select
                id={`${idPrefix}-bank`}
                value={bankCode}
                onChange={(event) => {
                  setBankCode(event.target.value)
                  setSaveError('')
                }}
                className="h-12 w-full rounded-sm border border-line bg-bg px-3 text-[16px] font-medium text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-link lg:h-11 lg:text-[13.5px]"
              >
                <option value="">Select your bank</option>
                {banks.map((bank) => (
                  <option key={bank.code} value={bank.code}>
                    {bank.name}
                  </option>
                ))}
              </select>
            </div>

            {/* 10-Digit Account Number */}
            <div>
              <div className="mb-1.5 flex items-center justify-between">
                <label htmlFor={`${idPrefix}-acct`} className="text-[13px] font-bold text-ink">
                  Account number
                </label>
                <span className="font-numbers text-[11px] font-medium text-muted">
                  {digits.length} / 10 digits
                </span>
              </div>
              <input
                id={`${idPrefix}-acct`}
                type="text"
                inputMode="numeric"
                maxLength={10}
                value={accountNumber}
                onChange={handleAccountChange}
                placeholder="0123456789"
                className={`font-numbers h-12 w-full rounded-sm border bg-bg px-3 text-[16px] font-bold tracking-[0.06em] text-ink placeholder:font-medium placeholder:tracking-normal placeholder:text-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-link lg:h-11 lg:text-[14px] ${
                  resolveError ? 'border-problem' : 'border-line'
                }`}
              />
              <p className="mt-1.5 text-[12px] font-medium text-muted">
                Runr verifies these details with your bank before saving them.
              </p>
            </div>
          </section>

          <section className="space-y-3 rounded-[19px] border border-tint-green-accent bg-primary-tint p-4">
              <p className="text-[13px] leading-[19px] font-medium text-ink">
                Confirm that the bank and account number are yours. The bank will verify the account name before Runr saves the payout details.
              </p>
              <label className="flex min-h-[44px] cursor-pointer items-center gap-2.5 text-[13.5px] font-bold text-on-primary-surface">
                <input
                  type="checkbox"
                  checked={confirmedOwner}
                  onChange={(event) => setConfirmedOwner(event.target.checked)}
                  className="h-5 w-5 rounded-[4px] accent-primary-link focus-visible:outline-2 focus-visible:outline-primary-link"
                />
                <span>Yes, this is my bank account</span>
              </label>
          </section>

          {saveError && (
            <p
              role="alert"
              className="rounded-[14px] border border-problem bg-problem-tint px-4 py-3 text-small font-medium text-ink"
            >
              {saveError}
            </p>
          )}

          <div className="fixed inset-x-0 bottom-0 z-20 bg-bg/95 px-6 pt-2 pb-[calc(16px+env(safe-area-inset-bottom))] backdrop-blur-xs">
            <div className="mx-auto max-w-app">
              <Button
                type="submit"
                disabled={!canSave}
                isLoading={isSaving}
                className="h-[50px] rounded-[13px] text-[15px]"
              >
                {isUpdating ? 'Verify and update payout account' : 'Verify and save payout account'}
              </Button>
            </div>
          </div>
        </form>
      </div>
    </AppLayout>
  )
}

export default PayoutAccountPage
