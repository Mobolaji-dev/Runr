/**
 * Renders a display headline with selected phrase(s) highlighted in --primary-link.
 * When `htmlFor` is provided, wraps the text in a <label> inside the single <h1>
 * so the onboarding step's headline serves as its visible, programmatic input label.
 */
function HighlightedHeadline({ parts, htmlFor, className = '' }) {
  const content = parts.map((part, index) => (
    <span
      key={`${part.text}-${index}`}
      className={part.highlight ? 'text-primary-link' : undefined}
    >
      {part.text}
    </span>
  ))

  return (
    <h1 className={`text-display text-ink ${className}`.trim()}>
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
