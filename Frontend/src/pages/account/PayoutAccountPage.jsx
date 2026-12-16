import { useEffect, useId, useState } from 'react'
import { AlertCircle, ArrowLeft, CheckCircle2, Landmark, Loader2, ShieldAlert } from 'lucide-react'
import { useLocation, useNavigate } from 'react-router-dom'
import {
  clearSandboxPayoutAccount,
  fetchBanks,
  getSavedPayoutAccount,
  resolvePayoutAccount,
  savePayoutAccount,
} from '../../api/payoutApi.js'
import AppLayout from '../../components/ui/AppLayout.jsx'
import Button from '../../components/ui/Button.jsx'
import Icon from '../../components/ui/Icon.jsx'
import Input from '../../components/ui/Input.jsx'
import { useToast } from '../../hooks/useToast.js'
import { ROUTES } from '../../routes.js'

/**
 * Payout account setup screen (Screen Spec S10 & runr_design.md Section 5.6).
 * Resolves the 10-digit NUBAN account name automatically and requires explicit
 * "Is this you?" confirmation before saving, because payouts can't be reversed.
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
  const [resolvedName, setResolvedName] = useState('')
  const [isResolving, setIsResolving] = useState(false)
  const [resolveError, setResolveError] = useState('')
  const [confirmedOwner, setConfirmedOwner] = useState(false)
  const [password, setPassword] = useState('')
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

  // Auto-resolve account name as soon as bank + 10 digits are entered (per Screen Spec S10).
  useEffect(() => {
    const digits = accountNumber.replace(/\D/g, '')
    if (!bankCode || digits.length !== 10) {
      setResolvedName('')
      setResolveError('')
      setConfirmedOwner(false)
      return undefined
    }

    let cancelled = false
    setIsResolving(true)
    setResolveError('')
    setResolvedName('')
    setConfirmedOwner(false)

    resolvePayoutAccount({ bankCode, accountNumber: digits })
      .then((res) => {
        if (!cancelled) {
          setResolvedName(res?.account_name || '')
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setResolveError(
            err?.message ||
              'That account number didn’t match a bank account. Check the number and bank, then try again.',
          )
        }
      })
      .finally(() => {
        if (!cancelled) {
          setIsResolving(false)
        }
      })

    return () => {
      cancelled = true
    }
  }, [bankCode, accountNumber])

  const selectedBank = banks.find((b) => b.code === bankCode)
  const digits = accountNumber.replace(/\D/g, '')
  const needsPassword = isUpdating
  const canSave = Boolean(
    bankCode &&
      digits.length === 10 &&
      resolvedName &&
      confirmedOwner &&
      (!needsPassword || password.trim().length > 0) &&
      !isResolving &&
      !isSaving,
  )

  function handleAccountChange(event) {
    const cleaned = event.target.value.replace(/\D/g, '').slice(0, 10)
    setAccountNumber(cleaned)
    setSaveError('')
  }

  async function handleSubmit(event) {
    event.preventDefault()
    if (!canSave) return

    setIsSaving(true)
    setSaveError('')
    try {
      await savePayoutAccount({
        bankCode,
        bankName: selectedBank?.name,
        accountNumber: digits,
        accountName: resolvedName,
        password: needsPassword ? password : undefined,
      })
      showToast('Payout account saved.')
      navigate(returnTo, { replace: true })
    } catch (err) {
      setSaveError(err?.message || 'Could not save your payout account. Try again.')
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
            {import.meta.env.DEV && (
              <button
                type="button"
                onClick={() => {
                  clearSandboxPayoutAccount()
                  showToast('Cleared payout account (sandbox).')
                  navigate(0)
                }}
                className="shrink-0 text-[11.5px] font-bold text-problem underline"
              >
                Remove (test)
              </button>
            )}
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
                className="h-11 w-full rounded-sm border border-line bg-bg px-3 text-[13.5px] font-medium text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-link"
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
                className={`font-numbers h-11 w-full rounded-sm border bg-bg px-3 text-[14px] font-bold tracking-[0.06em] text-ink placeholder:font-medium placeholder:tracking-normal placeholder:text-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-link ${
                  resolveError ? 'border-problem' : 'border-line'
                }`}
              />
              <p className="mt-1.5 text-[12px] font-medium text-muted">
                We automatically verify the account name once you enter all 10 digits.
              </p>
            </div>

            {/* Resolving Spinner */}
            {isResolving && (
              <div className="flex items-center gap-2 rounded-[12px] bg-bg px-3.5 py-3 text-[13px] font-medium text-muted">
                <Icon icon={Loader2} size={16} className="text-primary-link motion-safe:animate-spin" />
                <span>Looking up account name…</span>
              </div>
            )}

            {/* Resolve Error */}
            {resolveError && (
              <div
                role="alert"
                className="flex items-start gap-2 rounded-[12px] border border-problem bg-problem-tint px-3.5 py-3 text-[13px] font-medium text-ink"
              >
                <Icon icon={AlertCircle} size={17} className="mt-0.5 shrink-0 text-problem" />
                <span>{resolveError}</span>
              </div>
            )}
          </section>

          {/* Account Confirmation Block ("Is this you?" — runr_design.md Section 5.6) */}
          {resolvedName && (
            <section
              aria-labelledby="confirm-owner-heading"
              className="runr-pop-in space-y-3 rounded-[19px] border border-tint-green-accent bg-primary-tint p-4"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="text-[11px] font-bold tracking-[0.06em] uppercase text-primary-link">
                    Resolved account name
                  </p>
                  <p
                    id="confirm-owner-heading"
                    className="mt-1 text-[20px] leading-[24px] font-extrabold text-ink"
                  >
                    {resolvedName}
                  </p>
                  <p className="mt-0.5 text-[12px] font-medium text-muted">
                    {selectedBank?.name} · •••• {digits.slice(-4)}
                  </p>
                </div>
                <Icon icon={CheckCircle2} size={22} className="shrink-0 text-primary-link" />
              </div>

              <div className="flex items-start gap-2 rounded-[12px] bg-surface/75 px-3 py-2.5 text-[12px] leading-[17px] font-medium text-ink">
                <Icon icon={ShieldAlert} size={15} className="mt-0.5 shrink-0 text-primary-link" />
                <span>
                  <strong>Is this you?</strong> Check carefully — payouts sent to a wrong account
                  can’t be reversed.
                </span>
              </div>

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
          )}

          {/* Current password required only when replacing an existing account (Spec S10) */}
          {needsPassword && resolvedName && (
            <div className="rounded-[19px] border border-line bg-surface p-4">
              <Input
                id={`${idPrefix}-password`}
                type="password"
                label="Current password"
                placeholder="Enter your password to change account"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                hint="Required when updating an existing payout destination."
              />
            </div>
          )}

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
                {isUpdating ? 'Update payout account' : 'Save payout account'}
              </Button>
            </div>
          </div>
        </form>
      </div>
    </AppLayout>
  )
}

export default PayoutAccountPage
