import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import { useAuth, useUser } from '@clerk/clerk-react'
import { resolveAuthToken } from '@/lib/authToken'
import { getProfileOrNull, profileToHomeLabel } from '@/lib/profileApi'
import type { Home, User } from '@/types'
import type { HomeProfile, ProfileStatus } from '@/types/profile'

type AppContextValue = {
  user: User
  home: Home
  profile: HomeProfile | null
  profileStatus: ProfileStatus
  profileError: string | null
  setProfile: (profile: HomeProfile) => void
  refreshProfile: () => Promise<void>
  hasTask: boolean
  setHasTask: (value: boolean) => void
  /** Increments when user starts a new intake chat (sidebar / new task). */
  intakeSessionKey: number
  startNewIntakeChat: () => void
}

const AppContext = createContext<AppContextValue | null>(null)

const DEFAULT_HOME: Home = { name: 'Your home', city: '' }
const PROFILE_LOAD_TIMEOUT_MS = 6000

type ProfileLoadResult = {
  profile: HomeProfile | null
  status: ProfileStatus
  error: string | null
}

function getErrorMessage(error: unknown) {
  if (error instanceof Error && error.message) {
    return error.message
  }
  return 'Could not load your home profile. Please try again.'
}

async function loadProfileForUser(
  getToken: ReturnType<typeof useAuth>['getToken'],
): Promise<ProfileLoadResult> {
  try {
    const token = await resolveAuthToken(getToken)
    const nextProfile = await getProfileOrNull(token)
    return {
      profile: nextProfile,
      status: nextProfile ? 'ready' : 'missing',
      error: null,
    }
  } catch (error) {
    return {
      profile: null,
      status: 'error',
      error: getErrorMessage(error),
    }
  }
}

export function AppProvider({ children }: { children: ReactNode }) {
  const [hasTask, setHasTaskState] = useState(false)
  const [intakeSessionKey, setIntakeSessionKey] = useState(0)
  const [profile, setProfileState] = useState<HomeProfile | null>(null)
  const [profileStatus, setProfileStatus] = useState<ProfileStatus>('idle')
  const [profileError, setProfileError] = useState<string | null>(null)
  const { user: clerkUser } = useUser()
  const { isLoaded, isSignedIn, getToken } = useAuth()

  const setHasTask = useCallback((value: boolean) => {
    setHasTaskState(value)
  }, [])

  const startNewIntakeChat = useCallback(() => {
    setIntakeSessionKey((current) => current + 1)
    setHasTaskState(false)
  }, [])

  const setProfile = useCallback((nextProfile: HomeProfile) => {
    setProfileState(nextProfile)
    setProfileStatus('ready')
    setProfileError(null)
  }, [])

  const refreshProfile = useCallback(async () => {
    if (!isLoaded) {
      return
    }

    if (!isSignedIn) {
      setProfileState(null)
      setProfileStatus('idle')
      setProfileError(null)
      return
    }

    setProfileStatus('loading')
    setProfileError(null)

    const result = await loadProfileForUser(getToken)
    setProfileState(result.profile)
    setProfileStatus(result.status)
    setProfileError(result.error)
  }, [getToken, isLoaded, isSignedIn])

  useEffect(() => {
    if (!isLoaded) {
      setProfileStatus('loading')
      setProfileError(null)
      return
    }

    if (!isSignedIn) {
      setProfileState(null)
      setProfileStatus('idle')
      setProfileError(null)
      return
    }

    let cancelled = false

    setProfileStatus('loading')
    setProfileError(null)

    const timeoutId = window.setTimeout(() => {
      if (cancelled) return
      setProfileState(null)
      setProfileStatus('error')
      setProfileError(
        'Connection timed out. Make sure the backend is running on port 3001, then try again.',
      )
    }, PROFILE_LOAD_TIMEOUT_MS)

    void loadProfileForUser(getToken).then((result) => {
      if (cancelled) return
      window.clearTimeout(timeoutId)
      setProfileState(result.profile)
      setProfileStatus(result.status)
      setProfileError(result.error)
    })

    return () => {
      cancelled = true
      window.clearTimeout(timeoutId)
    }
    // getToken omitted — unstable Clerk reference retriggers fetch every render.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isLoaded, isSignedIn])

  const fullName = clerkUser?.fullName ?? clerkUser?.firstName ?? 'Guest'
  const initials = fullName
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2)

  const user: User = {
    name: fullName,
    initials,
    email:
      clerkUser?.primaryEmailAddress?.emailAddress ??
      clerkUser?.emailAddresses?.[0]?.emailAddress ??
      '',
    avatar: clerkUser?.imageUrl ?? '',
  }

  const home = profile ? profileToHomeLabel(profile) : DEFAULT_HOME

  const value = useMemo(
    () => ({
      user,
      home,
      profile,
      profileStatus,
      profileError,
      setProfile,
      refreshProfile,
      hasTask,
      setHasTask,
      intakeSessionKey,
      startNewIntakeChat,
    }),
    [
      hasTask,
      home,
      intakeSessionKey,
      profile,
      profileError,
      profileStatus,
      refreshProfile,
      setHasTask,
      setProfile,
      startNewIntakeChat,
      user,
    ],
  )

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>
}

export function useAppContext() {
  const context = useContext(AppContext)
  if (!context) {
    throw new Error('useAppContext must be used within AppProvider')
  }
  return context
}
