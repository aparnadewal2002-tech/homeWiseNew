import { cn } from '@/lib/cn'

type RuleTone = 'default' | 'strong' | 'soft' | 'trust'

const toneClasses: Record<RuleTone, string> = {
  default: 'bg-ink-200',
  strong: 'bg-ink-300',
  soft: 'bg-ink-100',
  trust: 'bg-sage-300',
}

type RuleProps = {
  width?: number
  tone?: RuleTone
  className?: string
}

export default function Rule({ width = 24, tone = 'default', className }: RuleProps) {
  return (
    <div
      className={cn('h-px shrink-0', toneClasses[tone], className)}
      style={{ width }}
    />
  )
}
