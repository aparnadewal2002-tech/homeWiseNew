import { useNavigate } from 'react-router'
import Icon from '@/components/common/Icon'
import PageFooter from '@/components/layout/PageFooter'
import Button from '@/components/ui/Button'
import Card from '@/components/ui/Card'
import Eyebrow from '@/components/ui/Eyebrow'
import { ROUTES } from '@/constants/routes'

export default function ConversationsPage() {
  const navigate = useNavigate()

  return (
    <div className="flex-1 overflow-y-auto pb-20">
      <section className="page-pad">
        <Eyebrow className="mb-3">Conversations · 0 ongoing</Eyebrow>
        <h1 className="mb-3 text-[clamp(22px,5vw,30px)] leading-[1.08] font-medium tracking-[-0.04em]">
          No conversations yet.
        </h1>
        <p className="mb-7 max-w-[560px] text-sm leading-relaxed text-ink-500">
          Every job you start with Homewise becomes a conversation thread, with the AI&apos;s
          actions, the scope it drafted, the contractors it found, and the quotes that came
          back. Start your first one to see it here.
        </p>

        <Card className="max-w-[540px] p-5">
          <div className="flex flex-wrap items-start gap-4">
            <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-canvas-deep">
              <Icon name="messages" size={18} color="var(--color-ink-500)" />
            </div>
            <div className="min-w-[180px] flex-1">
              <div className="mb-0.5 text-sm font-medium">Tell Homewise what&apos;s wrong.</div>
              <p className="text-[12.5px] leading-normal text-ink-500">
                The AI will ask clarifying questions, draft a contractor-ready scope, and
                gather quotes, all before any contractor sees a thing.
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
