const CATEGORY_STYLE = {
  PICKUP_DELIVERY: {
    containerBg: 'bg-tint-green',
    circleFill: 'var(--tint-green-accent)',
    shapeFill: 'var(--tint-green-accent)',
    accentColor: 'var(--primary-link)',
  },
  SHOPPING: {
    containerBg: 'bg-tint-warm',
    circleFill: 'var(--tint-warm-accent)',
    shapeFill: 'var(--tint-warm-accent)',
    accentColor: 'var(--on-primary)',
  },
  PRINTING: {
    containerBg: 'bg-held-tint',
    circleFill: 'var(--surface)',
    shapeFill: 'var(--surface)',
    accentColor: 'var(--held)',
  },
  QUEUEING: {
    containerBg: 'bg-primary-tint',
    circleFill: 'var(--tint-green-accent)',
    shapeFill: 'var(--surface)',
    accentColor: 'var(--primary-link)',
  },
  OTHER: {
    containerBg: 'bg-sunken',
    circleFill: 'var(--primary-tint)',
    shapeFill: 'var(--surface)',
    accentColor: 'var(--primary-link)',
  },
}

function CategoryGlyph({ category, shapeFill, accentColor }) {
  if (category === 'PICKUP_DELIVERY') {
    return (
      <g>
        <polygon
          points="32,20 48,28 32,36 16,28"
          fill={shapeFill}
          stroke="var(--on-primary)"
          strokeWidth="2"
          strokeLinejoin="round"
        />
        <polygon
          points="16,28 32,36 32,52 16,44"
          fill={shapeFill}
          stroke="var(--on-primary)"
          strokeWidth="2"
          strokeLinejoin="round"
        />
        <polygon
          points="48,28 32,36 32,52 48,44"
          fill="var(--surface)"
          stroke="var(--on-primary)"
          strokeWidth="2"
          strokeLinejoin="round"
        />
        <line
          x1="24"
          y1="24"
          x2="40"
          y2="32"
          stroke="var(--on-primary)"
          strokeWidth="2"
          strokeLinecap="round"
        />
        <line x1="10" y1="24" x2="17" y2="24" stroke={accentColor} strokeWidth="1.8" strokeLinecap="round" />
        <line x1="8" y1="30" x2="13" y2="30" stroke={accentColor} strokeWidth="1.8" strokeLinecap="round" />
      </g>
    )
  }

  if (category === 'SHOPPING') {
    return (
      <g>
        <path
          d="M24 26v-3a8 8 0 0 1 16 0v3"
          fill="none"
          stroke="var(--on-primary)"
          strokeWidth="2"
          strokeLinecap="round"
        />
        <path
          d="M18 26h28l-2.5 24h-23L18 26Z"
          fill={shapeFill}
          stroke="var(--on-primary)"
          strokeWidth="2"
          strokeLinejoin="round"
        />
        <line
          x1="24"
          y1="34"
          x2="40"
          y2="34"
          stroke="var(--on-primary)"
          strokeWidth="2"
          strokeLinecap="round"
        />
        <line x1="10" y1="25" x2="15" y2="25" stroke={accentColor} strokeWidth="1.8" strokeLinecap="round" />
        <line x1="8" y1="31" x2="13" y2="31" stroke={accentColor} strokeWidth="1.8" strokeLinecap="round" />
      </g>
    )
  }

  if (category === 'PRINTING') {
    return (
      <g>
        <rect
          x="22"
          y="16"
          width="20"
          height="10"
          rx="2"
          fill={shapeFill}
          stroke="var(--on-primary)"
          strokeWidth="2"
        />
        <rect
          x="16"
          y="26"
          width="32"
          height="15"
          rx="3"
          fill={shapeFill}
          stroke="var(--on-primary)"
          strokeWidth="2"
        />
        <rect
          x="22"
          y="36"
          width="20"
          height="14"
          rx="2"
          fill="var(--surface)"
          stroke="var(--on-primary)"
          strokeWidth="2"
        />
        <line x1="26" y1="42" x2="38" y2="42" stroke={accentColor} strokeWidth="2" strokeLinecap="round" />
      </g>
    )
  }

  if (category === 'QUEUEING') {
    return (
      <g>
        <rect
          x="20"
          y="19"
          width="24"
          height="30"
          rx="3"
          fill={shapeFill}
          stroke="var(--on-primary)"
          strokeWidth="2"
        />
        <rect
          x="26"
          y="15"
          width="12"
          height="6"
          rx="2"
          fill="var(--tint-green-accent)"
          stroke="var(--on-primary)"
          strokeWidth="2"
        />
        <line x1="25" y1="30" x2="39" y2="30" stroke="var(--on-primary)" strokeWidth="2" strokeLinecap="round" />
        <line x1="25" y1="37" x2="35" y2="37" stroke={accentColor} strokeWidth="2" strokeLinecap="round" />
      </g>
    )
  }

  return (
    <g>
      <polygon
        points="32,16 36.8,26.2 48,27.8 39.8,35.6 41.8,46.8 32,41.4 22.2,46.8 24.2,35.6 16,27.8 27.2,26.2"
        fill={shapeFill}
        stroke="var(--on-primary)"
        strokeWidth="2"
        strokeLinejoin="round"
      />
    </g>
  )
}

/**
 * Simple flat outlined category illustration matching the Home errand card design.
 * Purely decorative (`aria-hidden="true"`).
 */
function CategoryIllustration({ category = 'OTHER', className = '' }) {
  const normalized = typeof category === 'string' ? category.toUpperCase() : 'OTHER'
  const style = CATEGORY_STYLE[normalized] || CATEGORY_STYLE.OTHER

  return (
    <div
      aria-hidden="true"
      className={`flex h-24 w-full items-center justify-center ${style.containerBg} ${className}`.trim()}
    >
      <svg
        viewBox="0 0 64 64"
        width="64"
        height="64"
        fill="none"
        className="h-16 w-16"
      >
        <circle cx="32" cy="34" r="22" fill={style.circleFill} fillOpacity="0.45" />
        <CategoryGlyph
          category={normalized}
          shapeFill={style.shapeFill}
          accentColor={style.accentColor}
        />
        <path
          d="M52 19v6M49 22h6"
          stroke={style.accentColor}
          strokeWidth="1.8"
          strokeLinecap="round"
        />
      </svg>
    </div>
  )
}

export default CategoryIllustration
