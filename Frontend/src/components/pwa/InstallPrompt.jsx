import { useEffect, useState } from 'react'
import { Download, X } from 'lucide-react'
import { getInstallPrompt, subscribeToInstallPrompt } from '../../utils/pwaInstallPrompt.js'
import Button from '../ui/Button.jsx'

const DISMISSED_KEY = 'runr_install_prompt_dismissed_at'
const DISMISS_DURATION = 7 * 24 * 60 * 60 * 1000

function isIosDevice() {
  return /iphone|ipad|ipod/i.test(window.navigator.userAgent)
    || (window.navigator.platform === 'MacIntel' && window.navigator.maxTouchPoints > 1)
}

function isInstalled() {
  return window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true
}

function canShowAgain() {
  try {
    const dismissedAt = Number(window.localStorage.getItem(DISMISSED_KEY))
    return !dismissedAt || Date.now() - dismissedAt > DISMISS_DURATION
  } catch {
    return true
  }
}

function InstallPrompt() {
  const [installEvent, setInstallEvent] = useState(() => getInstallPrompt())
  const [isDismissed, setIsDismissed] = useState(() => !canShowAgain())
  const [isInstalledApp, setIsInstalledApp] = useState(() => isInstalled())
  const isIos = isIosDevice()

  useEffect(() => subscribeToInstallPrompt(setInstallEvent), [])

  useEffect(() => {
    function handleInstalled() {
      setIsInstalledApp(true)
      setInstallEvent(null)
    }
    window.addEventListener('appinstalled', handleInstalled)
    return () => window.removeEventListener('appinstalled', handleInstalled)
  }, [])

  if (isDismissed || isInstalledApp || (!installEvent && !isIos)) return null

  async function handleInstall() {
    if (!installEvent) return
    await installEvent.prompt()
    await installEvent.userChoice
    setInstallEvent(null)
  }

  function handleDismiss() {
    try {
      window.localStorage.setItem(DISMISSED_KEY, String(Date.now()))
    } catch {
      // Dismissal remains local to this page when storage is unavailable.
    }
    setIsDismissed(true)
  }

  return (
    <aside className="relative flex items-start gap-3 rounded-md border border-line bg-surface px-4 py-3" aria-label="Install Runr">
      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-sm bg-primary-tint text-primary-link" aria-hidden="true">
        <Download size={20} strokeWidth={2} />
      </span>
      <div className="min-w-0 flex-1">
        <h2 className="text-heading leading-heading font-bold text-ink">Keep Runr close</h2>
        {isIos && !installEvent ? (
          <p className="mt-1 text-small leading-small text-muted">Tap Share, then “Add to Home Screen” to install Runr.</p>
        ) : (
          <p className="mt-1 text-small leading-small text-muted">Install the app for quick access from your home screen.</p>
        )}
        {installEvent && (
          <Button onClick={handleInstall} className="mt-2 min-h-tap w-auto px-4 py-2 text-small">
            Install Runr
          </Button>
        )}
      </div>
      <button
        type="button"
        onClick={handleDismiss}
        aria-label="Dismiss install suggestion"
        className="-mr-2 -mt-2 flex h-12 w-12 shrink-0 items-center justify-center rounded-pill text-muted hover:bg-sunken focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-primary"
      >
        <X size={18} aria-hidden="true" />
      </button>
    </aside>
  )
}

export default InstallPrompt
