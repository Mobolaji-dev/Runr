import { useState } from 'react'
import { getFirstName } from '../../utils/getFirstName.js'

const SIZE_CLASSES = {
  sm: 'h-10 w-10 text-body',
  md: 'h-12 w-12 text-heading',
  lg: 'h-14 w-14 text-title',
}

/**
 * Deterministic illustrated campus student placeholder avatars matching the Figma style.
 * Automatically replaced whenever a real `src` URL is supplied by the server.
 */
function pickAvatarVariant(name) {
  const normalized = getFirstName(name, '').toLowerCase()
  if (normalized.startsWith('tobi')) return 'tobi'
  if (normalized.startsWith('amara')) return 'amara'
  if (normalized.startsWith('zainab')) return 'zainab'
  if (normalized.startsWith('ayo')) return 'ayo'

  const variants = ['ayo', 'tobi', 'amara', 'zainab']
  let hash = 0
  for (let i = 0; i < normalized.length; i += 1) {
    hash = (hash * 31 + normalized.charCodeAt(i)) % variants.length
  }
  return variants[Math.abs(hash) % variants.length]
}

function DummyStudentAvatar({ variant, ariaHidden }) {
  if (variant === 'tobi') {
    return (
      <svg
        viewBox="0 0 64 64"
        className="h-full w-full"
        aria-hidden={ariaHidden}
        focusable="false"
      >
        <rect width="64" height="64" fill="#DFEDCA" />
        {/* Shirt */}
        <path d="M10 64c2-13 10-18 22-18s20 5 22 18H10z" fill="#1C5A37" />
        {/* Neck */}
        <rect x="26" y="38" width="12" height="11" rx="5" fill="#7B4B2A" />
        {/* Head */}
        <ellipse cx="32" cy="29" rx="13" ry="14" fill="#8C5633" />
        {/* Ears */}
        <circle cx="19" cy="29" r="3" fill="#8C5633" />
        <circle cx="45" cy="29" r="3" fill="#8C5633" />
        {/* Short twists hair */}
        <path
          d="M18 25c0-10 6-16 14-16s14 6 14 16c-2-5-6-7-14-7s-12 2-14 7z"
          fill="#1B1817"
        />
        <circle cx="22" cy="14" r="3.5" fill="#1B1817" />
        <circle cx="28" cy="11" r="4" fill="#1B1817" />
        <circle cx="36" cy="11" r="4" fill="#1B1817" />
        <circle cx="42" cy="14" r="3.5" fill="#1B1817" />
        {/* Face */}
        <circle cx="27" cy="28" r="1.8" fill="#1B1817" />
        <circle cx="37" cy="28" r="1.8" fill="#1B1817" />
        <path
          d="M27 34.5c1.8 2.2 8.2 2.2 10 0"
          fill="none"
          stroke="#FFFFFF"
          strokeWidth="2.2"
          strokeLinecap="round"
        />
      </svg>
    )
  }

  if (variant === 'amara') {
    return (
      <svg
        viewBox="0 0 64 64"
        className="h-full w-full"
        aria-hidden={ariaHidden}
        focusable="false"
      >
        <rect width="64" height="64" fill="#F6E1BB" />
        {/* High puff hair */}
        <circle cx="32" cy="14" r="10.5" fill="#1E1817" />
        <circle cx="24" cy="16" r="6" fill="#1E1817" />
        <circle cx="40" cy="16" r="6" fill="#1E1817" />
        {/* Top */}
        <path d="M11 64c2-12 10-17 21-17s19 5 21 17H11z" fill="#C95A2B" />
        {/* Neck */}
        <rect x="27" y="40" width="10" height="10" rx="5" fill="#6F4124" />
        {/* Head */}
        <ellipse cx="32" cy="31" rx="12.5" ry="13.5" fill="#7D4A2B" />
        {/* Hairline */}
        <path d="M20 26c2-6 6-9 12-9s10 3 12 9c-3-3-7-4-12-4s-9 1-12 4z" fill="#1E1817" />
        {/* Face */}
        <circle cx="27.5" cy="30.5" r="1.8" fill="#1B1817" />
        <circle cx="36.5" cy="30.5" r="1.8" fill="#1B1817" />
        <path
          d="M27.5 36.5c1.8 2.2 7.2 2.2 9 0"
          fill="none"
          stroke="#FFFFFF"
          strokeWidth="2.2"
          strokeLinecap="round"
        />
      </svg>
    )
  }

  if (variant === 'zainab') {
    return (
      <svg
        viewBox="0 0 64 64"
        className="h-full w-full"
        aria-hidden={ariaHidden}
        focusable="false"
      >
        <rect width="64" height="64" fill="#E8DDF4" />
        {/* Shoulders */}
        <path d="M9 64c2-13 10-19 23-19s21 6 23 19H9z" fill="#4A346B" />
        {/* Hijab drape */}
        <path
          d="M15 33c0-13 7-22 17-22s17 9 17 22v14c-4 5-10 8-17 8s-13-3-17-8V33z"
          fill="#9E87C2"
        />
        {/* Face */}
        <ellipse cx="32" cy="31" rx="10.5" ry="12" fill="#9A643F" />
        {/* Inner scarf fold */}
        <path
          d="M21 43c3.5 3 18.5 3 22 0"
          fill="none"
          stroke="#7A62A3"
          strokeWidth="2"
          strokeLinecap="round"
        />
        {/* Eyes & smile */}
        <circle cx="28" cy="30" r="1.7" fill="#1B1817" />
        <circle cx="36" cy="30" r="1.7" fill="#1B1817" />
        <path
          d="M28 35.5c1.5 2 6.5 2 8 0"
          fill="none"
          stroke="#FFFFFF"
          strokeWidth="2"
          strokeLinecap="round"
        />
      </svg>
    )
  }

  // Default: Ayo (green crewneck on soft mint)
  return (
    <svg
      viewBox="0 0 64 64"
      className="h-full w-full"
      aria-hidden={ariaHidden}
      focusable="false"
    >
      <rect width="64" height="64" fill="#D1EAD3" />
      {/* Shirt */}
      <path d="M9 64c2-13 10-18 23-18s21 5 23 18H9z" fill="#146E42" />
      {/* Crewneck collar */}
      <path
        d="M24 46.5c2.5 3.5 13.5 3.5 16 0"
        fill="none"
        stroke="#0B4729"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
      {/* Neck */}
      <rect x="26" y="38" width="12" height="10" rx="5" fill="#6F4124" />
      {/* Head */}
      <ellipse cx="32" cy="29" rx="13" ry="14" fill="#7D4A2B" />
      <circle cx="19" cy="29" r="3" fill="#7D4A2B" />
      <circle cx="45" cy="29" r="3" fill="#7D4A2B" />
      {/* Short fade hair */}
      <path
        d="M19 25c0-9 5.5-15 13-15s13 6 13 15c-2-4-6-6-13-6s-11 2-13 6z"
        fill="#1B1817"
      />
      {/* Face */}
      <circle cx="27" cy="28.5" r="1.8" fill="#1B1817" />
      <circle cx="37" cy="28.5" r="1.8" fill="#1B1817" />
      <path
        d="M27.5 34.5c1.8 1.8 7.2 1.8 9 0"
        fill="none"
        stroke="#1B1817"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  )
}

/**
 * Circular user avatar showing real `src` image when supplied by the server,
 * falling back to a crisp illustrated dummy student avatar matching Figma.
 */
function Avatar({ src = null, name = '', size = 'md', alt = '', className = '' }) {
  const [failedSrc, setFailedSrc] = useState(null)

  const sizeClass = SIZE_CLASSES[size] || SIZE_CLASSES.md
  const showImage = Boolean(src) && failedSrc !== src
  const variant = pickAvatarVariant(name)

  return (
    <span
      role={!showImage && alt ? 'img' : undefined}
      aria-label={!showImage && alt ? alt : undefined}
      className={`inline-flex shrink-0 items-center justify-center overflow-hidden rounded-pill bg-primary-tint select-none ${sizeClass} ${className}`.trim()}
    >
      {showImage ? (
        <img
          src={src}
          alt={alt}
          onError={() => setFailedSrc(src)}
          className="h-full w-full object-cover"
        />
      ) : (
        <DummyStudentAvatar variant={variant} ariaHidden={alt === '' ? true : undefined} />
      )}
    </span>
  )
}

export default Avatar
