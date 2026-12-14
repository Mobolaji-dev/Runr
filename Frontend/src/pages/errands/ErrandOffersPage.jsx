import { useEffect, useState } from 'react'
import { ArrowLeft, Check, X } from 'lucide-react'
import { useNavigate, useParams } from 'react-router-dom'
import AppLayout from '../../components/ui/AppLayout.jsx'
import Avatar from '../../components/ui/Avatar.jsx'
import Button from '../../components/ui/Button.jsx'
import CategoryIllustration from '../../components/ui/CategoryIllustration.jsx'
import Icon from '../../components/ui/Icon.jsx'
import { fetchTask, fetchTaskOffers, declineTaskOffer, selectTaskOffer } from '../../api/tasksApi.js'
import { ROUTES, runnerAssignedPath } from '../../routes.js'
import { formatDeadline } from '../../utils/formatDeadline.js'
import { formatNaira } from '../../utils/formatNaira.js'
import { getErrorMessage } from '../../utils/getErrorMessage.js'

/**
 * Runner offers screen matching Figma nodes 40:2335 ("Runr · Errand offers"),
 * 40:2461 / 40:2554 (single declined), and 40:2651 (no active offers).
 */
function ErrandOffersPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [errand, setErrand] = useState(null)
  const [offers, setOffers] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')
  const [busyOfferId, setBusyOfferId] = useState('')
  const [notice, setNotice] = useState('')
  const activeOffers = offers.filter((offer) => offer.status === 'PENDING')

  useEffect(() => {
    const controller = new AbortController()
    Promise.all([fetchTask(id, { signal: controller.signal }), fetchTaskOffers(id, { signal: controller.signal })])
      .then(([task, response]) => {
        setErrand(task)
        setOffers(Array.isArray(response?.items) ? response.items : [])
      })
      .catch((requestError) => {
        if (!controller.signal.aborted) setError(getErrorMessage(requestError))
      })
      .finally(() => {
        if (!controller.signal.aborted) setIsLoading(false)
      })
    return () => controller.abort()
  }, [id])

  const deadline = errand ? formatDeadline(errand.deadline).replace(/^Due /, '').replace(':00 ', ' ') : ''

  async function declineOffer(offer) {
    if (busyOfferId) return
    setBusyOfferId(offer.id)
    try {
      const updated = await declineTaskOffer(id, offer.id)
      setOffers((current) => current.map((item) => item.id === offer.id ? updated : item))
      setNotice(`${offer.runner?.full_name || 'Runner'}’s response declined. The errand remains open.`)
    } catch (requestError) {
      setError(getErrorMessage(requestError))
    } finally {
      setBusyOfferId('')
    }
  }

  async function chooseOffer(offer) {
    if (busyOfferId) return
    setBusyOfferId(offer.id)
    try {
      await selectTaskOffer(id, offer.id)
      navigate(runnerAssignedPath(id, offer.id), { replace: true })
    } catch (requestError) {
      setError(getErrorMessage(requestError))
      setBusyOfferId('')
    }
  }

  function handleGoBack() {
    if (window.history.length > 1) {
      navigate(-1)
      return
    }
    navigate(ROUTES.MY_ERRANDS)
  }

  if (isLoading) return <AppLayout hideNav className="px-6 pt-8"><p role="status" className="text-small text-muted">Loading runner responses…</p></AppLayout>
  if (error && !errand) return <AppLayout hideNav className="px-6 pt-8"><p role="alert" className="rounded-md bg-problem-tint p-4 text-small text-ink">{error}</p></AppLayout>
  if (!errand) return null

  return (
    <AppLayout hideNav className="px-6 pt-3 pb-10">
      <div className="space-y-4">
        <header className="flex h-[44px] items-center justify-between gap-2">
          <button
            type="button"
            onClick={handleGoBack}
            className="inline-flex min-h-tap items-center gap-[7px] text-[13px] leading-[18px] font-bold text-ink hover:text-primary-link focus-visible:outline-2 focus-visible:outline-primary-link"
          >
            <Icon icon={ArrowLeft} size={18} strokeWidth={2} />
            <span>Back</span>
          </button>
          <div className="flex items-center gap-2">
            <span className="rounded-pill bg-tint-green px-2.5 py-1 text-[11px] leading-[15px] font-bold text-primary-link">
              Requesting mode
            </span>
            <button
              type="button"
              onClick={() => navigate(ROUTES.MY_ERRANDS)}
              aria-label="Close runner offers"
              className="inline-flex h-10 w-10 items-center justify-center rounded-pill border border-line bg-surface text-ink transition-colors hover:bg-tint-green focus-visible:outline-2 focus-visible:outline-primary-link"
            >
              <Icon icon={X} size={18} strokeWidth={2} />
            </button>
          </div>
        </header>

        <div className="space-y-1.5">
          <h1 className="font-bricolage text-[35px] leading-[39px] font-extrabold tracking-[-1px] text-ink">
            Runner offers
          </h1>
          <p className="text-[14px] leading-[21px] font-medium text-muted">
            Compare replies and choose one runner for this errand.
          </p>
        </div>

        <section className="flex items-center gap-3 rounded-[15px] bg-tint-green px-3.5 py-3">
          <CategoryIllustration
            category={errand.category}
            className="!h-[44px] !w-[44px] shrink-0 rounded-[10px]"
          />
          <div className="min-w-0 flex-1">
            <h2 className="truncate text-[15px] leading-[20px] font-bold text-ink">
              {errand.title}
            </h2>
            <p className="text-[12px] leading-[16px] font-medium text-muted">{deadline}</p>
          </div>
          <div className="shrink-0 text-right">
            <p className="text-[11px] leading-[15px] font-medium text-muted">Posted price</p>
            <p className="font-numbers text-[15px] leading-[20px] font-bold text-ink">
              {formatNaira(errand.price_kobo)}
            </p>
          </div>
        </section>

        <section aria-labelledby="offers-heading" className="space-y-3 pt-1">
          <div className="flex items-center justify-between gap-2">
            <h2
              id="offers-heading"
              className="font-bricolage text-[19px] leading-[24px] font-extrabold tracking-[-0.3px] text-ink"
            >
              Offers
            </h2>
            <span className="rounded-pill bg-tint-green px-2.5 py-0.5 text-[11px] leading-[16px] font-bold text-primary-link">
              {activeOffers.length} active
            </span>
          </div>

          {activeOffers.length ? (
            <div className="space-y-3">
              {activeOffers.map((offer) => (
                <article
                  key={offer.id}
                  className="rounded-[19px] border border-line bg-surface p-4"
                >
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex min-w-0 items-center gap-3">
                      <Avatar
                        name={offer.runner?.full_name}
                        size="md"
                        className="h-12 w-12"
                        alt={`${offer.runner?.full_name || 'Runner'}, runner response`}
                      />
                      <div className="min-w-0">
                        <h3 className="truncate text-[15px] leading-[20px] font-bold text-ink">
                          {offer.runner?.full_name}
                        </h3>
                        <p className="mt-0.5 inline-flex items-center gap-1 text-[12px] leading-[16px] font-medium text-primary-link">
                          <Icon icon={Check} size={13} strokeWidth={2.4} />
                          <span>{offer.runner?.is_verified_student ? 'Verified student' : 'Campus runner'}</span>
                        </p>
                      </div>
                    </div>

                    <div className="shrink-0 text-right">
                      <p className="font-numbers text-[24px] leading-[28px] font-extrabold text-ink">
                        {formatNaira(offer.amount_kobo)}
                      </p>
                      <p
                        className={`mt-0.5 text-[11.5px] leading-[15px] font-bold ${
                          'text-primary-link'
                        }`}
                      >
                        {offer.offer_type === 'ACCEPTANCE' ? 'Accepted listed price' : 'Runner offer'}
                      </p>
                    </div>
                  </div>

                  <div className="mt-3.5 grid grid-cols-2 gap-2.5">
                    <Button
                      variant="secondary"
                      onClick={() => declineOffer(offer)}
                      disabled={Boolean(busyOfferId)}
                      className="h-[44px] min-h-[44px] rounded-[12px] border-line text-[14px]"
                    >
                      Decline
                    </Button>
                    <Button
                      onClick={() => chooseOffer(offer)}
                      disabled={Boolean(busyOfferId)}
                      className="h-[44px] min-h-[44px] rounded-[12px] text-[14px]"
                    >
                      {busyOfferId === offer.id ? 'Saving…' : `Choose ${offer.runner?.full_name || 'runner'}`}
                    </Button>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="rounded-[16px] bg-tint-green p-4">
              <h3 className="text-[15px] leading-[20px] font-bold text-ink">
                No pending responses
              </h3>
              <p className="mt-1.5 text-[13px] leading-[19px] font-medium text-muted">
                Responses will appear here as runners accept the errand.
              </p>
              <Button
                variant="secondary"
                to={ROUTES.BROWSE}
                className="mt-4 h-[46px] rounded-[12px] text-[14px]"
              >
                Browse errands
              </Button>
            </div>
          )}

          {notice && (
            <p
              role="status"
              className="rounded-[16px] bg-tint-green px-4 py-3.5 text-[13px] leading-[19px] font-medium text-muted"
            >
              {notice}
            </p>
          )}
          {error && <p role="alert" className="rounded-[16px] bg-problem-tint px-4 py-3.5 text-small text-ink">{error}</p>}
        </section>
      </div>
    </AppLayout>
  )
}

export default ErrandOffersPage
