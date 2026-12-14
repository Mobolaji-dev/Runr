/**
 * Brand wordmark for Runr.
 * Renders "Runr" in self-hosted Bricolage Grotesque ExtraBold (800) to match Figma.
 */
function LogoWordmark({ tone = 'dark', size = 'default', className = '' }) {
  const toneClass = tone === 'light' ? 'text-surface' : 'text-ink'
  let sizeClass = 'text-title tracking-[-0.03em]'
  if (size === 'hero') {
    sizeClass = 'text-[38px] leading-[40px] tracking-[-1.5px]'
  } else if (size === 'header') {
    sizeClass = 'text-[30px] leading-[36px] tracking-[-1.2px]'
  } else if (size === 'welcome') {
    sizeClass = 'text-[34px] leading-[40px] tracking-[-1.35px]'
  }

  return (
    <span
      className={`font-bricolage inline-block font-extrabold select-none ${sizeClass} ${toneClass} ${className}`.trim()}
    >
      Runr
    </span>
  )
}

export default LogoWordmark
