import { useEffect, useState } from 'react'

const ONE_MINUTE_MS = 60 * 1000

function formatRemainingText(autoReleaseAt, nowMs) {
  if (!autoReleaseAt) {
    return ''
  }

  const targetMs = new Date(autoReleaseAt).getTime()
  if (Number.isNaN(targetMs)) {
    return ''
  }

  const diffMs = targetMs - nowMs
  if (diffMs <= 0) {
    return 'Releasing now.'
  }

  const totalMinutes = Math.max(1, Math.floor(diffMs / ONE_MINUTE_MS))
  const hours = Math.floor(totalMinutes / 60)
  const minutes = totalMinutes % 60

  if (hours > 0) {
    return `Auto-release in ${hours}h ${minutes}m`
  }

  return `Auto-release in ${minutes}m`
}

/**
 * Displays the auto-release countdown ("Auto-release in 23h 14m" or "Releasing now.")
 * and updates once per minute until unmounted.
 */
function Countdown({ autoReleaseAt, className = '' }) {
  const [nowMs, setNowMs] = useState(() => Date.now())

  useEffect(() => {
    if (!autoReleaseAt) {
      return undefined
    }

    const intervalId = window.setInterval(() => {
      setNowMs(Date.now())
    }, ONE_MINUTE_MS)

    return () => window.clearInterval(intervalId)
  }, [autoReleaseAt])

  const text = formatRemainingText(autoReleaseAt, nowMs)
  if (!text) {
    return null
  }

  return <p className={`text-small text-muted ${className}`.trim()}>{text}</p>
}

export default Countdown
