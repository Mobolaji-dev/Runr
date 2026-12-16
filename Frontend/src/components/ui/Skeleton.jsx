/**
 * Placeholder skeleton block using --surface-sunken with a slow shimmer
 * that automatically stops when prefers-reduced-motion is enabled.
 */
function Skeleton({ className = 'h-4 w-full rounded-sm' }) {
  return (
    <div
      aria-hidden="true"
      className={`runr-skeleton-shimmer ${className}`.trim()}
    />
  )
}

export default Skeleton
