import { cn } from '@/lib/cn'

type PillTone = 'neutral' | 'sage' | 'ember' | 'sky' | 'live' | 'soft'

const toneClasses: Record<PillTone, string> = {
  neutral: 'border-ink-200 bg-ink-100/80 text-ink-700',
  sage: 'border-sage-100 bg-trust-tint text-sage-600',
  ember: 'border-ember-100 bg-caution-tint text-ember-500',
  sky: 'border-sky-100 bg-info-tint text-sky-700',
  live: 'border-sage-100 bg-trust-tint text-sage-600',
  soft: 'border-transparent bg-ink-100/55 text-ink-500',
}

type PillProps = {
  tone?: PillTone
  children: React.ReactNode
  className?: string
}

export default function Pill({ tone = 'neutral', children, className }: PillProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-[3px] text-xs leading-[1.4] font-medium',
        toneClasses[tone],
        className,
      )}
    >
      {tone === 'live' && (
        <span
          className="size-1.5 shrink-0 rounded-full bg-sage-500"
          style={{ animation: 'pulse-dot 1.8s ease-in-out infinite' }}
        />
      )}
      {children}
    </span>
  )
}
