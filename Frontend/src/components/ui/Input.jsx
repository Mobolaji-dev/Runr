import { useId, useState } from 'react'
import { AlertCircle, Eye, EyeOff } from 'lucide-react'
import Icon from './Icon.jsx'

/**
 * Formats a numeric string with thousands commas while preserving an optional decimal point
 * and up to two kobo decimal places during typing.
 */
function formatAmountDisplay(rawText) {
  const cleaned = String(rawText ?? '').replace(/[^\d.]/g, '')
  if (!cleaned) {
    return ''
  }

  const firstDotIndex = cleaned.indexOf('.')
  let integerPart = cleaned
  let decimalPart = null

  if (firstDotIndex !== -1) {
    integerPart = cleaned.slice(0, firstDotIndex)
    decimalPart = cleaned.slice(firstDotIndex + 1).replace(/\./g, '').slice(0, 2)
  }

  const normalizedInt = integerPart.replace(/^0+(?=\d)/, '') || (integerPart ? '0' : '0')
  const formattedInt = Number(normalizedInt).toLocaleString('en-NG')

  if (decimalPart !== null) {
    return `${formattedInt}.${decimalPart}`
  }

  return formattedInt
}

/**
 * Parses a formatted Naira input string into an integer kobo value (or null if empty).
 */
function parseDisplayToKobo(displayText) {
  const stripped = String(displayText ?? '').replace(/,/g, '').trim()
  if (!stripped || stripped === '.') {
    return null
  }

  const parsed = Number(stripped)
  if (!Number.isFinite(parsed)) {
    return null
  }

  return Math.round(parsed * 100)
}

/**
 * Converts an integer kobo value into an editable Naira string with commas.
 */
function koboToDisplay(kobo) {
  if (typeof kobo !== 'number' || !Number.isFinite(kobo)) {
    return ''
  }

  const whole = Math.floor(Math.abs(kobo) / 100)
  const remainder = Math.abs(kobo) % 100
  const formattedWhole = whole.toLocaleString('en-NG')

  if (remainder === 0) {
    return formattedWhole
  }

  return `${formattedWhole}.${String(remainder).padStart(2, '0')}`
}

/**
 * Shared accessible form input supporting `default`, `underline`, and `card` variants,
 * and `text`, `email`, `password`, `phone` (+234), and `amount` (₦) types.
 *
 * Amount contract:
 * When `type="amount"`, `value` (when controlled) is an integer in kobo (or null/""),
 * and `onChange(koboOrNull, formattedDisplay)` emits the integer kobo amount as its first argument.
 */
