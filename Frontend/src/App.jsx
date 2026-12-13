import { Suspense, lazy } from 'react'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import RequireAuth from './components/auth/RequireAuth.jsx'
import SignupFlowProvider from './components/onboarding/SignupFlowProvider.jsx'
import AppLayout from './components/ui/AppLayout.jsx'
import Button from './components/ui/Button.jsx'
import Skeleton from './components/ui/Skeleton.jsx'
import ToastProvider from './components/ui/ToastProvider.jsx'
import { ROUTES } from './routes.js'
import { clearToken } from './utils/authToken.js'

const IntroPage = lazy(() => import('./pages/IntroPage.jsx'))
const LoginPage = lazy(() => import('./pages/LoginPage.jsx'))
const WelcomePage = lazy(() => import('./pages/WelcomePage.jsx'))
const HomePage = lazy(() => import('./pages/HomePage.jsx'))
const SignupEmailPage = lazy(() => import('./pages/signup/SignupEmailPage.jsx'))
const SignupPasswordPage = lazy(() => import('./pages/signup/SignupPasswordPage.jsx'))
const SignupNamePage = lazy(() => import('./pages/signup/SignupNamePage.jsx'))
const SignupPhonePage = lazy(() => import('./pages/signup/SignupPhonePage.jsx'))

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
          <div className="space-y-3">
            <Button variant="secondary" to={ROUTES.DEV_COMPONENTS}>
              Open component gallery
            </Button>
            <Button
              variant="text"
              onClick={() => {
                clearToken()
                window.location.assign(ROUTES.INTRO)
              }}
            >
              Sign out (dev)
            </Button>
          </div>
        )}
      </div>
    </AppLayout>
  )
}

function RouteFallback() {
  return (
    <div className="mx-auto min-h-dvh w-full max-w-app px-4 py-6">
      <div className="space-y-4">
        <Skeleton className="h-8 w-48 rounded-sm" />
        <Skeleton className="h-24 w-full rounded-md" />
      </div>
    </div>
  )
}

function App() {
  return (
    <BrowserRouter>
      <ToastProvider>
        <SignupFlowProvider>
          <Suspense fallback={<RouteFallback />}>
            <Routes>
              <Route path={ROUTES.INTRO} element={<IntroPage />} />
              <Route path={ROUTES.LOGIN} element={<LoginPage />} />
              <Route path={ROUTES.SIGNUP_EMAIL} element={<SignupEmailPage />} />
              <Route path={ROUTES.SIGNUP_PASSWORD} element={<SignupPasswordPage />} />
              <Route path={ROUTES.SIGNUP_NAME} element={<SignupNamePage />} />
              <Route path={ROUTES.SIGNUP_PHONE} element={<SignupPhonePage />} />
              <Route path={ROUTES.WELCOME} element={<WelcomePage />} />

              <Route
                path={ROUTES.HOME}
                element={
                  <RequireAuth>
                    <HomePage />
                  </RequireAuth>
                }
              />
              <Route
                path={ROUTES.POST_ERRAND}
                element={
                  <RequireAuth>
                    <RoutePlaceholder title="Post an errand" />
                  </RequireAuth>
                }
              />
              <Route
                path={ROUTES.BROWSE}
                element={
                  <RequireAuth>
                    <RoutePlaceholder title="Browse errands" />
                  </RequireAuth>
                }
              />
              <Route
                path={ROUTES.MY_ERRANDS}
                element={
                  <RequireAuth>
                    <RoutePlaceholder title="My errands" />
                  </RequireAuth>
                }
              />
              <Route
                path={ROUTES.PROFILE}
                element={
                  <RequireAuth>
                    <RoutePlaceholder title="Profile" />
                  </RequireAuth>
                }
              />

              {import.meta.env.DEV && ComponentGalleryPage && (
                <Route path={ROUTES.DEV_COMPONENTS} element={<ComponentGalleryPage />} />
              )}

              <Route path="*" element={<Navigate to={ROUTES.HOME} replace />} />
            </Routes>
          </Suspense>
        </SignupFlowProvider>
      </ToastProvider>
    </BrowserRouter>
  )
}

export default App
