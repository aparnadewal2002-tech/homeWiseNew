import { NavLink } from 'react-router'
import Icon from '@/components/common/Icon'
import { ROUTES } from '@/constants/routes'
import { useStartNewIntakeChat } from '@/hooks/useStartNewIntakeChat'
import { cn } from '@/lib/cn'
import type { IconName } from '@/types'

type NavItem = {
  path: string
  label: string
  icon: IconName
  cta?: boolean
}

const items: NavItem[] = [
  { path: ROUTES.OVERVIEW, label: 'Home', icon: 'home' },
  { path: ROUTES.CONVERSATIONS, label: 'Chats', icon: 'messages' },
  { path: ROUTES.INTAKE, label: 'New Task', icon: 'sparkles', cta: true },
  { path: ROUTES.SCHEDULE, label: 'Schedule', icon: 'calendar' },
]

export default function BottomNav() {
  const startNewIntakeChat = useStartNewIntakeChat()

  return (
    <nav
      className="bottom-nav fixed right-0 bottom-0 left-0 z-[100] items-center justify-around border-t border-ink-100 bg-canvas-soft/96 pt-2 pb-[max(8px,env(safe-area-inset-bottom))] backdrop-blur-md"
    >
      {items.map((item) => {
        if (item.cta) {
          return (
            <button
              key={item.path}
              type="button"
              onClick={startNewIntakeChat}
              className="-mt-4 flex size-[52px] cursor-pointer flex-col items-center justify-center rounded-full border-none bg-ink-900"
            >
              <Icon name={item.icon} size={18} color="var(--color-canvas-soft)" stroke={2} />
            </button>
          )
        }

        return (
          <NavLink
            key={item.path}
            to={item.path}
            className={({ isActive }) =>
              cn(
                'flex min-w-14 flex-col items-center gap-0.5 px-2 py-1',
                isActive ? 'text-ink-900' : 'text-ink-400',
              )
            }
          >
            {({ isActive }) => (
              <>
                <Icon
                  name={item.icon}
                  size={20}
                  color={isActive ? 'var(--color-ink-900)' : 'var(--color-ink-400)'}
                  stroke={1.8}
                />
                <span className={cn('body-md text-[10px]', isActive ? 'font-medium' : 'font-normal')}>
                  {item.label}
                </span>
              </>
            )}
          </NavLink>
        )
      })}
    </nav>
  )
}
