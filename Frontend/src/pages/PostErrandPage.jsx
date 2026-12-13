import { useId, useState } from 'react'
import { ArrowLeft, CalendarDays } from 'lucide-react'
import { Link } from 'react-router-dom'
import AppLayout from '../components/ui/AppLayout.jsx'
import BottomSheet from '../components/ui/BottomSheet.jsx'
import Button from '../components/ui/Button.jsx'
import Icon from '../components/ui/Icon.jsx'
import Input from '../components/ui/Input.jsx'
import { CATEGORY_LABELS } from '../utils/categoryLabels.js'
import { ROUTES } from '../routes.js'
import { getCurrentSessionUser } from '../api/authApi.js'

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
  const user = getCurrentSessionUser() || {}
  const [mode] = useState(() => {
    try { return window.localStorage.getItem('runr_preview_mode') || user.current_mode || 'REQUESTING' } catch { return user.current_mode || 'REQUESTING' }
  })
  const isDeadlineValid = Boolean(deadline) && new Date(deadline).getTime() > Date.now()
  const isValid = Boolean(title.trim() && category && description.trim() && meetingPoint.trim() && priceKobo > 0 && isDeadlineValid && understood)

  function handleSubmit(event) {
    event.preventDefault()
    setSubmitted(true)
    if (isValid) setPreviewOpen(true)
  }

  if (mode === 'RUNNING') {
    return (
      <AppLayout hideNav>
        <div className="flex min-h-[calc(100dvh-48px)] flex-col">
          <h1 className="text-display font-extrabold text-ink">Posting is off in Running mode</h1>
          <p className="mt-4 text-body leading-6 text-muted">Switch to Requesting in your profile to post a campus errand.</p>
          <div className="mt-6"><Button variant="secondary" to={ROUTES.PROFILE}>Go to profile</Button></div>
          <div className="mt-auto pb-4"><Button to={ROUTES.BROWSE}>Browse errands</Button></div>
        </div>
      </AppLayout>
    )
  }

  return (
    <AppLayout hideNav className="pt-3 pb-28">
      <div className="space-y-5">
        <header className="flex items-center justify-between gap-2">
          <Link to={ROUTES.HOME} className="inline-flex min-h-tap items-center gap-2 text-heading font-bold text-ink"><Icon icon={ArrowLeft} /> Market</Link>
          <span className="rounded-pill bg-primary-tint px-4 py-2 text-small font-bold text-primary-link">Requesting mode</span>
        </header>
        <div>
          <h1 className="text-display font-extrabold text-ink">Post an errand</h1>
          <p className="mt-2 text-body leading-6 text-muted">After payment is confirmed, we’ll alert verified runners closest to your meeting point.</p>
        </div>

        <form noValidate onSubmit={handleSubmit} className="space-y-4">
          <div>
            <div className="mb-2 flex items-center justify-between"><label htmlFor={`${idPrefix}-title`} className="text-body font-bold text-ink">Errand title</label><span className="text-small text-muted">{title.length} / 80</span></div>
            <Input id={`${idPrefix}-title`} variant="card" value={title} onChange={(event) => setTitle(event.target.value.slice(0, 80))} onBlur={() => setSubmitted(true)} placeholder="e.g. Collect a parcel" error={submitted && !title.trim() ? 'Enter an errand title.' : ''} />
          </div>
          <div>
            <label htmlFor={`${idPrefix}-category`} className="mb-2 block text-body font-bold text-ink">Category</label>
            <select id={`${idPrefix}-category`} value={category} onChange={(event) => setCategory(event.target.value)} onBlur={() => setSubmitted(true)} className="min-h-14 w-full rounded-md border border-line bg-surface px-4 text-body text-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-link">
              <option value="">Choose a category</option>
              {Object.entries(CATEGORY_LABELS).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
            </select>
            {submitted && !category && <p className="mt-1 text-small text-problem">Choose a category.</p>}
          </div>
          <div>
            <div className="mb-2 flex items-center justify-between"><label htmlFor={`${idPrefix}-description`} className="text-body font-bold text-ink">Description</label><span className="text-small text-muted">{description.length} / 500</span></div>
            <textarea id={`${idPrefix}-description`} value={description} onChange={(event) => setDescription(event.target.value.slice(0, 500))} onBlur={() => setSubmitted(true)} maxLength={500} rows={3} placeholder="What should the runner know?" className="min-h-28 w-full resize-y rounded-md border border-line bg-surface px-4 py-3 text-body text-ink placeholder:text-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-link" />
            {submitted && !description.trim() && <p className="mt-1 text-small text-problem">Add a short description.</p>}
          </div>
          <div>
            <label htmlFor={`${idPrefix}-point`} className="mb-2 block text-body font-bold text-ink">Meeting point</label>
            <Input id={`${idPrefix}-point`} variant="card" value={meetingPoint} onChange={(event) => setMeetingPoint(event.target.value)} onBlur={() => setSubmitted(true)} placeholder="e.g. Main gate" error={submitted && !meetingPoint.trim() ? 'Enter a meeting point.' : ''} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor={`${idPrefix}-price`} className="mb-2 block text-body font-bold text-ink">Price (₦)</label>
              <Input id={`${idPrefix}-price`} variant="card" type="amount" value={priceKobo} onChange={(amount) => setPriceKobo(amount)} onBlur={() => setSubmitted(true)} placeholder="Enter amount" error={submitted && !(priceKobo > 0) ? 'Enter an amount above ₦0.' : ''} />
            </div>
            <div>
              <label htmlFor={`${idPrefix}-deadline`} className="mb-2 block text-body font-bold text-ink">Deadline</label>
              <div className="relative">
                <input id={`${idPrefix}-deadline`} type="datetime-local" value={deadline} onChange={(event) => setDeadline(event.target.value)} onBlur={() => setSubmitted(true)} className="min-h-14 w-full min-w-0 rounded-md border border-line bg-surface px-3 pr-8 text-small text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-link" />
                <Icon icon={CalendarDays} className="pointer-events-none absolute right-2 top-4 bg-surface text-muted" />
              </div>
              {submitted && !isDeadlineValid && <p className="mt-1 text-small text-problem">Choose a future deadline.</p>}
            </div>
          </div>

          <fieldset className="rounded-lg bg-tint-green p-4">
            <legend className="text-heading font-bold text-on-primary-surface">Before you post</legend>
            <p className="mt-2 text-body leading-6 text-muted">No academic dishonesty, illegal items, or entering private rooms.</p>
            <label className="mt-3 flex min-h-tap cursor-pointer items-center gap-3 text-body font-bold text-on-primary-surface" onBlur={() => setSubmitted(true)}>
              <input type="checkbox" checked={understood} onChange={(event) => setUnderstood(event.target.checked)} className="h-6 w-6 accent-primary-link focus-visible:outline-2 focus-visible:outline-primary-link" />
              I understand
            </label>
          </fieldset>

          <div className="fixed inset-x-0 bottom-0 z-20 px-4 pb-[calc(16px+env(safe-area-inset-bottom))]">
            <div className="mx-auto max-w-app"><Button type="submit" disabled={!isValid} disabledReason={!isValid ? 'Complete the required fields and confirm the posting rules.' : undefined}>Continue to payment</Button></div>
          </div>
        </form>
      </div>
      <BottomSheet isOpen={isPreviewOpen} onClose={() => setPreviewOpen(false)} title="Errand ready for payment">
        <div className="space-y-4">
          <p className="text-body text-muted">This preview stops before payment. Your errand has not been posted and no payment has been taken.</p>
          <dl className="space-y-2 rounded-md bg-bg p-4 text-body"><div className="flex justify-between gap-3"><dt>Title</dt><dd className="text-right font-bold">{title}</dd></div><div className="flex justify-between gap-3"><dt>Price</dt><dd className="font-bold">₦{(priceKobo / 100).toLocaleString('en-NG')}</dd></div></dl>
          <Button variant="secondary" onClick={() => setPreviewOpen(false)}>Back to edit</Button>
        </div>
      </BottomSheet>
    </AppLayout>
  )
}

export default PostErrandPage
