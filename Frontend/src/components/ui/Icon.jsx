/**
 * Shared Lucide icon wrapper enforcing Runr's 24px size and 1.5px stroke width.
 * Defaults to aria-hidden="true" because icons always accompany visible labels.
 */
function Icon({ icon: IconComponent, className = '', ariaHidden = true, ...rest }) {
  if (!IconComponent) {
    return null
  }

  return (
    <IconComponent
      size={24}
      strokeWidth={1.5}
      aria-hidden={ariaHidden}
      focusable="false"
      className={`shrink-0 ${className}`.trim()}
      {...rest}
    />
  )
}

export default Icon
