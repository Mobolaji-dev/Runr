import { Home } from 'lucide-react'
import AppLayout from '../components/ui/AppLayout.jsx'
import Button from '../components/ui/Button.jsx'
import { ROUTES } from '../routes.js'

function NotFoundPage() {
  return (
    <AppLayout hideNav showDesktopSidebar={false} className="flex min-h-[calc(100dvh-48px)] flex-col justify-center">
      <section className="space-y-5 text-center" aria-labelledby="not-found-heading">
        <p className="font-bricolage text-display leading-display font-extrabold tracking-[-1px] text-primary-link" aria-hidden="true">
          404
        </p>
        <div className="space-y-2">
          <h1 id="not-found-heading" className="font-bricolage text-title leading-title font-extrabold tracking-[-0.5px] text-ink">
            This page isn’t here
          </h1>
          <p className="text-body leading-body text-muted">
            The link may be out of date, or the address may have a typo.
          </p>
        </div>
        <Button to={ROUTES.HOME} className="mx-auto max-w-[280px]">
          <Home size={18} aria-hidden="true" />
          Go to Runr
        </Button>
      </section>
    </AppLayout>
  )
}

export default NotFoundPage