function Input({
  id,
  label,
  variant = 'default',
  type = 'text',
  hint,
  error,
  leadingIcon,
  leadingAddon,
  inputRef,
  value,
  defaultValue,
  onChange,
  disabled = false,
  className = '',
  ...rest
}) {
  const generatedId = useId()
  const inputId = id || generatedId
  const hintId = `${inputId}-hint`
  const errorId = `${inputId}-error`

  const [isPasswordVisible, setIsPasswordVisible] = useState(false)
  const [amountDraft, setAmountDraft] = useState(() => {
    if (type !== 'amount') {
      return ''
    }
    if (typeof value === 'number') {
      return koboToDisplay(value)
    }
    if (typeof defaultValue === 'number') {
      return koboToDisplay(defaultValue)
    }
    return ''
  })

  const describedByIds = []
  if (hint) {
    describedByIds.push(hintId)
  }
  if (error) {
    describedByIds.push(errorId)
  }
  const ariaDescribedBy = describedByIds.length > 0 ? describedByIds.join(' ') : undefined

  let resolvedInputType = type
  if (type === 'password') {
    resolvedInputType = isPasswordVisible ? 'text' : 'password'
  } else if (type === 'phone') {
    resolvedInputType = 'tel'
  } else if (type === 'amount') {
    resolvedInputType = 'text'
  }

  // Keep controlled kobo value in sync while preserving trailing decimal points during active edits.
  let displayedAmount = amountDraft
  if (type === 'amount' && value !== undefined) {
    if (value === null || value === '') {
      displayedAmount = ''
    } else if (typeof value === 'number' && parseDisplayToKobo(amountDraft) !== value) {
      displayedAmount = koboToDisplay(value)
    }
  }

  function handleAmountChange(event) {
    const formatted = formatAmountDisplay(event.target.value)
    setAmountDraft(formatted)
    if (onChange) {
      onChange(parseDisplayToKobo(formatted), formatted)
    }
  }

  const hasError = Boolean(error)

  const inputProps =
    type === 'amount'
      ? {
          value: displayedAmount,
          onChange: handleAmountChange,
          inputMode: 'decimal',
        }
      : {
          value,
          defaultValue,
          onChange,
          inputMode: type === 'phone' ? 'tel' : rest.inputMode,
        }

  const passwordToggle = type === 'password' && (
    <button
      type="button"
      disabled={disabled}
      onClick={() => setIsPasswordVisible((visible) => !visible)}
      aria-label={isPasswordVisible ? 'Hide password' : 'Show password'}
      aria-pressed={isPasswordVisible}
      className={`inline-flex min-h-tap min-w-tap shrink-0 items-center rounded-sm text-muted hover:text-ink ${
        variant === 'underline' ? 'justify-end' : 'justify-center'
      }`}
    >
      <Icon icon={isPasswordVisible ? EyeOff : Eye} size={variant === 'underline' ? 22 : 24} />
    </button>
  )

  const errorBlock = (
    <div aria-live="polite" className="min-h-0">
      {hasError && (
        <p id={errorId} className="mt-2 flex items-start gap-1.5 text-small text-problem">
          <Icon icon={AlertCircle} className="text-problem" />
          <span className="min-w-0 flex-1">{error}</span>
        </p>
      )}
    </div>
  )

  const hintBlock = hint && (
    <p id={hintId} className="mt-1.5 text-small text-muted">
      {hint}
    </p>
  )

  if (variant === 'underline') {
    const underlineBorderClass = hasError
      ? 'border-b-2 border-problem'
      : 'border-b border-muted/80 focus-within:border-b-2 focus-within:border-primary-link'

    return (
      <div className={`w-full ${className}`.trim()}>
        {label && (
          <label htmlFor={inputId} className="mb-1.5 block text-small font-bold text-ink">
            {label}
          </label>
        )}

        <div
          className={`flex min-h-[56px] w-full items-center gap-3 transition-colors duration-150 ease-out ${underlineBorderClass}`}
        >
          {leadingIcon && (
            <span className="shrink-0 text-muted" aria-hidden="true">
              <Icon icon={leadingIcon} size={22} />
            </span>
          )}

          {leadingAddon}

          <input
            ref={inputRef}
            id={inputId}
            type={resolvedInputType}
            disabled={disabled}
            aria-invalid={hasError || undefined}
            aria-describedby={ariaDescribedBy}
            className="min-h-[52px] w-full min-w-0 flex-1 bg-transparent text-[16px] leading-[22px] font-medium text-ink placeholder:text-muted focus:outline-none lg:text-[14.5px] lg:leading-[20px]"
            {...rest}
            {...inputProps}
          />

          {passwordToggle}
        </div>

        {hintBlock}
        {errorBlock}
      </div>
    )
  }

  if (variant === 'card') {
    const cardBorderClass = hasError
      ? 'border-problem'
      : 'border-line focus-within:border-primary-link'
    const cardBgClass = disabled ? 'bg-sunken text-muted cursor-not-allowed' : 'bg-bg text-ink'

    return (
      <div className={`w-full ${className}`.trim()}>
        <div
          className={`flex min-h-[76px] w-full items-center gap-3 rounded-md border py-2.5 pl-[14px] ${
            type === 'password' ? 'pr-[10px]' : 'pr-4'
          } transition-colors duration-150 ease-out ${cardBorderClass} ${cardBgClass}`}
        >
          {leadingIcon && (
            <span
              className="flex h-[38px] w-[38px] shrink-0 items-center justify-center rounded-[10px] bg-primary-tint text-ink"
              aria-hidden="true"
            >
              <Icon icon={leadingIcon} size={22} />
            </span>
          )}

          <div className="min-w-0 flex-1">
            {label && (
              <label
                htmlFor={inputId}
                className="block text-[12px] leading-[16px] font-bold text-ink"
              >
                {label}
              </label>
            )}
            <input
              ref={inputRef}
              id={inputId}
              type={resolvedInputType}
              disabled={disabled}
              aria-invalid={hasError || undefined}
              aria-describedby={ariaDescribedBy}
              className="mt-[2px] w-full min-w-0 bg-transparent text-[16px] leading-[22px] font-medium text-ink placeholder:text-muted focus:outline-none lg:text-[13.5px] lg:leading-[20px]"
              {...rest}
              {...inputProps}
            />
          </div>

          {passwordToggle}
        </div>

        {hintBlock}
        {errorBlock}
      </div>
    )
  }

  const borderClass = hasError ? 'border-problem' : 'border-line'
  const backgroundClass = disabled ? 'bg-sunken text-muted cursor-not-allowed' : 'bg-surface text-ink'

  return (
    <div className={`w-full ${className}`.trim()}>
      {label && (
        <label htmlFor={inputId} className="mb-1.5 block text-small font-bold text-ink">
          {label}
        </label>
      )}

      <div
        className={`flex min-h-tap w-full items-center rounded-sm border ${borderClass} ${backgroundClass} transition-colors duration-150 ease-out`}
      >
        {type === 'phone' && (
          <span
            className="select-none border-r border-line px-2.5 text-[13px] font-medium text-muted"
            aria-hidden="true"
          >
            +234
          </span>
        )}

        {type === 'amount' && (
          <span
            className="font-numbers select-none border-r border-line px-2.5 text-[13.5px] font-bold text-ink"
            aria-hidden="true"
          >
            ₦
          </span>
        )}

        <input
          ref={inputRef}
          id={inputId}
          type={resolvedInputType}
          disabled={disabled}
          aria-invalid={hasError || undefined}
          aria-describedby={ariaDescribedBy}
          className={`min-h-[46px] w-full min-w-0 flex-1 bg-transparent px-3 text-[16px] leading-[22px] text-ink placeholder:text-muted focus:outline-none lg:min-h-[44px] lg:text-[13.5px] lg:leading-[20px] ${
            type === 'amount' ? 'font-numbers font-bold' : 'font-medium'
          }`.trim()}
          {...rest}
          {...inputProps}
        />

        {passwordToggle}
      </div>

      {hintBlock}
      {errorBlock}
    </div>
  )
}

export default Input
