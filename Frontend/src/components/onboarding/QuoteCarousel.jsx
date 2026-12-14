/**
 * Horizontal scroll-snap quote strip displayed at the bottom of the welcome loader
 * matching Figma node 4:201 ("Street wisdom").
 * No autoplay; keyboard-focusable region with visible --primary-bright focus outline on dark background.
 */
function QuoteCarousel({ quotes }) {
  if (!Array.isArray(quotes) || quotes.length === 0) {
    return null
  }

  const hasMultiple = quotes.length > 1

  return (
    <section className="w-full pt-3.5" aria-label="Street wisdom">
      <div className="mb-3.5 flex items-center justify-between gap-2">
        <span className="text-small font-bold text-bg">Street wisdom</span>
        {hasMultiple && (
          <span className="text-[12px] leading-[18px] font-medium text-primary-tint">
            Swipe for more
          </span>
        )}
      </div>

      <div
        role="region"
        aria-label="Street wisdom"
        tabIndex={0}
        className="-mx-6 flex snap-x snap-mandatory gap-3 overflow-x-auto px-6 pb-1 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-bright"
      >
        {quotes.map((quote, index) => {
          const text = typeof quote === 'string' ? quote : quote.text
          const key = typeof quote === 'string' ? `${index}-${quote}` : quote.id

          return (
            <blockquote
              key={key}
              className="flex min-h-[124px] w-[332px] max-w-[88%] shrink-0 snap-start items-center rounded-lg border border-primary-tint/20 bg-primary-tint/8 px-6 py-4"
            >
              <p className="font-bricolage text-[26px] leading-[30px] font-extrabold tracking-[-0.45px] text-bg">
                “{text}”
              </p>
            </blockquote>
          )
        })}
      </div>
    </section>
  )
}

export default QuoteCarousel
