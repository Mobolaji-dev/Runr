import { useState } from 'react'
import { ChevronLeft } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { SUPPORT_CONTACT } from '../../config/support.js'
import BottomSheet from '../ui/BottomSheet.jsx'
import Icon from '../ui/Icon.jsx'
import LogoWordmark from '../ui/LogoWordmark.jsx'

/**
 * Top bar for onboarding and login screens: back button, centred Runr wordmark,
 * and an optional Help button that opens a support sheet.
 */
function OnboardingHeader({ backTo, onBack, showHelp = false }) {
  const navigate = useNavigate()
  const [isHelpOpen, setIsHelpOpen] = useState(false)

  const hasSupportEmail = Boolean(SUPPORT_CONTACT.email)
  const hasSupportWhatsapp = Boolean(SUPPORT_CONTACT.whatsapp)
  const hasSupportLinks = hasSupportEmail || hasSupportWhatsapp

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
      <header className="relative flex h-12 items-center justify-center">
        <button
          type="button"
          onClick={handleBackClick}
          aria-label="Back"
          className="absolute left-0 inline-flex h-12 w-12 items-center justify-center rounded-sm text-ink hover:bg-bg"
        >
          <Icon icon={ChevronLeft} />
        </button>

        <LogoWordmark tone="dark" size="header" className="lg:hidden" />

        {showHelp && (
          <button
            type="button"
            onClick={() => setIsHelpOpen(true)}
            className="absolute right-0 inline-flex h-12 min-w-[56px] items-center justify-end rounded-sm text-small font-medium text-primary-link hover:underline"
          >
            Help
          </button>
        )}
      </header>

      {showHelp && (
        <BottomSheet
          isOpen={isHelpOpen}
          onClose={() => setIsHelpOpen(false)}
          title="Need help?"
        >
          <div className="space-y-3">
            {!hasSupportLinks && (
              <p className="text-small text-muted">
                Use your campus or personal email address to create your Runr account. You can also
                preview open errands first using Continue as guest.
              </p>
            )}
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
