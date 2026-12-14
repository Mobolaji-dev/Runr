import { useEffect, useState } from 'react'

const QUOTE_INTERVAL_MS = 3200
const FADE_DURATION_MS = 350

/**
 * Displays "Street wisdom" as clean written text at the bottom of the Welcome screen,
 * fading smoothly between quotes at an interval (no full card or horizontal swipe).
 */
function QuoteCarousel({ quotes }) {
  const safeQuotes = Array.isArray(quotes) ? quotes : []
  const [activeIndex, setActiveIndex] = useState(0)
  const [isVisible, setIsVisible] = useState(true)

  useEffect(() => {
    if (safeQuotes.length <= 1) {
      return undefined
    }

    let swapTimerId
    const intervalId = window.setInterval(() => {
      setIsVisible(false)
      swapTimerId = window.setTimeout(() => {
        setActiveIndex((current) => (current + 1) % safeQuotes.length)
        setIsVisible(true)
      }, FADE_DURATION_MS)
    }, QUOTE_INTERVAL_MS)

    return () => {
      window.clearInterval(intervalId)
      if (swapTimerId) {
        window.clearTimeout(swapTimerId)
      }
    }
  }, [safeQuotes.length])

  if (safeQuotes.length === 0) {
    return null
  }

  const currentQuote = safeQuotes[activeIndex % safeQuotes.length]
  const text = typeof currentQuote === 'string' ? currentQuote : currentQuote.text

  return (
    <section className="w-full pb-2 text-center" aria-label="Street wisdom">
      <p className="text-[12px] leading-[18px] font-medium text-primary-tint/80">
        Street wisdom
      </p>
      <div className="mt-1.5 flex min-h-[56px] items-center justify-center px-2">
        <p
          className={`font-bricolage text-[20px] leading-[26px] font-extrabold tracking-[-0.3px] text-bg transition-opacity duration-300 ease-out motion-reduce:transition-none ${
            isVisible ? 'opacity-100' : 'opacity-0'
          }`}
        >
          “{text}”
        </p>
      </div>
    </section>
  )
}

export default QuoteCarousel
