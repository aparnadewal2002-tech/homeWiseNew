import { useState } from 'react'
import { useNavigate } from 'react-router'
import Icon from '@/components/common/Icon'
import Eyebrow from '@/components/ui/Eyebrow'
import { ROUTES } from '@/constants/routes'
import ChipGroup from './components/ChipGroup'

const ONBOARDING_COMPLETE_KEY = 'homewise_onboarding_complete'

export default function OnboardingPage() {
  const navigate = useNavigate()
  const [homeType, setHomeType] = useState('House')
  const [yearBuilt, setYearBuilt] = useState('1980–2000')
  const [address, setAddress] = useState('124 Maple St, Oakland, CA')
  const [zip, setZip] = useState('94609')
  const [outdoor, setOutdoor] = useState<string[]>(['Mature trees'])
  const [systems, setSystems] = useState<string[]>(['Central HVAC', 'Water heater'])

  const handleContinue = () => {
    localStorage.setItem(ONBOARDING_COMPLETE_KEY, 'true')
    navigate(ROUTES.OVERVIEW)
  }

  return (
    <div className="min-h-screen bg-canvas">
      <div className="mx-auto max-w-[680px] px-5 pt-3.5">
        <button
          type="button"
          onClick={() => navigate(ROUTES.LOGIN)}
          className="mb-9 flex h-[34px] cursor-pointer items-center gap-1.5 rounded-[10px] border border-ink-100 bg-white px-3 text-[13px] font-medium text-ink-700"
        >
          <Icon name="arrowLeft" size={13} color="var(--color-ink-700)" />
          Back
        </button>

        <Eyebrow className="mb-3">Quick setup · About a minute</Eyebrow>
        <h1 className="mb-2 text-[clamp(24px,6vw,32px)] leading-[1.08] font-medium tracking-[-0.04em]">
          Five questions, then we plan.
        </h1>
        <p className="mb-8 text-sm leading-[1.55] text-ink-500">
          Each is skippable. Your answers build the watchlist on your home page.
        </p>

        <ChipGroup
          number={1}
          label="Home type"
          options={['House', 'Townhouse', 'Condo', 'Apartment', 'Other']}
          selected={homeType}
          onSelect={(v) => setHomeType(v as string)}
        />
        <ChipGroup
          number={2}
          label="Year built"
          options={['Before 1980', '1980–2000', '2000–2015', 'After 2015', 'Not sure']}
          selected={yearBuilt}
          onSelect={(v) => setYearBuilt(v as string)}
        />

        <section className="mb-7">
          <header className="mb-2.5 flex items-center gap-2.5">
            <span className="text-[13px] font-medium text-ink-500">03</span>
            <span className="h-px w-4 bg-ink-300" />
            <span className="text-sm font-medium">Where you live</span>
            <span className="text-xs text-ink-400">For matching local contractors</span>
          </header>
          <div className="flex gap-2">
            <input
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              className="h-11 flex-1 rounded-[10px] border border-ink-200 bg-white px-3 text-sm text-ink-900 outline-none focus:border-ink-400"
            />
            <input
              value={zip}
              onChange={(e) => setZip(e.target.value)}
              className="h-11 w-20 rounded-[10px] border border-ink-200 bg-white px-3 text-sm text-ink-900 outline-none focus:border-ink-400"
            />
          </div>
        </section>

        <ChipGroup
          number={4}
          label="Outdoor features"
          note="Multi-select, optional"
          options={[
            { label: 'Yard', icon: '🌿' },
            { label: 'Irrigation', icon: '💧' },
            { label: 'Pool', icon: '🏊' },
            { label: 'Mature trees', icon: '🌳' },
            { label: 'None' },
          ]}
          selected={outdoor}
          onSelect={(v) => setOutdoor(v as string[])}
          multi
        />

        <ChipGroup
          number={5}
          label="Major systems"
          note="Multi-select"
          options={[
            { label: 'Central HVAC', icon: '❄️' },
            { label: 'Gas furnace', icon: '🔥' },
            { label: 'Electric heating', icon: '⚡' },
            { label: 'Water heater', icon: '💧' },
            { label: 'Fireplace', icon: '🔥' },
            { label: 'Septic', icon: '🔧' },
          ]}
          selected={systems}
          onSelect={(v) => setSystems(v as string[])}
          multi
        />

        <div className="pb-14">
          <button
            type="button"
            onClick={handleContinue}
            className="grain-dark flex h-[52px] w-full cursor-pointer items-center justify-center gap-2 rounded-[14px] border-none bg-ink-900 text-sm font-medium text-canvas-soft shadow-[inset_0_1px_0_rgba(255,255,255,0.08)] transition-opacity hover:opacity-85"
          >
            Continue to your home
            <Icon name="arrowRight" size={15} color="#FAF8F3" />
          </button>
        </div>
      </div>
    </div>
  )
}
