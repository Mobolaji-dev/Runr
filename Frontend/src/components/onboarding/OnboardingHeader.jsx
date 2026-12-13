import { useState } from 'react'
import { ChevronLeft } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { SUPPORT_CONTACT } from '../../config/support.js'
import BottomSheet from '../ui/BottomSheet.jsx'
import Icon from '../ui/Icon.jsx'
import LogoWordmark from '../ui/LogoWordmark.jsx'

/**
 * Top bar for onboarding and login screens: back button, centred Runr wordmark,
 * and an optional Help button that opens a support sheet when contact info is configured.
 */
function OnboardingHeader({ backTo, onBack, showHelp = false }) {
  const navigate = useNavigate()
  const [isHelpOpen, setIsHelpOpen] = useState(false)

  const hasSupportEmail = Boolean(SUPPORT_CONTACT.email)
  const hasSupportWhatsapp = Boolean(SUPPORT_CONTACT.whatsapp)
  const canShowHelp = showHelp && (hasSupportEmail || hasSupportWhatsapp)

  function handleBackClick() {
    if (onBack) {
      onBack()
      return
    }
    if (backTo) {
      navigate(backTo)
      return
    }
    navigate(-1)
  }

  const whatsappDigits = SUPPORT_CONTACT.whatsapp.replace(/\D/g, '')
  const whatsappHref = whatsappDigits ? `https://wa.me/${whatsappDigits}` : ''

  return (
    <>
      <header className="flex min-h-tap items-center justify-between gap-2 py-2">
        <button
          type="button"
          onClick={handleBackClick}
          aria-label="Back"
          className="inline-flex min-h-tap min-w-tap items-center justify-center rounded-sm text-ink hover:bg-bg"
        >
          <Icon icon={ChevronLeft} />
        </button>

        <LogoWordmark tone="dark" />

        {canShowHelp ? (
          <button
            type="button"
            onClick={() => setIsHelpOpen(true)}
            className="inline-flex min-h-tap min-w-tap items-center justify-center rounded-sm px-2 text-body font-bold text-primary-link hover:underline"
          >
            Help
          </button>
        ) : (
          <span className="min-w-tap" aria-hidden="true" />
        )}
      </header>

      {canShowHelp && (
        <BottomSheet
          isOpen={isHelpOpen}
          onClose={() => setIsHelpOpen(false)}
          title="Need help?"
        >
          <div className="space-y-3">
            {hasSupportEmail && (
              <a
                href={`mailto:${SUPPORT_CONTACT.email}`}
                className="flex min-h-tap w-full items-center justify-center rounded-sm border border-line bg-bg px-4 text-body font-bold text-primary-link hover:bg-primary-tint"
              >
                Email support ({SUPPORT_CONTACT.email})
              </a>
            )}
            {hasSupportWhatsapp && whatsappHref && (
              <a
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className="flex min-h-tap w-full items-center justify-center rounded-sm border border-line bg-bg px-4 text-body font-bold text-primary-link hover:bg-primary-tint"
              >
                Message on WhatsApp
              </a>
            )}
          </div>
        </BottomSheet>
      )}
    </>
  )
}

export default OnboardingHeader
