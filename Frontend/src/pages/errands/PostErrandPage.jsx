import { useEffect, useId, useState } from 'react'
import { ArrowLeft, CalendarDays } from 'lucide-react'
import { Link } from 'react-router-dom'
import AppLayout from '../../components/ui/AppLayout.jsx'
import BottomSheet from '../../components/ui/BottomSheet.jsx'
import Button from '../../components/ui/Button.jsx'
import Icon from '../../components/ui/Icon.jsx'
import Input from '../../components/ui/Input.jsx'
import { CATEGORY_LABELS } from '../../utils/categoryLabels.js'
import { ROUTES } from '../../routes.js'
import { getCurrentSessionUser } from '../../api/authApi.js'
import { createTask, fetchTaskConfig } from '../../api/tasksApi.js'
import { startTaskCheckout } from '../../api/paymentsApi.js'
import { getErrorMessage } from '../../utils/getErrorMessage.js'

/**
 * Post an errand screen matching Figma node 40:1747 ("Runr · Post an errand").
 */
function PostErrandPage() {
  const idPrefix = useId()
  const [title, setTitle] = useState('')
  const [category, setCategory] = useState('')
  const [description, setDescription] = useState('')
  const [meetingPoint, setMeetingPoint] = useState('')
  const [priceKobo, setPriceKobo] = useState(null)
  const [deadline, setDeadline] = useState('')
  const [understood, setUnderstood] = useState(false)
  const [isPreviewOpen, setPreviewOpen] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const [isStartingCheckout, setIsStartingCheckout] = useState(false)
  const [checkoutError, setCheckoutError] = useState('')
  const [draftTaskId, setDraftTaskId] = useState('')
  const [deadlineError, setDeadlineError] = useState('')
  const [priceLimits, setPriceLimits] = useState({ min: 20000, max: 2000000 })
  const [categories, setCategories] = useState(Object.keys(CATEGORY_LABELS))

  const user = getCurrentSessionUser() || {}
  const [mode] = useState(() => {
    try {
      return window.localStorage.getItem('runr_preview_mode') || user.current_mode || 'REQUESTING'
    } catch {
      return user.current_mode || 'REQUESTING'
    }
  })

  useEffect(() => {
    fetchTaskConfig()
      .then((config) => {
        if (Number.isFinite(config?.min_price_kobo) && Number.isFinite(config?.max_price_kobo)) {
          setPriceLimits({ min: config.min_price_kobo, max: config.max_price_kobo })
        }
        if (Array.isArray(config?.categories)) setCategories(config.categories)
      })
      .catch(() => { })
  }, [])

  const deadlineTime = new Date(deadline).getTime()
  const isDeadlineValid = Boolean(deadline) && Number.isFinite(deadlineTime)
  const isValid = Boolean(
    title.trim().length >= 3 &&
    category &&
    description.trim().length >= 10 &&
    meetingPoint.trim().length >= 3 &&
    priceKobo >= priceLimits.min &&
    priceKobo <= priceLimits.max &&
    isDeadlineValid &&
    understood,
  )

  function isDeadlineWithinAllowedWindow() {
    const now = Date.now()
    return deadlineTime >= now + 60 * 60 * 1000 && deadlineTime <= now + 7 * 24 * 60 * 60 * 1000
  }

  function handleSubmit(event) {
    event.preventDefault()
    setSubmitted(true)
    if (isValid && isDeadlineWithinAllowedWindow()) {
      setDeadlineError('')
      setPreviewOpen(true)
      return
    }
    if (isDeadlineValid && !isDeadlineWithinAllowedWindow()) {
      setDeadlineError('Choose a deadline 1 hour to 7 days from now.')
    }
  }

  async function handleCreateAndCheckout() {
    if (!isValid || !isDeadlineWithinAllowedWindow() || isStartingCheckout) return
    setIsStartingCheckout(true)
    setCheckoutError('')
    try {
      let taskId = draftTaskId
      if (!taskId) {
        const created = await createTask({
          title: title.trim(),
          description: description.trim(),
          category,
          price_kobo: priceKobo,
          meeting_point: meetingPoint.trim(),
          deadline: new Date(deadline).toISOString(),
          accepted_rules: true,
        })
        taskId = created?.task?.id
        if (taskId) setDraftTaskId(taskId)
      }
      if (!taskId) throw new Error('The errand was created without an ID. Refresh your errands and try again.')
      const checkout = await startTaskCheckout(taskId)
      if (!checkout?.checkout_url || !checkout?.transaction_reference) {
        throw new Error('Checkout could not be started. Your draft is saved in My errands.')
      }
      window.sessionStorage.setItem('runr_pending_payment', JSON.stringify({
        taskId,
        transactionReference: checkout.transaction_reference,
      }))
      window.location.assign(checkout.checkout_url)
    } catch (error) {
      setCheckoutError(getErrorMessage(error))
      setIsStartingCheckout(false)
    }
  }

  if (mode === 'RUNNING') {
    return (
      <AppLayout hideNav className="px-6 pt-4">
        <div className="flex min-h-[calc(100dvh-48px)] flex-col">
          <h1 className="font-bricolage text-[34px] leading-[38px] font-extrabold tracking-[-1px] text-ink">
            Posting is off in Running mode
          </h1>
          <p className="mt-3 text-small leading-5 text-muted">
            Switch to Requesting in your profile to post a campus errand.
          </p>
          <div className="mt-6">
            <Button variant="secondary" to={ROUTES.PROFILE} className="h-[50px] rounded-[13px]">
              Go to profile
            </Button>
          </div>
          <div className="mt-auto pb-4">
            <Button to={ROUTES.BROWSE} className="h-[50px] rounded-[13px]">
              Browse errands
            </Button>
          </div>
        </div>
      </AppLayout>
    )
  }

  return (
    <AppLayout hideNav className="px-6 pt-3 pb-28">
      <div className="space-y-4">
        <header className="flex h-[44px] items-center justify-between gap-2">
          <Link
            to={ROUTES.HOME}
            className="inline-flex min-h-tap items-center gap-[7px] text-[13px] leading-[18px] font-bold text-ink focus-visible:outline-2 focus-visible:outline-primary-link"
          >
            <Icon icon={ArrowLeft} size={18} strokeWidth={2} />
            <span>Market</span>
          </Link>
          <span className="rounded-pill bg-tint-green px-2.5 py-1 text-[11px] leading-[15px] font-bold text-primary-link">
            Requesting mode
          </span>
        </header>

        <div className="space-y-1">
          <h1 className="font-bricolage text-[35px] leading-[39px] font-extrabold tracking-[-1px] text-ink">
            Post an errand
          </h1>
          <p className="text-[13px] leading-[19px] font-medium text-muted">
            After payment is confirmed, we’ll alert verified runners closest to your meeting point.
          </p>
        </div>

        <form noValidate onSubmit={handleSubmit} className="space-y-3.5 pt-1">
          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <label htmlFor={`${idPrefix}-title`} className="text-[13px] font-bold text-ink">
                Errand title
              </label>
              <span className="text-[11px] font-medium text-muted">{title.length} / 80</span>
            </div>
            <Input
              id={`${idPrefix}-title`}
              value={title}
              onChange={(event) => setTitle(event.target.value.slice(0, 80))}
              onBlur={() => setSubmitted(true)}
              placeholder="e.g. Collect a parcel"
              error={submitted && title.trim().length < 3 ? 'Use at least 3 characters for the title.' : ''}
            />
          </div>

          <div>
            <label htmlFor={`${idPrefix}-category`} className="mb-1.5 block text-[13px] font-bold text-ink">
              Category
            </label>
            <select
              id={`${idPrefix}-category`}
              value={category}
              onChange={(event) => setCategory(event.target.value)}
              onBlur={() => setSubmitted(true)}
              className="h-12 w-full rounded-sm border border-line bg-surface px-3 text-[16px] font-medium text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-link lg:h-11 lg:text-[13.5px]"
            >
              <option value="">Choose a category</option>
              {categories.map((value) => (
                <option key={value} value={value}>
                  {CATEGORY_LABELS[value] || value.replaceAll('_', ' ').toLowerCase()}
                </option>
              ))}
            </select>
            {submitted && !category && (
              <p className="mt-1 text-caption text-problem">Choose a category.</p>
            )}
          </div>

          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <label htmlFor={`${idPrefix}-description`} className="text-[13px] font-bold text-ink">
                Description
              </label>
              <span className="text-[11px] font-medium text-muted">{description.length} / 500</span>
            </div>
            <textarea
              id={`${idPrefix}-description`}
              value={description}
              onChange={(event) => setDescription(event.target.value.slice(0, 500))}
              onBlur={() => setSubmitted(true)}
              maxLength={500}
              rows={3}
              placeholder="What should the runner know?"
              className="min-h-[84px] w-full resize-y rounded-sm border border-line bg-surface px-3 py-2.5 text-[16px] leading-[22px] font-medium text-ink placeholder:text-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-link lg:text-[13.5px] lg:leading-[20px]"
            />
            {submitted && description.trim().length < 10 && (
              <p className="mt-1 text-caption text-problem">Add at least 10 characters of instructions.</p>
            )}
          </div>

          <div>
            <label htmlFor={`${idPrefix}-point`} className="mb-1.5 block text-[13px] font-bold text-ink">
              Meeting point
            </label>
            <Input
              id={`${idPrefix}-point`}
              value={meetingPoint}
              onChange={(event) => setMeetingPoint(event.target.value)}
              onBlur={() => setSubmitted(true)}
              placeholder="e.g. Main gate"
              error={submitted && meetingPoint.trim().length < 3 ? 'Enter a meeting point (at least 3 characters).' : ''}
            />
          </div>

          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 sm:gap-3">
            <div>
              <label htmlFor={`${idPrefix}-price`} className="mb-1.5 block text-[13px] font-bold text-ink">
                Price (₦)
              </label>
              <Input
                id={`${idPrefix}-price`}
                type="amount"
                value={priceKobo}
                onChange={(amount) => setPriceKobo(amount)}
                onBlur={() => setSubmitted(true)}
                placeholder="Enter amount"
                error={submitted && !(priceKobo >= priceLimits.min && priceKobo <= priceLimits.max)
                  ? `Enter an amount from ₦${(priceLimits.min / 100).toLocaleString('en-NG')} to ₦${(priceLimits.max / 100).toLocaleString('en-NG')}.`
                  : ''}
              />
            </div>
            <div>
              <label htmlFor={`${idPrefix}-deadline`} className="mb-1.5 block text-[13px] font-bold text-ink">
                Deadline
              </label>
              <div className="relative">
                <input
                  id={`${idPrefix}-deadline`}
                  type="datetime-local"
                  value={deadline}
                  onChange={(event) => setDeadline(event.target.value)}
                  onBlur={() => setSubmitted(true)}
                  className="h-12 w-full min-w-0 rounded-sm border border-line bg-surface px-3 pr-9 text-[16px] font-medium text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-link lg:h-11 lg:text-[13px]"
                />
                <Icon
                  icon={CalendarDays}
                  size={16}
                  className="pointer-events-none absolute right-3 top-4 bg-surface text-muted lg:top-3.5"
                />
              </div>
              {submitted && !isDeadlineValid && (
                <p className="mt-1 text-caption text-problem">Choose a deadline 1 hour to 7 days from now.</p>
              )}
              {deadlineError && <p className="mt-1 text-caption text-problem">{deadlineError}</p>}
            </div>
          </div>

          <fieldset className="rounded-[15px] bg-tint-green px-4 py-3.5">
            <legend className="sr-only">Before you post</legend>
            <p className="text-[13px] leading-[18px] font-bold text-on-primary-surface">
              Before you post
            </p>
            <p className="mt-1 text-[12.5px] leading-[18px] font-medium text-muted">
              No academic dishonesty, illegal items, or entering private rooms.
            </p>
            <label
              className="mt-2.5 flex min-h-[36px] cursor-pointer items-center gap-2.5 text-[13px] font-bold text-on-primary-surface"
              onBlur={() => setSubmitted(true)}
            >
              <input
                type="checkbox"
                checked={understood}
                onChange={(event) => setUnderstood(event.target.checked)}
                className="h-[18px] w-[18px] rounded-[4px] accent-primary-link focus-visible:outline-2 focus-visible:outline-primary-link"
              />
              I understand
            </label>
          </fieldset>

          <div className="fixed inset-x-0 bottom-0 z-20 bg-bg/90 px-6 pt-2 pb-[calc(16px+env(safe-area-inset-bottom))] backdrop-blur-xs lg:static lg:bg-transparent lg:px-0 lg:pt-2 lg:pb-0 lg:backdrop-blur-none">
            <div className="mx-auto max-w-app lg:max-w-none">
              <Button
                type="submit"
                disabled={!isValid}
                className="h-[50px] rounded-[13px] text-[15px]"
              >
                Continue to payment
              </Button>
            </div>
          </div>
        </form>
      </div>

      <BottomSheet
        isOpen={isPreviewOpen}
        onClose={() => setPreviewOpen(false)}
        title="Errand ready for payment"
      >
        <div className="space-y-4">
          <p className="text-small text-muted">
            Your errand will stay private until payment is verified. Checkout opens securely with Novac.
          </p>
          <dl className="space-y-2 rounded-md bg-bg p-4 text-small">
            <div className="flex justify-between gap-3">
              <dt className="text-muted">Title</dt>
              <dd className="text-right font-bold text-ink">{title}</dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt className="text-muted">Price</dt>
              <dd className="font-numbers font-bold text-ink">
                ₦{(priceKobo / 100).toLocaleString('en-NG')}
              </dd>
            </div>
          </dl>
          {checkoutError && <p role="alert" className="rounded-md bg-problem-tint p-3 text-small text-ink">{checkoutError}</p>}
          <Button onClick={handleCreateAndCheckout} isLoading={isStartingCheckout}>
            Continue to Novac checkout
          </Button>
          <Button variant="secondary" onClick={() => setPreviewOpen(false)} disabled={isStartingCheckout}>
            Back to edit
          </Button>
        </div>
      </BottomSheet>
    </AppLayout>
  )
}

export default PostErrandPage
