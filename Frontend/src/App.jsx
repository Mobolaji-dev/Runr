import { Suspense, lazy } from 'react'
import { BrowserRouter, Route, Routes } from 'react-router-dom'
import AppLayout from './components/ui/AppLayout.jsx'
import Button from './components/ui/Button.jsx'
import Skeleton from './components/ui/Skeleton.jsx'
import ToastProvider from './components/ui/ToastProvider.jsx'
import { ROUTES } from './routes.js'

const ComponentGalleryPage = import.meta.env.DEV
  ? lazy(() => import('./pages/ComponentGalleryPage.jsx'))
  : null

function RoutePlaceholder({ title }) {
  return (
    <AppLayout>
      <div className="space-y-4">
        <h1 className="text-title text-ink">{title}</h1>
        <p className="text-body text-muted">
          This route will be built in the next stage.
        </p>
        {import.meta.env.DEV && (
          <Button variant="secondary" to={ROUTES.DEV_COMPONENTS}>
            Open component gallery
          </Button>
        )}
      </div>
    </AppLayout>
  )
}

function RouteFallback() {
  return (
    <AppLayout>
      <div className="space-y-4">
        <Skeleton className="h-8 w-48 rounded-sm" />
        <Skeleton className="h-24 w-full rounded-md" />
      </div>
    </AppLayout>
  )
}

function App() {
  return (
    <BrowserRouter>
      <ToastProvider>
        <Suspense fallback={<RouteFallback />}>
          <Routes>
            <Route path={ROUTES.HOME} element={<RoutePlaceholder title="Runr" />} />
            {import.meta.env.DEV && ComponentGalleryPage && (
              <Route path={ROUTES.DEV_COMPONENTS} element={<ComponentGalleryPage />} />
            )}
            <Route path="*" element={<RoutePlaceholder title="Page not found" />} />
          </Routes>
        </Suspense>
      </ToastProvider>
    </BrowserRouter>
  )
}

export default App
