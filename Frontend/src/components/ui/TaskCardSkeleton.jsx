import Skeleton from './Skeleton.jsx'

/**
 * Skeleton placeholder matching TaskCard dimensions and spacing to prevent layout shift (ST01).
 */
function TaskCardSkeleton({ showStatusPill = false, showNextStep = false, className = '' }) {
  return (
    <div
      aria-hidden="true"
      className={`w-full rounded-md border border-line bg-surface p-4 ${className}`.trim()}
    >
      <div className="flex items-start justify-between gap-2">
        <Skeleton className="h-6 w-3/4 rounded-sm" />
        {showStatusPill && <Skeleton className="h-7 w-24 shrink-0 rounded-pill" />}
      </div>

      <Skeleton className="mt-2 h-5 w-2/3 rounded-sm" />

      <div className="mt-3 flex items-baseline justify-between gap-4">
        <Skeleton className="h-6 w-20 rounded-sm" />
        <Skeleton className="h-5 w-28 rounded-sm" />
      </div>

      <div className="mt-2 flex items-center gap-2">
        <Skeleton className="h-5 w-16 rounded-sm" />
        <Skeleton className="h-5 w-28 rounded-sm" />
      </div>

      {showNextStep && (
        <div className="mt-2 border-t border-line pt-2">
          <Skeleton className="h-5 w-4/5 rounded-sm" />
        </div>
      )}
    </div>
  )
}

export default TaskCardSkeleton
