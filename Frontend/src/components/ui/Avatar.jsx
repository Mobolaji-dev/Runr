import { useState } from 'react'
import { getFirstName } from '../../utils/getFirstName.js'

const SIZE_CLASSES = {
  sm: 'h-10 w-10 text-body',
  md: 'h-12 w-12 text-heading',
  lg: 'h-14 w-14 text-title',
}

/**
 * Circular user avatar showing `src` when available, otherwise the first initial
 * of the user's first name on a tinted circle.
 */
function Avatar({ src = null, name = '', size = 'md', alt = '', className = '' }) {
  const [failedSrc, setFailedSrc] = useState(null)

  const sizeClass = SIZE_CLASSES[size] || SIZE_CLASSES.md
  const initial = getFirstName(name, 'R').charAt(0).toUpperCase()
  const showImage = Boolean(src) && failedSrc !== src

  return (
    <span
      className={`inline-flex shrink-0 items-center justify-center overflow-hidden rounded-pill border border-line bg-primary-tint font-bold text-primary-link select-none ${sizeClass} ${className}`.trim()}
    >
      {showImage ? (
        <img
          src={src}
          alt={alt}
          onError={() => setFailedSrc(src)}
          className="h-full w-full object-cover"
        />
      ) : (
        <span aria-hidden={alt === '' ? true : undefined}>{initial}</span>
      )}
    </span>
  )
}

export default Avatar
