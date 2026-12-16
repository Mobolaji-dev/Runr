import { Fragment } from 'react'

/**
 * Renders a display headline with selected phrase(s) highlighted in --primary-link.
 * When `htmlFor` is provided, wraps the text in a <label> inside the single <h1>
 * so the onboarding step's headline serves as its visible, programmatic input label.
 */
function HighlightedHeadline({ parts, htmlFor, className = '' }) {
  const content = parts.map((part, index) => (
    <Fragment key={`${part.text}-${index}`}>
      <span className={part.highlight ? 'text-primary-link' : undefined}>
        {part.text}
      </span>
      {part.lineBreak && <br />}
    </Fragment>
  ))

  return (
    <h1
      className={`font-body text-[44px] leading-[46px] font-bold tracking-[-1.65px] text-ink ${className}`.trim()}
    >
      {htmlFor ? (
        <label htmlFor={htmlFor} className="cursor-text">
          {content}
        </label>
      ) : (
        content
      )}
    </h1>
  )
}

export default HighlightedHeadline
