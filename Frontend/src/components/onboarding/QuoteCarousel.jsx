/**
 * Horizontal scroll-snap quote strip displayed at the bottom of the welcome loader.
 * No autoplay; keyboard-focusable region with visible --primary-bright focus outline on dark background.
 */
function QuoteCarousel({ quotes }) {
  if (!Array.isArray(quotes) || quotes.length === 0) {
    return null
  }

  const hasMultiple = quotes.length > 1

  return (
    <section className="w-full" aria-label="Street wisdom">
      <div className="mb-3 flex items-center justify-between gap-2 text-small">
        <span className="font-bold text-on-inverse">Street wisdom</span>
        {hasMultiple && <span className="text-on-inverse-muted">Swipe for more</span>}
      </div>

      <div
        role="region"
        aria-label="Street wisdom"
        tabIndex={0}
        className="flex snap-x snap-mandatory gap-3 overflow-x-auto rounded-md pb-1 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-bright"
      >
        {quotes.map((quote, index) => {
          const text = typeof quote === 'string' ? quote : quote.text
          const key = typeof quote === 'string' ? `${index}-${quote}` : quote.id

          return (
            <blockquote
              key={key}
              className="w-[85%] shrink-0 snap-start rounded-md border border-on-primary-border bg-on-primary-surface p-5 text-heading text-on-inverse"
            >
              <p>“{text}”</p>
            </blockquote>
          )
        })}
      </div>
    </section>
  )
}

export default QuoteCarousel
