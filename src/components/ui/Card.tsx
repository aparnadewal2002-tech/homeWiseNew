import { cn } from '@/lib/cn'

type CardVariant = 'default' | 'quiet' | 'flat'

const variantClasses: Record<CardVariant, string> = {
  default: 'border border-ink-100 bg-white/85 backdrop-blur-[2px]',
  quiet: 'border border-ink-100/60 bg-canvas-soft/70',
  flat: 'border border-ink-100/80 bg-white',
}

type CardProps = {
  children: React.ReactNode
  variant?: CardVariant
  className?: string
}

export default function Card({
  children,
  variant = 'default',
  className,
}: CardProps) {
  return (
    <div
      className={cn('rounded-[24px] p-6', variantClasses[variant], className)}
    >
      {children}
    </div>
  )
}
