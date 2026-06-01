import { useState } from 'react'
import { NavLink } from 'react-router'
import Icon from '@/components/common/Icon'
import { useClerk } from '@clerk/clerk-react'
import Button from '@/components/ui/Button'
import Eyebrow from '@/components/ui/Eyebrow'
import { ROUTES } from '@/constants/routes'
import { useStartNewIntakeChat } from '@/hooks/useStartNewIntakeChat'
import { cn } from '@/lib/cn'
import type { Home, User } from '@/types'

const navItems = [
  { path: ROUTES.OVERVIEW, label: 'Overview', icon: 'home' as const },
  { path: ROUTES.CONVERSATIONS, label: 'Conversations', icon: 'messages' as const },
  { path: ROUTES.SCHEDULE, label: 'Schedule', icon: 'calendar' as const },
]

type SidebarProps = {
  user: User
  home: Home
  showHomeMenu: boolean
  onHomeMenuChange: (open: boolean) => void
}

export default function Sidebar({
  user,
  home,
  showHomeMenu,
  onHomeMenuChange,
}: SidebarProps) {
  const startNewIntakeChat = useStartNewIntakeChat()
  const clerk = useClerk()
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false)

  const handleSignOut = async () => {
    try {
      await clerk.signOut()
    } catch {
      // ignore
    } finally {
      setShowLogoutConfirm(false)
    }
  }

  return (
    <aside className="relative flex h-full w-[264px] shrink-0 flex-col overflow-hidden border-r border-ink-100 bg-canvas-soft">
      {/* Header */}
      <div className="flex items-center gap-2 px-4 pt-[18px] pb-3">
        <div className="flex size-7 shrink-0 items-center justify-center rounded-lg bg-sage-600">
          <Icon name="home" size={13} color="var(--color-canvas-soft)" stroke={2} />
        </div>
        <span className="title-md tracking-[-0.02em]">Homewise</span>
        <div className="hairline h-px flex-1 border-0 bg-hairline" />
      </div>

      {/* Home selector */}
      <div className="px-2 pb-3">
        <button
          type="button"
          onClick={() => onHomeMenuChange(!showHomeMenu)}
          className={cn(
            'flex w-full cursor-pointer items-center gap-2 rounded-[var(--radius-chip)] border-none p-2 transition-colors',
            showHomeMenu ? 'bg-canvas-deep' : 'bg-transparent hover:bg-canvas-deep/70',
          )}
        >
          <div className="flex size-7 shrink-0 items-center justify-center rounded-lg bg-canvas-deep">
            <Icon name="mapPin" size={13} color="var(--color-ink-500)" stroke={2} />
          </div>
          <div className="min-w-0 flex-1 text-left">
            <div className="title-md truncate text-[13.5px] leading-[1.2] text-ink-900">
              {home.name}
            </div>
            {home.city ? (
              <div className="body-md truncate text-[11.5px] leading-[1.2] text-ink-500">
                {home.city}
              </div>
            ) : null}
          </div>
          <Icon name="chevronDown" size={13} color="var(--color-ink-400)" stroke={2} />
        </button>

        {showHomeMenu && (
          <div className="animate-slide-up hairline mt-1 rounded-xl card-white p-1.5">
            <button
              type="button"
              onClick={() => onHomeMenuChange(false)}
              className="flex w-full cursor-pointer items-center gap-2 rounded-lg bg-trust-tint px-2 py-1.5"
            >
              <div className="flex size-[22px] items-center justify-center rounded-md bg-sage-100">
                <Icon name="home" size={11} color="var(--color-sage-600)" stroke={2} />
              </div>
              <div className="min-w-0 flex-1 text-left">
                <div className="body-md truncate text-[12.5px] font-medium text-ink-900">
                  {home.name}
                </div>
                {home.city ? (
                  <div className="body-md truncate text-[11px] text-ink-500">{home.city}</div>
                ) : null}
              </div>
              <Icon name="check" size={12} color="var(--color-trust)" className="ml-auto shrink-0" stroke={2} />
            </button>
            <div className="hairline my-1 h-px border-0 bg-hairline" />
            <button
              type="button"
              className="flex w-full cursor-pointer items-center gap-1.5 rounded-lg px-2 py-1.5 text-ink-500 hover:bg-canvas-deep"
            >
              <Icon name="plus" size={12} color="var(--color-ink-500)" stroke={2} />
              <span className="body-md text-[12.5px]">Add a home</span>
            </button>
          </div>
        )}
      </div>

      {/* New AI task button */}
      <div className="px-2 pb-4">
        <Button
          variant="primary"
          size="sm"
          className="h-9 w-full gap-1.5 rounded-[var(--radius-chip)] text-[13px]"
          onClick={startNewIntakeChat}
        >
          <Icon name="sparkles" size={13} color="var(--color-canvas-soft)" stroke={2} />
          New AI task
        </Button>
      </div>

      {/* Nav */}
      <nav className="min-h-0 flex-1 overflow-y-auto px-2">
        <Eyebrow className="mb-1.5 px-2">Workspace</Eyebrow>
        {navItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            className={({ isActive }) =>
              cn(
                'mb-0.5 flex w-full items-center gap-2 rounded-[var(--radius-chip)] px-2 py-2 body-md text-[13.5px] transition-all duration-120',
                isActive
                  ? 'hairline card-white font-medium text-ink-900'
                  : 'border border-transparent font-normal text-ink-600 hover:bg-canvas-deep/70',
              )
            }
          >
            {({ isActive }) => (
              <>
                <Icon
                  name={item.icon}
                  size={15}
                  color={isActive ? 'var(--color-ink-900)' : 'var(--color-ink-500)'}
                  stroke={1.8}
                />
                {item.label}
              </>
            )}
          </NavLink>
        ))}
      </nav>

      {/* Footer */}
      <div className="shrink-0 border-t border-ink-100 p-2 pt-3">
        {/* User row — name, email, notification */}
        <div className="mb-2 flex items-center gap-2 px-2 py-1.5">
          <div className="flex size-7 shrink-0 items-center justify-center rounded-full bg-ink-900 body-md text-[11px] font-medium text-canvas-soft">
            {user.initials}
          </div>
          <div className="min-w-0 flex-1">
            <div className="title-md truncate text-[12.5px] text-ink-900">{user.name}</div>
            {user.email ? (
              <div className="body-md truncate text-[11px] text-ink-500">{user.email}</div>
            ) : (
              <div className="body-md text-[11px] text-ink-500">No email available</div>
            )}
          </div>
          <div className="relative shrink-0">
            <div className="flex size-7 cursor-pointer items-center justify-center rounded-full border border-ink-100 bg-canvas">
              <Icon name="bell" size={13} color="var(--color-ink-500)" stroke={1.8} />
            </div>
            <span className="absolute -top-0.5 -right-0.5 size-1.5 rounded-full border-[1.5px] border-canvas-soft bg-ember-400" />
          </div>
        </div>

        {/* Settings, Help, Logout */}
        <div className="flex items-center gap-0.5">
          <button
            type="button"
            className="flex flex-1 cursor-pointer items-center gap-1.5 rounded-lg px-2 py-1.5 body-md text-[12.5px] text-ink-500 hover:bg-canvas-deep/70"
          >
            <Icon name="settings" size={13} color="var(--color-ink-500)" stroke={2} />
            Settings
          </button>
          <button
            type="button"
            className="flex cursor-pointer items-center gap-1.5 rounded-lg px-2 py-1.5 body-md text-[12.5px] text-ink-500 hover:bg-canvas-deep/70"
          >
            <Icon name="help" size={13} color="var(--color-ink-500)" stroke={2} />
            Help
          </button>
          <button
            type="button"
            onClick={() => setShowLogoutConfirm(true)}
            className="flex shrink-0 cursor-pointer items-center gap-1.5 rounded-lg px-2 py-1.5 body-md text-[12.5px] text-ink-500 hover:bg-canvas-deep/70"
          >
            <Icon name="logOut" size={13} color="var(--color-ink-500)" stroke={2} />
            Logout
          </button>
        </div>
      </div>

      {/* Logout confirm modal */}
      {showLogoutConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink-900/30 px-4">
          <div className="hairline w-full max-w-sm rounded-[20px] card-white p-5">
            <p className="title-md text-ink-900">Do you want to logout?</p>
            <p className="body-md mt-2 text-[13px] text-ink-500">
              You will be signed out of your account. You can log back in anytime.
            </p>
            <div className="mt-5 flex gap-2">
              <Button
                variant="secondary"
                size="md"
                className="h-11 flex-1"
                onClick={() => setShowLogoutConfirm(false)}
              >
                Cancel
              </Button>
              <Button
                variant="primary"
                size="md"
                className="h-11 flex-1"
                onClick={handleSignOut}
              >
                Yes, logout
              </Button>
            </div>
          </div>
        </div>
      )}
    </aside>
  )
}