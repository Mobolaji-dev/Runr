/**
 * Brand wordmark for Runr.
 * No dedicated Runr SVG/PNG logo asset exists in the repo yet, so this renders
 * "Runr" in Manrope at weight 700 (the heaviest approved weight).
 */
function LogoWordmark({ tone = 'dark', className = '' }) {
  const toneClass = tone === 'light' ? 'text-surface' : 'text-ink'

  return (
    <span
      className={`font-numbers inline-block text-title font-bold tracking-tight select-none ${toneClass} ${className}`.trim()}
    >
      Runr
    </span>
  )
}

export default LogoWordmark
