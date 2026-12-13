import BottomNav from './BottomNav.jsx'

/**
 * Standard Runr page shell: single <main>, 16px side padding, 480px centred column above 640px,
 * and bottom padding matching the fixed BottomNav height plus safe-area inset.
 */
function AppLayout({ children, hideNav = false, className = '' }) {
  const bottomSpacingClass = hideNav
    ? 'pb-6'
    : 'pb-[calc(var(--nav-height)+var(--space-6)+env(safe-area-inset-bottom))]'

  return (
    <div className="min-h-screen bg-bg text-ink">
      <main
        className={`mx-auto w-full max-w-app px-4 pt-6 ${bottomSpacingClass} ${className}`.trim()}
      >
        {children}
      </main>
      {!hideNav && <BottomNav />}
    </div>
  )
}

export default AppLayout
