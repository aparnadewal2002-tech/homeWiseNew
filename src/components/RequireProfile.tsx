import { Navigate } from 'react-router'
import Button from '@/components/ui/Button'
import { ROUTES } from '@/constants/routes'
import { useAppContext } from '@/contexts/AppContext'

function AuthLoading({ message = 'Loading…' }: { message?: string }) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-canvas body-md text-ink-500">
      {message}
    </div>
  )
}

export default function RequireProfile({ children }: { children: React.ReactNode }) {
  const { profile, profileStatus, profileError, refreshProfile } = useAppContext()

  if (profileStatus === 'loading') {
    return <AuthLoading message="Loading your home profile…" />
  }

  if (profileStatus === 'error') {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-3 bg-canvas px-6 text-center">
        <p className="body-md text-ember-500">{profileError ?? 'Something went wrong.'}</p>
        <Button variant="ghost" size="md" onClick={() => void refreshProfile()}>
          Try again
        </Button>
      </div>
    )
  }

  if (profileStatus === 'missing' || !profile) {
    return <Navigate to={ROUTES.ONBOARDING} replace />
  }

  return <>{children}</>
}

export { AuthLoading }
