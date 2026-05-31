import { useNavigate } from 'react-router'
import Icon from '@/components/common/Icon'
import PageFooter from '@/components/layout/PageFooter'
import Button from '@/components/ui/Button'
import Eyebrow from '@/components/ui/Eyebrow'
import { ROUTES } from '@/constants/routes'

export default function SchedulePage() {
  const navigate = useNavigate()

  return (
    <div className="flex min-h-screen flex-col overflow-y-auto">
      <section className="page-pad flex-1">
        <Eyebrow className="mb-3">Schedule · Nothing booked</Eyebrow>
        <h1 className="section-l mb-2">No visits on the calendar.</h1>
        <p className="body-md mb-7 max-w-[540px] text-[13px] text-ink-500">
          Once you approve a contractor, Homewise schedules the visit and the calendar fills
          in. Reminders, reschedules, and follow-ups all live here.
        </p>

        <div className="max-w-[620px] rounded-[12px] border border-dashed border-ink-200 p-5">
          <div className="flex flex-wrap items-center gap-4">
            <div className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-canvas-deep">
              <Icon name="calendar" size={16} color="var(--color-ink-500)" stroke={1.8} />
            </div>
            <div className="min-w-[180px] flex-1">
              <div className="mb-0.5 text-[13.5px] font-medium text-ink-900">
                Start a task to see your first visit.
              </div>
              <p className="body-md text-[12px] text-ink-500">
                The AI handles the back-and-forth with the contractor, then proposes time
                slots and confirms with both sides.
              </p>
            </div>
            <Button
              variant="primary"
              size="md"
              className="shrink-0 gap-1.5 rounded-[10px]"
              onClick={() => navigate(ROUTES.INTAKE)}
            >
              Start your first task
              <Icon name="arrowRight" size={13} color="var(--color-canvas-soft)" stroke={2} />
            </Button>
          </div>
        </div>
      </section>

      <PageFooter />
    </div>
  )
}