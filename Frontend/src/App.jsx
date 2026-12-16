import { Suspense, lazy } from 'react'
import { BrowserRouter, Route, Routes } from 'react-router-dom'
import RequireAuth from './components/auth/RequireAuth.jsx'
import SignupFlowProvider from './components/onboarding/SignupFlowProvider.jsx'
import PageTransition from './components/ui/PageTransition.jsx'
import ToastProvider from './components/ui/ToastProvider.jsx'
import { ROUTES } from './routes.js'

const IntroPage = lazy(() => import('./pages/auth/IntroPage.jsx'))
const LoginPage = lazy(() => import('./pages/auth/LoginPage.jsx'))
const WelcomePage = lazy(() => import('./pages/auth/WelcomePage.jsx'))
const HomePage = lazy(() => import('./pages/dashboard/HomePage.jsx'))
const BrowsePage = lazy(() => import('./pages/dashboard/BrowsePage.jsx'))
const GuestMarketplacePreview = lazy(() => import('./pages/dashboard/GuestMarketplacePreview.jsx'))
const ProfilePage = lazy(() => import('./pages/account/ProfilePage.jsx'))
const MyErrandsPage = lazy(() => import('./pages/errands/MyErrandsPage.jsx'))
const PostErrandPage = lazy(() => import('./pages/errands/PostErrandPage.jsx'))
const ErrandDetailPage = lazy(() => import('./pages/errands/ErrandDetailPage.jsx'))
const ErrandOffersPage = lazy(() => import('./pages/errands/ErrandOffersPage.jsx'))
const CounterofferPage = lazy(() => import('./pages/errands/CounterofferPage.jsx'))
const ConfirmCounterofferPage = lazy(() => import('./pages/errands/ConfirmCounterofferPage.jsx'))
const CounterofferSentPage = lazy(() => import('./pages/errands/CounterofferSentPage.jsx'))
const AcceptanceSentPage = lazy(() => import('./pages/errands/AcceptanceSentPage.jsx'))
const RunnerAssignedPage = lazy(() => import('./pages/errands/RunnerAssignedPage.jsx'))
const EscrowPaymentPage = lazy(() => import('./pages/errands/EscrowPaymentPage.jsx'))
const ErrandTrackingPage = lazy(() => import('./pages/errands/ErrandTrackingPage.jsx'))
const RunnerTrackingPage = lazy(() => import('./pages/errands/RunnerTrackingPage.jsx'))
const PayoutAccountPage = lazy(() => import('./pages/account/PayoutAccountPage.jsx'))
const PaymentReturnPage = lazy(() => import('./pages/PaymentReturnPage.jsx'))
const SignupEmailPage = lazy(() => import('./pages/signup/SignupEmailPage.jsx'))
const SignupPasswordPage = lazy(() => import('./pages/signup/SignupPasswordPage.jsx'))
const SignupNamePage = lazy(() => import('./pages/signup/SignupNamePage.jsx'))
const SignupPhonePage = lazy(() => import('./pages/signup/SignupPhonePage.jsx'))
const NotFoundPage = lazy(() => import('./pages/NotFoundPage.jsx'))

const ComponentGalleryPage = import.meta.env.DEV
  ? lazy(() => import('./pages/dev/ComponentGalleryPage.jsx'))
  : null

function RouteFallback() {
  return <div className="min-h-dvh bg-bg" aria-hidden="true" />
}

function App() {
  return (
    <BrowserRouter>
      <ToastProvider>
        <SignupFlowProvider>
          <Suspense fallback={<RouteFallback />}>
            <PageTransition>
              <Routes>
              <Route path={ROUTES.INTRO} element={<IntroPage />} />
              <Route path={ROUTES.LOGIN} element={<LoginPage />} />
              <Route path={ROUTES.SIGNUP_EMAIL} element={<SignupEmailPage />} />
              <Route path={ROUTES.SIGNUP_PASSWORD} element={<SignupPasswordPage />} />
              <Route path={ROUTES.SIGNUP_NAME} element={<SignupNamePage />} />
              <Route path={ROUTES.SIGNUP_PHONE} element={<SignupPhonePage />} />
              <Route path={ROUTES.WELCOME} element={<WelcomePage />} />
              <Route path={ROUTES.GUEST_PREVIEW} element={<GuestMarketplacePreview />} />
              <Route path={ROUTES.GUEST_PROFILE} element={<ProfilePage />} />
              <Route path={ROUTES.BROWSE} element={<BrowsePage />} />
              <Route path={ROUTES.PROFILE} element={<ProfilePage />} />
              <Route path="/errands/:id" element={<ErrandDetailPage />} />
              <Route path="/errands/:id/offers" element={<ErrandOffersPage />} />
              <Route path="/errands/:id/assigned" element={<RunnerAssignedPage />} />
              <Route path="/errands/:id/pay" element={<EscrowPaymentPage />} />
              <Route path="/errands/:id/track" element={<ErrandTrackingPage />} />
              <Route path="/errands/:id/run" element={<RunnerTrackingPage />} />
              <Route path={ROUTES.PAYOUT_ACCOUNT} element={<PayoutAccountPage />} />
              <Route path={ROUTES.PAYMENT_RETURN} element={<PaymentReturnPage />} />
              <Route path="/errands/:id/counteroffer" element={<CounterofferPage />} />
              <Route path="/errands/:id/confirm-counteroffer" element={<ConfirmCounterofferPage />} />
              <Route path="/errands/:id/counteroffer-sent" element={<CounterofferSentPage />} />
              <Route path="/errands/:id/accepted" element={<AcceptanceSentPage />} />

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
                    <PostErrandPage />
                  </RequireAuth>
                }
              />
              <Route
                path={ROUTES.MY_ERRANDS}
                element={
                  <RequireAuth>
                    <MyErrandsPage />
                  </RequireAuth>
                }
              />

              {import.meta.env.DEV && ComponentGalleryPage && (
                <Route path={ROUTES.DEV_COMPONENTS} element={<ComponentGalleryPage />} />
              )}

              <Route path="*" element={<NotFoundPage />} />
              </Routes>
            </PageTransition>
          </Suspense>
        </SignupFlowProvider>
      </ToastProvider>
    </BrowserRouter>
  )
}

export default App
