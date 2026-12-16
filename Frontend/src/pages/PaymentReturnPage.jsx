import { useEffect, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { startTaskCheckout, verifyTaskPayment } from '../api/paymentsApi.js'
import AppLayout from '../components/ui/AppLayout.jsx'
import Button from '../components/ui/Button.jsx'
import Skeleton from '../components/ui/Skeleton.jsx'
import { ROUTES } from '../routes.js'
import { getErrorMessage } from '../utils/getErrorMessage.js'

function readPendingPayment() {
  try {
    const value = window.sessionStorage.getItem('runr_pending_payment')
    return value ? JSON.parse(value) : {}
  } catch {
    return {}
  }
}

function PaymentReturnPage() {
  const [params] = useSearchParams()
  const navigate = useNavigate()
  const pendingPayment = readPendingPayment()

  const taskId = params.get('task_id') || params.get('taskId') || pendingPayment.taskId
  const reference =
    params.get('transaction_reference') ||
    params.get('reference') ||
    params.get('ref') ||
    pendingPayment.transactionReference
  const [isChecking, setIsChecking] = useState(Boolean(taskId && reference))
  const [isRetrying, setIsRetrying] = useState(false)
  const [isPending, setIsPending] = useState(false)
  const [message, setMessage] = useState(
    taskId && reference
      ? ''
      : 'We could not find the checkout reference. Open My errands and retry payment for your draft.',
  )

  useEffect(() => {
    let cancelled = false
    if (!taskId || !reference) {
      return undefined
    }

    verifyTaskPayment(taskId, reference)
      .then((result) => {
        if (cancelled) return
        if (result?.payment_status === 'SUCCESSFUL' && result?.task_status === 'OPEN') {
          window.sessionStorage.removeItem('runr_pending_payment')
          navigate(ROUTES.MY_ERRANDS, { replace: true, state: { paymentVerified: true } })
          return
        }
        setMessage(
          result?.payment_status === 'PENDING'
            ? 'Payment is still processing. Check again in a moment.'
            : 'Payment was not confirmed. You can retry checkout from your errand draft.',
        )
        setIsPending(result?.payment_status === 'PENDING')
        setIsChecking(false)
      })
      .catch((error) => {
        if (cancelled) return
        setMessage(getErrorMessage(error))
        setIsChecking(false)
      })

    return () => { cancelled = true }
  }, [taskId, reference, navigate])

  async function retryCheckout() {
    if (!taskId || isRetrying) return
    setIsRetrying(true)
    setMessage('')
    try {
      const checkout = await startTaskCheckout(taskId)
      window.sessionStorage.setItem('runr_pending_payment', JSON.stringify({
        taskId,
        transactionReference: checkout.transaction_reference,
      }))
      window.location.assign(checkout.checkout_url)
    } catch (error) {
      setMessage(getErrorMessage(error))
      setIsRetrying(false)
    }
  }

  async function checkPaymentAgain() {
    if (!taskId || !reference || isChecking) return
    setIsChecking(true)
    setMessage('')
    try {
      const result = await verifyTaskPayment(taskId, reference)
      if (result?.payment_status === 'SUCCESSFUL' && result?.task_status === 'OPEN') {
        window.sessionStorage.removeItem('runr_pending_payment')
        navigate(ROUTES.MY_ERRANDS, { replace: true, state: { paymentVerified: true } })
        return
      }
      setIsPending(result?.payment_status === 'PENDING')
      setMessage(result?.payment_status === 'PENDING'
        ? 'Payment is still processing. Check again in a moment.'
        : 'Payment was not confirmed. You can retry checkout from your errand draft.')
    } catch (error) {
      setMessage(getErrorMessage(error))
    } finally {
      setIsChecking(false)
    }
  }

  return (
    <AppLayout hideNav className="px-6 pt-8">
      <main className="mx-auto w-full max-w-app space-y-4 rounded-[19px] border border-line bg-surface p-5">
        <h1 className="font-bricolage text-heading font-extrabold text-ink">Checking your payment</h1>
        {isChecking ? (
          <><Skeleton className="h-5 w-full" /><Skeleton className="h-12 w-full rounded-md" /></>
        ) : (
          <>
            <p role="status" className="text-small text-muted">{message}</p>
            {isPending && (
              <Button onClick={checkPaymentAgain} isLoading={isChecking}>
                Check payment again
              </Button>
            )}
            {taskId && !isPending && (
              <Button onClick={retryCheckout} isLoading={isRetrying}>
                Retry checkout
              </Button>
            )}
            <Button variant="secondary" to={ROUTES.MY_ERRANDS}>Go to My errands</Button>
          </>
        )}
      </main>
    </AppLayout>
  )
}

export default PaymentReturnPage
