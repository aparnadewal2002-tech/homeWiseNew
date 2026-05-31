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
  setProfile: (profile: HomeProfile) => void
  refreshProfile: () => Promise<void>
  hasTask: boolean
  setHasTask: (value: boolean) => void
}

const AppContext = createContext<AppContextValue | null>(null)

const DEFAULT_HOME: Home = { name: 'Your home', city: '' }
const PROFILE_LOAD_TIMEOUT_MS = 6000

async function loadProfileForUser(
  getToken: ReturnType<typeof useAuth>['getToken'],
): Promise<{ profile: HomeProfile | null; status: ProfileStatus }> {
  try {
    const token = await resolveAuthToken(getToken)
    const nextProfile = await getProfileOrNull(token)
    return {
      profile: nextProfile,
      status: nextProfile ? 'ready' : 'missing',
    }
  } catch {
    return { profile: null, status: 'missing' }
  }
}

export function AppProvider({ children }: { children: ReactNode }) {
  const [hasTask, setHasTaskState] = useState(false)
  const [profile, setProfileState] = useState<HomeProfile | null>(null)
  const [profileStatus, setProfileStatus] = useState<ProfileStatus>('idle')
  const { user: clerkUser } = useUser()
  const { isLoaded, isSignedIn, getToken } = useAuth()

  const setHasTask = useCallback((value: boolean) => {
    setHasTaskState(value)
  }, [])

  const setProfile = useCallback((nextProfile: HomeProfile) => {
    setProfileState(nextProfile)
    setProfileStatus('ready')
  }, [])

  const refreshProfile = useCallback(async () => {
    if (!isLoaded) {
      return
    }

    if (!isSignedIn) {
      setProfileState(null)
      setProfileStatus('idle')
      return
    }

    setProfileStatus('loading')
    const result = await loadProfileForUser(getToken)
    setProfileState(result.profile)
    setProfileStatus(result.status)
  }, [getToken, isLoaded, isSignedIn])

  useEffect(() => {
    if (!isLoaded) {
      setProfileStatus('loading')
      return
    }

    if (!isSignedIn) {
      setProfileState(null)
      setProfileStatus('idle')
      return
    }

    let cancelled = false

    setProfileStatus('loading')

    const timeoutId = window.setTimeout(() => {
      if (cancelled) return
      setProfileState(null)
      setProfileStatus('missing')
    }, PROFILE_LOAD_TIMEOUT_MS)

    void loadProfileForUser(getToken).then((result) => {
      if (cancelled) return
      window.clearTimeout(timeoutId)
      setProfileState(result.profile)
      setProfileStatus(result.status)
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
      setProfile,
      refreshProfile,
      hasTask,
      setHasTask,
    }),
    [hasTask, home, profile, profileStatus, refreshProfile, setHasTask, setProfile, user],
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
