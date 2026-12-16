import { useState } from 'react'
import { useParams } from 'react-router-dom'
import { startTaskCheckout } from '../../api/paymentsApi.js'
import AppLayout from '../../components/ui/AppLayout.jsx'
import Button from '../../components/ui/Button.jsx'
import { ROUTES } from '../../routes.js'
import { getErrorMessage } from '../../utils/getErrorMessage.js'

function EscrowPaymentPage() {
  const { id } = useParams()
  const [isStarting, setIsStarting] = useState(false)
  const [error, setError] = useState('')

  async function startCheckout() {
    setIsStarting(true)
    setError('')
    try {
      const checkout = await startTaskCheckout(id)
      if (!checkout?.checkout_url || !checkout?.transaction_reference) {
        throw new Error('The payment provider did not return a checkout link. Try again.')
      }
      window.sessionStorage.setItem('runr_pending_payment', JSON.stringify({
        taskId: id,
        transactionReference: checkout.transaction_reference,
      }))
      window.location.assign(checkout.checkout_url)
    } catch (requestError) {
      setError(getErrorMessage(requestError))
      setIsStarting(false)
    }
  }

  return (
    <AppLayout hideNav className="px-6 pt-8">
      <main className="mx-auto w-full max-w-app space-y-4 rounded-[19px] border border-line bg-surface p-5">
        <h1 className="font-bricolage text-heading font-extrabold text-ink">Secure checkout</h1>
        <p className="text-small text-muted">Your errand payment will open in Novac’s secure checkout.</p>
        {error && <p role="alert" className="text-small text-ink">{error}</p>}
        <Button onClick={startCheckout} isLoading={isStarting}>Continue to checkout</Button>
        <Button variant="secondary" to={ROUTES.MY_ERRANDS}>Return to My errands</Button>
      </main>
    </AppLayout>
  )
}

export default EscrowPaymentPage
