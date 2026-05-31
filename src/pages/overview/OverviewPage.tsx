import { useNavigate } from 'react-router'
import Icon from '@/components/common/Icon'
import PageFooter from '@/components/layout/PageFooter'
import Button from '@/components/ui/Button'
import Card from '@/components/ui/Card'
import Eyebrow from '@/components/ui/Eyebrow'
import { ROUTES } from '@/constants/routes'
import type { IconName } from '@/types'

const watchlist = [
  {
    icon: '❄️',
    title: 'HVAC service',
    freq: 'Every spring · before peak season',
    desc: 'Filter swap + coil clean. Catches small issues before they become emergency call-outs.',
    tag: 'From Central HVAC',
  },
  {
    icon: '💧',
    title: 'Water heater check',
    freq: 'Every 6 months',
    desc: 'Anode rod inspection + sediment flush. Adds years to the unit.',
    tag: 'From Water heater',
  },
  {
    icon: '🌿',
    title: 'Tree trimming',
    freq: 'Every fall',
    desc: 'Mature trees near the house need clearance before winter storms.',
    tag: 'From Mature trees',
  },
]

const steps: { n: string; icon: IconName; title: string; desc: string }[] = [
  {
    n: '01',
    icon: 'messages',
    title: 'Describe what happened',
    desc: 'Talk to Homewise like a friend. Drop a photo. The AI asks the same clarifying questions a senior contractor would.',
  },
  {
    n: '02',
    icon: 'fileText',
    title: 'Get a contractor-ready scope',
    desc: 'AI generates an itemized scope of work: labor, materials, exclusions, unit pricing for anything uncertain.',
  },
  {
    n: '03',
    icon: 'users',
    title: 'Compare 3 verified contractors',
    desc: 'Side-by-side: rating, license, insurance, recent similar work. Why each was picked, in plain English.',
  },
  {
    n: '04',
    icon: 'trendingUp',
    title: 'See quotes apples-to-apples',
    desc: 'Same scope, every contractor. AI flags scope deviations and outlier pricing so you decide with confidence.',
  },
]

export default function OverviewPage() {
  const navigate = useNavigate()

  return (
    <div className="flex-1 overflow-y-auto pb-20">
      <section
        className="dot-grid hero-pad relative"
        style={{
          background: `radial-gradient(ellipse at 30% 50%, color-mix(in srgb, var(--color-trust-tint) 53%, transparent) 0%, transparent 60%), radial-gradient(ellipse at 70% 50%, color-mix(in srgb, var(--color-caution-tint) 40%, transparent) 0%, transparent 60%), var(--color-canvas)`,
        }}
      >
        <div className="relative z-1 max-w-[700px]">
          <Eyebrow className="mb-4">Welcome to Homewise · Ready when you are</Eyebrow>
          <h1 className="hero-m mb-1">Your AI is ready.</h1>
          <p className="hero-m mb-7 text-ink-500">Tell it what happened.</p>
          <Button
            variant="primary"
            size="lg"
            className="gap-2 rounded-[14px]"
            onClick={() => navigate(ROUTES.INTAKE)}
          >
            Start your first task
            <Icon name="arrowRight" size={15} color="var(--color-canvas-soft)" stroke={1.8} />
          </Button>
        </div>
      </section>

      <section className="page-pad mx-auto max-w-[1100px]">
        <Eyebrow className="mb-2">Your home&apos;s watchlist</Eyebrow>
        <p className="body-md mb-5 text-ink-500">
          Homewise tracks these, pings you before seasonal windows, and lines up vetted pros
          when you&apos;re ready.
        </p>

        <div className="mb-12 flex flex-col gap-3">
          {watchlist.map((item) => (
            <div
              key={item.title}
              className="hairline flex items-start gap-3.5 rounded-[12px] card-white p-4"
            >
              <div className="hairline flex size-9 shrink-0 items-center justify-center rounded-[10px] bg-canvas text-base">
                {item.icon}
              </div>
              <div className="min-w-0 flex-1">
                <div className="mb-0.5 flex items-start justify-between gap-2">
                  <div className="title-md">{item.title}</div>
                  <span className="hairline shrink-0 rounded-full border-ink-200 card-white px-2.5 py-1 text-[11px] text-ink-400">
                    {item.tag}
                  </span>
                </div>
                <div className="body-md mb-0.5 text-xs font-medium text-info">{item.freq}</div>
                <p className="body-md text-[12.5px] text-ink-500">{item.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <PageFooter />
    </div>
  )
}