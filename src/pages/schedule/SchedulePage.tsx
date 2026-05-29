import { useNavigate } from 'react-router'
import Icon from '@/components/common/Icon'
import PageFooter from '@/components/layout/PageFooter'
import Button from '@/components/ui/Button'
import Card from '@/components/ui/Card'
import Eyebrow from '@/components/ui/Eyebrow'
import { ROUTES } from '@/constants/routes'

export default function SchedulePage() {
  const navigate = useNavigate()

  return (
    <div className="flex-1 overflow-y-auto pb-20">
      <section className="page-pad">
        <Eyebrow className="mb-3">Schedule · Nothing booked</Eyebrow>
        <h1 className="mb-3 text-[clamp(22px,5vw,30px)] leading-[1.08] font-medium tracking-[-0.04em]">
          No visits on the calendar.
        </h1>
        <p className="mb-7 max-w-[540px] text-sm leading-relaxed text-ink-500">
          Once you approve a contractor, Homewise schedules the visit and the calendar fills
          in. Reminders, reschedules, and follow-ups all live here.
        </p>

        <Card className="max-w-[540px] p-5">
          <div className="flex flex-wrap items-start gap-4">
            <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-canvas-deep">
              <Icon name="calendar" size={18} color="var(--color-ink-500)" />
            </div>
            <div className="min-w-[180px] flex-1">
              <div className="mb-0.5 text-sm font-medium">
                Start a task to see your first visit.
              </div>
              <p className="text-[12.5px] leading-normal text-ink-500">
                The AI handles the back-and-forth with the contractor, then proposes time
                slots and confirms with both sides.
              </p>
            </div>
            <Button
              variant="primary"
              size="md"
              className="shrink-0 gap-1.5"
              onClick={() => navigate(ROUTES.INTAKE)}
            >
              Start your first task
              <Icon name="arrowRight" size={13} color="#FAF8F3" />
            </Button>
          </div>
        </Card>
      </section>
      <PageFooter className="mt-12" />
    </div>
  )
}
