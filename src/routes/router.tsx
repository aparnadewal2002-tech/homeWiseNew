import { createBrowserRouter, Navigate } from 'react-router'
import { ROUTES } from '@/constants/routes'
import AppShellLayout from '@/layouts/AppShellLayout'
import ConversationsPage from '@/pages/conversations/ConversationsPage'
import IntakePage from '@/pages/intake/IntakePage'
import LoginPage from '@/pages/login/LoginPage'
import NotFoundPage from '@/pages/not-found/NotFoundPage'
import OnboardingPage from '@/pages/onboarding/OnboardingPage'
import OverviewPage from '@/pages/overview/OverviewPage'
import SchedulePage from '@/pages/schedule/SchedulePage'
import ProtectedRoute from '@/components/ProtectedRoute'
import RequireProfile from '@/components/RequireProfile'
import { AuthenticateWithRedirectCallback } from '@clerk/clerk-react'
import HealthCheck from '@/pages/HealthCheck'

export const router = createBrowserRouter([
  { path: '/', element: <Navigate to={ROUTES.LOGIN} replace /> },
  { path: "/health", element: <HealthCheck />, },

  // ✅ Public routes
  { path: ROUTES.LOGIN, element: <LoginPage /> },
  {
    path: ROUTES.ONBOARDING,
    element: (
      <ProtectedRoute>
        <OnboardingPage />
      </ProtectedRoute>
    ),
  },

  // ✅ SSO callback route — zaroor add karo
  {
    path: '/sso-callback',
    element: <AuthenticateWithRedirectCallback />,
  },

  // ✅ Protected routes
  {
    element: (
      <ProtectedRoute>
        <RequireProfile>
          <AppShellLayout />
        </RequireProfile>
      </ProtectedRoute>
    ),
    children: [
      { path: ROUTES.OVERVIEW, element: <OverviewPage /> },
      { path: ROUTES.CONVERSATIONS, element: <ConversationsPage /> },
      { path: ROUTES.SCHEDULE, element: <SchedulePage /> },
      { path: ROUTES.INTAKE, element: <IntakePage /> },
    ],
  },

  { path: '*', element: <NotFoundPage /> },
])












// import { createBrowserRouter, Navigate } from 'react-router'
// import { ROUTES } from '@/constants/routes'
// import AppShellLayout from '@/layouts/AppShellLayout'
// import ConversationsPage from '@/pages/conversations/ConversationsPage'
// import IntakePage from '@/pages/intake/IntakePage'
// import LoginPage from '@/pages/login/LoginPage'
// import NotFoundPage from '@/pages/not-found/NotFoundPage'
// import OnboardingPage from '@/pages/onboarding/OnboardingPage'
// import OverviewPage from '@/pages/overview/OverviewPage'
// import SchedulePage from '@/pages/schedule/SchedulePage'

// export const router = createBrowserRouter([
//   { path: '/', element: <Navigate to={ROUTES.LOGIN} replace /> },
//   { path: ROUTES.LOGIN, element: <LoginPage /> },
//   { path: ROUTES.ONBOARDING, element: <OnboardingPage /> },
//   {
//     element: <AppShellLayout />,
//     children: [
//       { path: ROUTES.OVERVIEW, element: <OverviewPage /> },
//       { path: ROUTES.CONVERSATIONS, element: <ConversationsPage /> },
//       { path: ROUTES.SCHEDULE, element: <SchedulePage /> },
//       { path: ROUTES.INTAKE, element: <IntakePage /> },
//     ],
//   },
//   { path: '*', element: <NotFoundPage /> },
// ])

