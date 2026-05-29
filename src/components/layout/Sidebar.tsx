import { useState } from 'react'
import { NavLink, useNavigate } from 'react-router'
import Icon from '@/components/common/Icon'
import { useClerk } from '@clerk/clerk-react'
import { ROUTES } from '@/constants/routes'
import { cn } from '@/lib/cn'
import type { Home, User } from '@/types'

const navItems = [
  { path: ROUTES.OVERVIEW, label: 'Overview', icon: 'home' as const },
  { path: ROUTES.CONVERSATIONS, label: 'Conversations', icon: 'messages' as const },
  { path: ROUTES.SCHEDULE, label: 'Schedule', icon: 'calendar' as const },
]

const homes = [
  { name: 'Maple Street', city: 'Oakland, CA' },
  { name: 'Lake House', city: 'Tahoe, CA' },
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
  const navigate = useNavigate()
  const clerk = useClerk()
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false)

  const handleSignOut = async () => {
    try {
      await clerk.signOut()
    } catch (err) {
      // ignore; signOut may redirect or fail silently
    } finally {
      setShowLogoutConfirm(false)
    }
  }

  return (
    <aside className="relative flex h-full w-[264px] shrink-0 flex-col border-r border-ink-100 bg-canvas-soft">
      <div className="flex items-center gap-2 px-4 pt-[18px] pb-3">
        <div className="flex size-7 shrink-0 items-center justify-center rounded-lg bg-sage-600">
          <Icon name="home" size={13} color="#fff" stroke={2} />
        </div>
        <span className="text-[17px] font-semibold tracking-[-0.02em]">Homewise</span>
        <div className="h-px flex-1 bg-ink-100" />
      </div>

      <div className="px-2 pb-3">
        <button
          type="button"
          onClick={() => onHomeMenuChange(!showHomeMenu)}
          className={cn(
            'flex w-full cursor-pointer items-center gap-2 rounded-[10px] border-none p-2 transition-colors',
            showHomeMenu ? 'bg-ink-100' : 'bg-transparent hover:bg-ink-100/55',
          )}
        >
          <div className="flex size-7 shrink-0 items-center justify-center rounded-lg bg-ink-100">
            <Icon name="mapPin" size={13} color="var(--color-ink-500)" />
          </div>
          <div className="flex-1 text-left">
            <div className="text-[13.5px] leading-[1.2] font-medium text-ink-900">
              {home.name}
            </div>
            <div className="text-[11.5px] leading-[1.2] text-ink-500">{home.city}</div>
          </div>
          <Icon name="chevronDown" size={13} color="var(--color-ink-400)" />
        </button>

        {showHomeMenu && (
          <div className="animate-slide-up mt-1 rounded-xl border border-ink-100 bg-white p-1.5 shadow-[0_4px_16px_rgba(0,0,0,0.06)]">
            {homes.map((h, i) => (
              <button
                key={h.name}
                type="button"
                onClick={() => onHomeMenuChange(false)}
                className={cn(
                  'flex w-full cursor-pointer items-center gap-2 rounded-lg px-2 py-1.5',
                  i === 0 ? 'bg-trust-tint' : 'hover:bg-canvas-deep',
                )}
              >
                <div
                  className={cn(
                    'flex size-[22px] items-center justify-center rounded-md',
                    i === 0 ? 'bg-sage-100' : 'bg-ink-100',
                  )}
                >
                  <Icon
                    name="home"
                    size={11}
                    color={i === 0 ? 'var(--color-sage-600)' : 'var(--color-ink-500)'}
                  />
                </div>
                <div className="text-left">
                  <div className="text-[12.5px] font-medium">{h.name}</div>
                  <div className="text-[11px] text-ink-500">{h.city}</div>
                </div>
                {i === 0 && (
                  <Icon
                    name="check"
                    size={12}
                    color="var(--color-trust)"
                    className="ml-auto"
                  />
                )}
              </button>
            ))}
            <div className="my-1 h-px bg-ink-100" />
            <button
              type="button"
              className="flex w-full cursor-pointer items-center gap-1.5 rounded-lg px-2 py-1.5 text-ink-500 hover:bg-canvas-deep"
            >
              <Icon name="plus" size={12} color="var(--color-ink-500)" />
              <span className="text-[12.5px]">Add a home</span>
            </button>
          </div>
        )}
      </div>

      <div className="px-2 pb-4">
        <button
          type="button"
          onClick={() => navigate(ROUTES.INTAKE)}
          className="grain-dark flex h-9 w-full cursor-pointer items-center justify-center gap-1.5 rounded-[10px] border-none bg-ink-900 text-[13px] font-medium text-canvas-soft shadow-[inset_0_1px_0_rgba(255,255,255,0.08)] transition-opacity hover:opacity-85"
        >
          <Icon name="sparkles" size={13} color="#FAF8F3" stroke={2.2} />
          New AI task
        </button>
      </div>

      <nav className="flex-1 px-2">
        <div className="mb-1.5 flex items-center gap-1.5 px-2">
          <div className="h-px w-3 bg-ink-300" />
          <span className="text-[10.5px] font-semibold tracking-[0.18em] text-ink-400 uppercase">
            WORKSPACE
          </span>
        </div>
        {navItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            className={({ isActive }) =>
              cn(
                'mb-0.5 flex w-full items-center gap-2 rounded-[10px] px-2 py-2 text-[13.5px] transition-all duration-120',
                isActive
                  ? 'border border-ink-100 bg-white font-medium text-ink-900'
                  : 'border border-transparent font-normal text-ink-600 hover:bg-ink-100/40',
              )
            }
          >
            {({ isActive }) => (
              <>
                <Icon
                  name={item.icon}
                  size={15}
                  color={isActive ? 'var(--color-ink-900)' : 'var(--color-ink-500)'}
                />
                {item.label}
              </>
            )}
          </NavLink>
        ))}
      </nav>

      <div className="border-t border-ink-100 p-2 pt-3">
        <div className="mb-1 flex items-center gap-1.5">
          <button
            type="button"
            className="flex w-full cursor-pointer items-center gap-1.5 rounded-lg px-2 py-1.5 text-[12.5px] text-ink-500 hover:bg-ink-100/40"
          >
            <Icon name="settings" size={13} color="var(--color-ink-500)" />
            Settings
          </button>
          <button
            type="button"
            className="flex cursor-pointer items-center gap-1.5 rounded-lg px-2 py-1.5 text-ink-500 hover:bg-ink-100/40"
          >
            <Icon name="help" size={13} color="var(--color-ink-500)" />
          </button>
          <button
            type="button"
            onClick={() => setShowLogoutConfirm(true)}
            className="flex cursor-pointer items-center gap-1.5 rounded-lg px-2 py-1.5 text-ink-500 hover:bg-ink-100/40"
          >
            <Icon name="arrowLeft" size={13} color="var(--color-ink-500)" />
            <span className="text-[12.5px]">Logout</span>
          </button>
        </div>
        <div className="flex items-center gap-2 px-2 py-1.5">
          <div className="flex size-7 shrink-0 items-center justify-center rounded-full bg-ink-900 text-[11px] font-semibold text-canvas-soft">
            {user.initials}
          </div>
          <div className="flex-1">
            <div className="text-[13px] font-medium text-ink-900">{user.name}</div>
            {user.email ? (
              <div className="text-[11px] text-ink-500">{user.email}</div>
            ) : (
              <div className="text-[11px] text-ink-500">No email available</div>
            )}
          </div>
          <div className="relative">
            <Icon name="bell" size={15} color="var(--color-ink-500)" />
            <span className="absolute -top-0.5 -right-0.5 size-1.5 rounded-full border-[1.5px] border-canvas-soft bg-ember-400" />
          </div>
        </div>
      </div>

      {showLogoutConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 px-4">
          <div className="w-full max-w-sm rounded-[20px] border border-ink-100 bg-white p-5 shadow-[0_20px_60px_rgba(0,0,0,0.18)]">
            <p className="text-[15px] font-semibold text-ink-900">Do you want to logout?</p>
            <p className="mt-2 text-sm leading-[1.55] text-ink-600">
              You will be signed out of your account. You can log back in anytime.
            </p>

            <div className="mt-5 flex gap-2">
              <button
                type="button"
                onClick={() => setShowLogoutConfirm(false)}
                className="flex h-11 flex-1 cursor-pointer items-center justify-center rounded-[12px] border border-ink-200 bg-white text-sm font-medium text-ink-900 transition-colors hover:border-ink-300"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleSignOut}
                className="flex h-11 flex-1 cursor-pointer items-center justify-center rounded-[12px] bg-ember-500 text-sm font-medium text-white transition-opacity hover:opacity-90"
              >
                Yes, logout
              </button>
            </div>
          </div>
        </div>
      )}
    </aside>
  )
}
