import BottomNav from './BottomNav.jsx'
import DesktopSidebar from './DesktopSidebar.jsx'

/**
 * Standard Runr page shell:
 * - Mobile (< lg): single 480px centred column + fixed BottomNav (unless hideNav).
 * - Desktop (lg+): persistent dark-emerald left DesktopSidebar + expanded main canvas
 *   (wide=true -> max-w-[1040px] for dashboards/grids, wide=false -> max-w-[660px] for focused flows).
 */
function AppLayout({
  children,
  hideNav = false,
  wide = false,
  showDesktopSidebar = true,
  className = '',
}) {
  const bottomSpacingClass = hideNav
    ? 'pb-6 lg:pb-10'
    : 'pb-[calc(96px+env(safe-area-inset-bottom))] lg:pb-12'

  const desktopWidthClass = wide
    ? 'lg:max-w-[1040px] lg:px-10 lg:pt-8'
    : 'lg:max-w-[660px] lg:px-8 lg:pt-8'

  return (
    <div
      className={`relative isolate min-h-screen bg-bg text-ink ${
        showDesktopSidebar ? 'lg:pl-[244px]' : ''
      }`}
    >
      <svg
        aria-hidden="true"
        viewBox="0 0 390 844"
        preserveAspectRatio="none"
        className="pointer-events-none absolute inset-0 h-full w-full lg:opacity-45"
      >
        <g fill="none" stroke="var(--tint-green)" strokeWidth="2">
          <path d="M398 -18C330 5 340 92 337 154c-3 64-34 98-93 102-70 5-93 34-99 94-7 65 25 95 73 114 58 22 70 45 65 99-6 62 10 83 63 102 38 14 52 43 47 83" />
          <path d="M402 12c-49 16-52 73-54 128-3 68-38 120-104 124-61 3-82 33-88 82-7 56 16 82 61 101 63 27 84 58 77 111-7 54 10 73 57 90 36 13 51 39 48 73" />
          <path d="M-12 326c76 0 102 12 117 54 17 47 50 58 102 58h54c44 0 58 19 59 63 1 52 20 72 72 72" />
          <path d="M-10 348c60 0 86 11 98 46 15 44 48 66 104 66h56c38 0 46 19 47 54 1 49 21 78 73 78" />
        </g>
        <g fill="var(--tint-green)">
          <circle cx="337" cy="239" r="4" />
          <circle cx="145" cy="399" r="4" />
          <circle cx="348" cy="673" r="4" />
        </g>
      </svg>

      {showDesktopSidebar && <DesktopSidebar />}

      <main
        className={`relative z-10 mx-auto w-full max-w-app px-4 pt-6 ${desktopWidthClass} ${bottomSpacingClass} ${className}`.trim()}
      >
        {children}
      </main>
      {!hideNav && <BottomNav />}
    </div>
  )
}

export default AppLayout
