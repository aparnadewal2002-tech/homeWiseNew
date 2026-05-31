import { useAuth } from '@clerk/clerk-react'
import { Navigate } from 'react-router'
import { AuthLoading } from '@/components/RequireProfile'
import { ROUTES } from '@/constants/routes'

export default function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { isSignedIn, isLoaded } = useAuth()

  if (!isLoaded) return <AuthLoading />

  if (!isSignedIn) return <Navigate to={ROUTES.LOGIN} replace />

  return <>{children}</>
}
