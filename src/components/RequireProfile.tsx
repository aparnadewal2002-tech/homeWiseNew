import { Navigate } from 'react-router'
import { ROUTES } from '@/constants/routes'
import { useAppContext } from '@/contexts/AppContext'

function AuthLoading({ message = 'Loading…' }: { message?: string }) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-canvas text-sm text-ink-500">
      {message}
    </div>
  )
}

export default function RequireProfile({ children }: { children: React.ReactNode }) {
  const { profile, profileStatus } = useAppContext()

  if (profileStatus === 'loading') {
    return <AuthLoading message="Loading your home profile…" />
  }

  if (profileStatus === 'missing' || !profile) {
    return <Navigate to={ROUTES.ONBOARDING} replace />
  }

  return <>{children}</>
}

export { AuthLoading }
