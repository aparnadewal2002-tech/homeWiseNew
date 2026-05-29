import { useNavigate } from 'react-router'
import Icon from '@/components/common/Icon'
import PageFooter from '@/components/layout/PageFooter'
import Button from '@/components/ui/Button'
import Card from '@/components/ui/Card'
import Eyebrow from '@/components/ui/Eyebrow'
import { ROUTES } from '@/constants/routes'
import type { IconName } from '@/types'
import { useAuth } from '@clerk/clerk-react'
import { useEffect } from 'react'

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

  const { isSignedIn, getToken } = useAuth()

  useEffect(() => {
    const saveToken = async () => {
      if (!isSignedIn) return
      try {
        // Try the named JWT template first
        const token = await getToken({ template: "homewise-backend" })
        console.log("TOKEN (template) =>", token)
        if (token) {
          localStorage.setItem("authToken", token)
          return
        }
      } catch (e) {
        // Expected when the JWT template does not exist (404 from Clerk)
        console.warn("getToken(template) failed:", e)
      }

      // Fallback: request the default session token
      try {
        const fallback = await getToken()
        console.log("TOKEN (fallback) =>", fallback)
        localStorage.setItem("authToken", fallback ?? "")
      } catch (e) {
        console.error("getToken() failed:", e)
        localStorage.setItem("authToken", "")
      }
    }

    saveToken()
  }, [isSignedIn])

  return (
    <div className="flex-1 overflow-y-auto pb-20">
      <section
        className="dot-grid hero-pad relative"
        style={{
          background: `radial-gradient(ellipse at 30% 50%, color-mix(in srgb, var(--color-trust-tint) 53%, transparent) 0%, transparent 60%), radial-gradient(ellipse at 70% 50%, color-mix(in srgb, var(--color-caution-tint) 40%, transparent) 0%, transparent 60%), var(--color-canvas)`,
        }}
      >
        <div className="relative z-1 max-w-[700px]">
          <div className="mb-4 flex items-center gap-2">
            <Icon name="sparkles" size={12} color="var(--color-sage-600)" stroke={2.2} />
            <span className="text-[11px] font-medium tracking-[0.18em] text-sage-600 uppercase">
              Welcome to Homewise · Ready when you are
            </span>
          </div>
          <h1 className="mb-1 text-[clamp(28px,6vw,44px)] leading-[1.04] font-medium tracking-[-0.04em]">
            Your AI is ready.
          </h1>
          <h2 className="mb-7 text-[clamp(28px,6vw,44px)] leading-[1.04] font-medium tracking-[-0.04em] text-ink-500">
            Tell it what happened.
          </h2>
          <Button
            variant="primary"
            size="lg"
            className="gap-2 rounded-[14px]"
            onClick={() => navigate(ROUTES.INTAKE)}
          >
            Start your first task
            <Icon name="arrowRight" size={15} color="#FAF8F3" />
          </Button>
        </div>
      </section>

      <section className="page-pad mx-auto max-w-[1100px]">
        <Eyebrow className="mb-4">How it works</Eyebrow>
        <h2 className="mb-6 text-[clamp(20px,4vw,26px)] leading-[1.1] font-medium tracking-[-0.04em]">
          Four steps from problem to a contractor you trust.
        </h2>
        <div className="steps-grid mb-12">
          {steps.map((step) => (
            <Card key={step.n} className="p-5">
              <div className="mb-3 flex items-start justify-between">
                <div className="flex size-8 items-center justify-center rounded-[10px] bg-canvas-deep">
                  <Icon name={step.icon} size={15} color="var(--color-ink-600)" />
                </div>
                <span className="text-[13px] font-medium text-ink-300">{step.n}</span>
              </div>
              <div className="mb-1.5 text-sm leading-[1.3] font-medium">{step.title}</div>
              <p className="text-[12.5px] leading-normal text-ink-500">{step.desc}</p>
            </Card>
          ))}
        </div>

        <Eyebrow className="mb-2">Your home&apos;s watchlist</Eyebrow>
        <p className="mb-5 text-sm leading-[1.55] text-ink-500">
          Homewise tracks these, pings you before seasonal windows, and lines up vetted pros
          when you&apos;re ready.
        </p>
        <ul className="mb-12 flex flex-col">
          {watchlist.map((item, i) => (
            <li
              key={item.title}
              className={[
                'flex items-start gap-3.5 py-4',
                i < watchlist.length - 1 ? 'border-b border-ink-100' : '',
              ].join(' ')}
            >
              <div className="flex size-9 shrink-0 items-center justify-center rounded-[10px] border border-ink-100 bg-white text-base">
                {item.icon}
              </div>
              <div className="min-w-0 flex-1">
                <div className="mb-0.5 flex items-start justify-between gap-2">
                  <div className="text-sm font-medium">{item.title}</div>
                  <span className="hide-mobile shrink-0 text-[11.5px] text-ink-400">
                    {item.tag}
                  </span>
                </div>
                <div className="mb-0.5 text-xs font-medium text-info">{item.freq}</div>
                <p className="text-[12.5px] leading-normal text-ink-500">{item.desc}</p>
              </div>
            </li>
          ))}
        </ul>
      </section>

      <PageFooter />
    </div>
  )
}
