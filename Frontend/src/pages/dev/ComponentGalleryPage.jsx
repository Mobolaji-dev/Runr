import { useState } from 'react'
import { Inbox, Package } from 'lucide-react'
import AppLayout from '../../components/ui/AppLayout.jsx'
import Banner from '../../components/ui/Banner.jsx'
import BottomSheet from '../../components/ui/BottomSheet.jsx'
import Button from '../../components/ui/Button.jsx'
import CategoryChips from '../../components/ui/CategoryChips.jsx'
import Countdown from '../../components/ui/Countdown.jsx'
import EmptyState from '../../components/ui/EmptyState.jsx'
import ErrorState from '../../components/ui/ErrorState.jsx'
import Icon from '../../components/ui/Icon.jsx'
import Input from '../../components/ui/Input.jsx'
import MoneyStrip from '../../components/ui/MoneyStrip.jsx'
import ProgressStepper from '../../components/ui/ProgressStepper.jsx'
import Skeleton from '../../components/ui/Skeleton.jsx'
import StatusPill from '../../components/ui/StatusPill.jsx'
import TaskCard from '../../components/ui/TaskCard.jsx'
import TaskCardSkeleton from '../../components/ui/TaskCardSkeleton.jsx'
import VerifiedBadge from '../../components/ui/VerifiedBadge.jsx'
import { useToast } from '../../hooks/useToast.js'
import { ROUTES } from '../../routes.js'
import { formatNaira } from '../../utils/formatNaira.js'

const ALL_STATUSES = [
  { status: 'PENDING_PAYMENT', yourRole: 'POSTER' },
  { status: 'OPEN', yourRole: 'POSTER' },
  { status: 'ACCEPTED', yourRole: 'POSTER' },
  { status: 'SUBMITTED', yourRole: 'POSTER' },
  { status: 'SUBMITTED', yourRole: 'RUNNER' },
  { status: 'COMPLETED', yourRole: 'POSTER' },
  { status: 'DISPUTED', yourRole: 'POSTER' },
  { status: 'CANCELLED', yourRole: 'POSTER' },
  { status: 'EXPIRED', yourRole: 'POSTER' },
  { status: 'REFUNDED', yourRole: 'POSTER' },
]

const SAMPLE_BROWSE_TASK = {
  id: 'errand-101',
  title: 'Collect my package from the gate and bring it to Hall 3',
  price_kobo: 200000,
  category: 'PICKUP_DELIVERY',
  meeting_point: 'Hall 3 gate',
  deadline: new Date(Date.now() + 3 * 60 * 60 * 1000).toISOString(),
  status: 'OPEN',
  poster: {
    id: 'user-1',
    full_name: 'Ade O.',
    is_verified_student: true,
  },
  created_at: new Date().toISOString(),
}

const SAMPLE_MY_ERRAND_TASK = {
  id: 'errand-102',
  title: 'Print and bind 30 pages of project report at Sub',
  price_kobo: 205050,
  runner_receives_kobo: 185050,
  fee_kobo: 20000,
  category: 'PRINTING',
  meeting_point: 'Faculty of Science',
  deadline: new Date(Date.now() + 26 * 60 * 60 * 1000).toISOString(),
  status: 'SUBMITTED',
  payout_status: null,
  your_role: 'POSTER',
  allowed_actions: ['CONFIRM', 'REPORT'],
  poster: {
    id: 'user-2',
    full_name: 'Tolu A.',
    is_verified_student: false,
  },
  runner: {
    id: 'user-3',
    full_name: 'Chidi K.',
    is_verified_student: true,
  },
  created_at: new Date().toISOString(),
}

const SAMPLE_AUTO_RELEASE_FUTURE = new Date(
  Date.now() + (23 * 60 + 14) * 60 * 1000,
).toISOString()

const SAMPLE_AUTO_RELEASE_PAST = new Date(Date.now() - 60 * 1000).toISOString()

/**
 * Dev-only gallery rendering every shared UI component and state for visual, keyboard,
 * and accessibility verification. Excluded from production builds via import.meta.env.DEV.
 */
