import { useState } from 'react'
import { Outlet } from 'react-router'
import Icon from '@/components/common/Icon'
import BottomNav from '@/components/layout/BottomNav'
import Sidebar from '@/components/layout/Sidebar'
import { useAppContext } from '@/contexts/AppContext'

export default function AppShellLayout() {
  const { user, home } = useAppContext()
  const [showHomeMenu, setShowHomeMenu] = useState(false)

  return (
    <div className="flex h-screen overflow-hidden">
      <div className="sidebar-desktop shrink-0">
        <Sidebar
          user={user}
          home={home}
          showHomeMenu={showHomeMenu}
          onHomeMenuChange={setShowHomeMenu}
        />
      </div>

      <div
        className="flex flex-1 flex-col overflow-hidden bg-canvas"
        onClick={() => showHomeMenu && setShowHomeMenu(false)}
        role="presentation"
      >
        <header className="mobile-topbar shrink-0 items-center justify-between border-b border-ink-100 bg-canvas-soft px-4 py-3">
          <div className="flex items-center gap-2">
            <div className="flex size-6 items-center justify-center rounded-[7px] bg-sage-600">
              <Icon name="home" size={11} color="var(--color-canvas-soft)" stroke={2} />
            </div>
            <span className="title-md tracking-[-0.02em]">Homewise</span>
          </div>
          <div className="relative">
            <Icon name="bell" size={18} color="var(--color-ink-500)" stroke={1.8} />
            <span className="absolute -top-px -right-px size-1.5 rounded-full border-[1.5px] border-canvas-soft bg-ember-400" />
          </div>
        </header>

        <main className="flex flex-1 flex-col overflow-hidden">
          <Outlet />
        </main>
      </div>

      <BottomNav />
    </div>
  )
}
