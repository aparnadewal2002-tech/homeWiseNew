import { useAuth } from '@clerk/clerk-react'
import { Navigate } from 'react-router'
import { ROUTES } from '@/constants/routes'

export default function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { isSignedIn, isLoaded } = useAuth()

  if (!isLoaded) return <div>Loading...</div>

  if (!isSignedIn) return <Navigate to={ROUTES.LOGIN} replace />

  return <>{children}</>
}