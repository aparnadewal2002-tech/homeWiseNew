import { useNavigate } from 'react-router'
import Icon from '@/components/common/Icon'
import PageFooter from '@/components/layout/PageFooter'
import Button from '@/components/ui/Button'
import Eyebrow from '@/components/ui/Eyebrow'
import { ROUTES } from '@/constants/routes'

export default function ConversationsPage() {
  const navigate = useNavigate()

  return (
    <div className="flex min-h-screen flex-col overflow-y-auto">
      <section className="page-pad flex-1">
        <Eyebrow className="mb-3">Conversations · 0 ongoing</Eyebrow>
        <h1 className="section-l mb-2">No conversations yet.</h1>
        <p className="body-md mb-7 max-w-[560px] text-[13px] text-ink-500">
          Every job you start with Homewise becomes a conversation thread, with the AI&apos;s
          actions, the scope it drafted, the contractors it found, and the quotes that came
          back. Start your first one to see it here.
        </p>

        <div className="max-w-[620px] rounded-[12px] border border-dashed border-ink-200 p-5">
          <div className="flex flex-wrap items-center gap-4">
            <div className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-canvas-deep">
              <Icon name="messages" size={16} color="var(--color-ink-500)" stroke={1.8} />
            </div>
            <div className="min-w-[180px] flex-1">
              <div className="mb-0.5 text-[13.5px] font-medium text-ink-900">
                Tell Homewise what&apos;s wrong.
              </div>
              <p className="body-md text-[12px] text-ink-500">
                The AI will ask clarifying questions, draft a contractor-ready scope, and
                gather quotes, all before any contractor sees a thing.
              </p>
            </div>
            <Button
              variant="primary"
              size="md"
              className="shrink-0 gap-1.5 rounded-[10px]"
              onClick={() => navigate(ROUTES.INTAKE)}
            >
              <Icon name="sparkles" size={13} color="var(--color-canvas-soft)" stroke={2} />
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