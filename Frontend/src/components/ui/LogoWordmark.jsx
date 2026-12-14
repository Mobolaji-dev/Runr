/**
 * Brand wordmark for Runr.
 * Renders "Runr" in self-hosted Bricolage Grotesque ExtraBold (800) to match Figma.
 */
function LogoWordmark({ tone = 'dark', size = 'default', className = '' }) {
  const toneClass = tone === 'light' ? 'text-surface' : 'text-ink'
  const sizeClass =
    size === 'hero'
      ? 'text-[38px] leading-[40px] tracking-[-1.5px]'
      : 'text-title tracking-[-0.03em]'

  return (
    <span
      className={`font-bricolage inline-block font-extrabold select-none ${sizeClass} ${toneClass} ${className}`.trim()}
    >
      Runr
    </span>
  )
}

export default LogoWordmark
