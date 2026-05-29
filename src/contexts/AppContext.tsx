import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import { useUser } from '@clerk/clerk-react'
import type { Home, User } from '@/types'

type AppContextValue = {
  user: User
  home: Home
  hasTask: boolean
  setHasTask: (value: boolean) => void
}

const AppContext = createContext<AppContextValue | null>(null)

const DEFAULT_HOME: Home = { name: 'Maple Street', city: 'Oakland, CA' }

export function AppProvider({ children }: { children: ReactNode }) {
  const [hasTask, setHasTaskState] = useState(false)
  const { user: clerkUser } = useUser()

  const setHasTask = useCallback((value: boolean) => {
    setHasTaskState(value)
  }, [])

 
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

  const value = useMemo(
    () => ({
      user,
      home: DEFAULT_HOME,
      hasTask,
      setHasTask,
    }),
    [hasTask, setHasTask, user.name], // eslint-disable-line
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