function ComponentGalleryPage() {
  const { showToast } = useToast()

  const [textValue, setTextValue] = useState('')
  const [passwordValue, setPasswordValue] = useState('CampusRunr1')
  const [phoneValue, setPhoneValue] = useState('8012345678')
  const [amountKobo, setAmountKobo] = useState(200000)
  const [selectedCategory, setSelectedCategory] = useState('PICKUP_DELIVERY')
  const [isSheetOpen, setIsSheetOpen] = useState(false)
  const [simPayoutStatus, setSimPayoutStatus] = useState('PENDING')

  return (
    <AppLayout>
      <div className="space-y-6">
        <header className="space-y-2">
          <h1 className="text-title text-ink">Runr component gallery</h1>
          <p className="text-body text-muted">
            Dev-only reference for shared tokens, typography, and component states.
          </p>
        </header>

        <section className="space-y-3 rounded-md border border-line bg-surface p-4">
          <h2 className="text-heading text-ink">Typography and Naira check</h2>
          <p className="text-amount text-ink">₦2,000</p>
          <p className="font-numbers text-heading text-ink">₦2,050.50 (tabular numbers)</p>
          <p className="text-body text-ink">Body text in Inter weight 500.</p>
          <p className="text-small text-muted">Small muted metadata text.</p>
          <p className="text-caption text-muted">Caption text (12px minimum).</p>
          <div className="flex flex-wrap items-center gap-3">
            <VerifiedBadge />
            <span className="inline-flex items-center gap-1.5 text-small text-ink">
              <Icon icon={Package} className="text-primary-link" />
              <span>24px Lucide outline icon</span>
            </span>
          </div>
        </section>

        <section className="space-y-3 rounded-md border border-line bg-surface p-4">
          <h2 className="text-heading text-ink">Buttons</h2>
          <Button variant="primary" onClick={() => showToast('Primary button clicked.')}>
            Request an errand
          </Button>
          <Button variant="secondary" onClick={() => showToast('Secondary button clicked.')}>
            Browse errands
          </Button>
          <Button variant="destructive" onClick={() => showToast('Destructive button clicked.')}>
            Cancel errand
          </Button>
          <Button variant="primary" isLoading>
            Confirm and release
          </Button>
          <Button
            variant="secondary"
            disabled
            disabledReason="Add your payout account first before accepting errands."
          >
            Accept errand
          </Button>
          <div className="flex flex-wrap items-center gap-4">
            <Button variant="text" to={ROUTES.HOME}>
              Back to home link
            </Button>
            <Button variant="text" disabled>
              Disabled text link
            </Button>
          </div>
        </section>

        <section className="space-y-4 rounded-md border border-line bg-surface p-4">
          <h2 className="text-heading text-ink">Inputs</h2>
          <Input
            label="Meeting point"
            placeholder="e.g. Hall 3 gate"
            hint="Pick a spot any student can find."
            value={textValue}
            onChange={(event) => setTextValue(event.target.value)}
          />
          <Input
            label="Password"
            type="password"
            value={passwordValue}
            onChange={(event) => setPasswordValue(event.target.value)}
            hint="At least 8 characters."
          />
          <Input
            label="Phone number"
            type="phone"
            value={phoneValue}
            onChange={(event) => setPhoneValue(event.target.value)}
            hint="Shared only after an errand is accepted."
          />
          <Input
            label="Errand price"
            type="amount"
            value={amountKobo}
            onChange={(nextKobo) => setAmountKobo(nextKobo)}
            hint={`Emitted kobo integer: ${amountKobo ?? 'null'} (${formatNaira(amountKobo ?? 0)})`}
          />
          <Input
            label="Account number"
            defaultValue="0123456789"
            error="We couldn't find that account. Check the bank and number."
          />
        </section>

        <section className="space-y-3 rounded-md border border-line bg-surface p-4">
          <h2 className="text-heading text-ink">Category chips</h2>
          <CategoryChips
            label="Errand category"
            value={selectedCategory}
            onChange={setSelectedCategory}
          />
        </section>

        <section className="space-y-3 rounded-md border border-line bg-surface p-4">
          <h2 className="text-heading text-ink">Status pills</h2>
          <ul className="flex flex-wrap gap-2">
            {ALL_STATUSES.map((item) => (
              <li key={`${item.status}-${item.yourRole}`}>
                <StatusPill status={item.status} yourRole={item.yourRole} />
              </li>
            ))}
          </ul>
        </section>

        <section className="space-y-3 rounded-md border border-line bg-surface p-4">
          <h2 className="text-heading text-ink">Money strip (poster and runner)</h2>
          <MoneyStrip
            status="OPEN"
            yourRole="POSTER"
            priceKobo={200000}
            runnerReceivesKobo={180000}
          />
          <MoneyStrip
            status="ACCEPTED"
            yourRole="RUNNER"
            priceKobo={200000}
            runnerReceivesKobo={180000}
          />
          <MoneyStrip
            status="COMPLETED"
            payoutStatus="PENDING"
            yourRole="POSTER"
            priceKobo={200000}
            runnerReceivesKobo={180000}
          />
          <MoneyStrip
            status="COMPLETED"
            payoutStatus="PENDING"
            yourRole="RUNNER"
            priceKobo={200000}
            runnerReceivesKobo={180000}
          />
          <MoneyStrip
            status="COMPLETED"
            payoutStatus="SUCCESS"
            yourRole="POSTER"
            priceKobo={200000}
            runnerReceivesKobo={180000}
          />
          <MoneyStrip
            status="COMPLETED"
            payoutStatus="SUCCESS"
            yourRole="RUNNER"
            priceKobo={200000}
            runnerReceivesKobo={180000}
            accountLast4="1234"
          />
          <MoneyStrip
            status="COMPLETED"
            payoutStatus="SUCCESS"
            yourRole="RUNNER"
            priceKobo={200000}
            runnerReceivesKobo={180000}
          />
          <MoneyStrip
            status="COMPLETED"
            payoutStatus="FAILED"
            yourRole="POSTER"
            priceKobo={200000}
            runnerReceivesKobo={180000}
          />
          <MoneyStrip
            status="COMPLETED"
            payoutStatus="FAILED"
            yourRole="RUNNER"
            priceKobo={200000}
            runnerReceivesKobo={180000}
          />
          <MoneyStrip
            status="DISPUTED"
            yourRole="POSTER"
            priceKobo={200000}
            runnerReceivesKobo={180000}
          />
          <MoneyStrip
            status="REFUNDED"
            yourRole="POSTER"
            priceKobo={200000}
            runnerReceivesKobo={180000}
          />
        </section>

        <section className="space-y-4 rounded-md border border-line bg-surface p-4">
          <h2 className="text-heading text-ink">Progress stepper</h2>

          <div className="space-y-2 rounded-sm border border-line p-3">
            <p className="text-small font-bold text-ink">
              Interactive release simulation ({simPayoutStatus})
            </p>
            <ProgressStepper
              status="COMPLETED"
              payoutStatus={simPayoutStatus}
              nextStepText={
                simPayoutStatus === 'SUCCESS'
                  ? 'Released to the runner.'
                  : 'Sending ₦1,800 to the runner.'
              }
            />
            <MoneyStrip
              status="COMPLETED"
              payoutStatus={simPayoutStatus}
              yourRole="RUNNER"
              priceKobo={200000}
              runnerReceivesKobo={180000}
              accountLast4="1234"
            />
            <div className="flex flex-wrap gap-2">
              <Button
                variant="secondary"
                onClick={() =>
                  setSimPayoutStatus((current) => (current === 'SUCCESS' ? 'PENDING' : 'SUCCESS'))
                }
              >
                {simPayoutStatus === 'SUCCESS' ? 'Reset to pending' : 'Simulate payout success'}
              </Button>
            </div>
          </div>

          <ProgressStepper
            status="OPEN"
            nextStepText="Waiting for a runner to accept."
          />
          <ProgressStepper
            status="ACCEPTED"
            nextStepText="Chidi K. is on the way."
          />
          <ProgressStepper
            status="SUBMITTED"
            nextStepText="Confirm within 23 hours or the money is released automatically."
          />
          <ProgressStepper
            status="COMPLETED"
            payoutStatus="SUCCESS"
            nextStepText="Mounted already released (no replay animation)."
          />
          <ProgressStepper
            status="DISPUTED"
            acceptedAt="2026-12-12T10:00:00Z"
            submittedAt="2026-12-12T11:00:00Z"
            nextStepText="Under review. Payment is paused."
          />
          <p className="text-small text-muted">
            Hidden stepper statuses (CANCELLED / EXPIRED / REFUNDED) render nothing:
          </p>
          <ProgressStepper status="CANCELLED" />
        </section>

        <section className="space-y-3">
          <h2 className="text-heading text-ink">Errand cards</h2>
          <TaskCard task={SAMPLE_BROWSE_TASK} variant="browse" />
          <TaskCard task={SAMPLE_MY_ERRAND_TASK} variant="myErrands" />
        </section>

        <section className="space-y-3">
          <h2 className="text-heading text-ink">Banners, toast, and bottom sheet</h2>
          <Banner
            tone="info"
            message="Add your payout account to get paid."
            actionLabel="Add account"
            to={ROUTES.PAYOUT_ACCOUNT}
          />
          <Banner
            tone="problem"
            message="Payout failed. Check your payout account."
            actionLabel="Update account"
            to={ROUTES.PAYOUT_ACCOUNT}
          />
          <div className="space-y-2">
            <Button variant="secondary" onClick={() => showToast('Payout account saved.')}>
              Show toast
            </Button>
            <Button variant="secondary" onClick={() => setIsSheetOpen(true)}>
              Open confirmation sheet
            </Button>
          </div>
        </section>

        <section className="space-y-3 rounded-md border border-line bg-surface p-4">
          <h2 className="text-heading text-ink">Countdown</h2>
          <Countdown autoReleaseAt={SAMPLE_AUTO_RELEASE_FUTURE} />
          <Countdown autoReleaseAt={SAMPLE_AUTO_RELEASE_PAST} />
        </section>

        <section className="space-y-3">
          <h2 className="text-heading text-ink">Skeletons (ST01)</h2>
          <div className="space-y-2 rounded-md border border-line bg-surface p-4">
            <Skeleton className="h-6 w-1/2 rounded-sm" />
            <Skeleton className="h-4 w-full rounded-sm" />
          </div>
          <TaskCardSkeleton />
          <TaskCardSkeleton showStatusPill showNextStep />
        </section>

        <section className="space-y-3">
          <h2 className="text-heading text-ink">Empty and error states (ST02–ST04)</h2>
          <EmptyState
            icon={Inbox}
            title="No errands yet"
            message="No errands yet. Request your first one."
            actionLabel="Request an errand"
            actionVariant="secondary"
            onAction={() => showToast('Navigate to post errand.')}
          />
          <ErrorState
            kind="noConnection"
            onAction={() => showToast('Retrying network request.')}
          />
          <ErrorState
            kind="sessionExpired"
            onAction={() => showToast('Opening login.')}
          />
          <ErrorState
            kind="serverError"
            onAction={() => showToast('Retrying server request.')}
          />
        </section>
      </div>

      <BottomSheet
        isOpen={isSheetOpen}
        onClose={() => setIsSheetOpen(false)}
        title="Confirm and release ₦2,000?"
      >
        <p className="text-body text-muted">
          Once you confirm, ₦1,800 will be sent to Chidi K. and cannot be reversed.
        </p>
        <div className="mt-6 space-y-3">
          <Button
            variant="secondary"
            onClick={() => {
              setIsSheetOpen(false)
              showToast('Payment released.')
            }}
          >
            Confirm and release
          </Button>
          <Button variant="text" onClick={() => setIsSheetOpen(false)}>
            Keep holding
          </Button>
        </div>
      </BottomSheet>
    </AppLayout>
  )
}

export default ComponentGalleryPage
