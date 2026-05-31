import { cn } from '@/lib/cn'

type CardVariant = 'default' | 'quiet' | 'flat' | 'glass'

const variantClasses: Record<CardVariant, string> = {
  default: 'hairline card-white backdrop-blur-[2px]',
  quiet: 'border border-ink-100/60 bg-canvas-soft/70',
  flat: 'hairline card-white',
  glass: 'hairline card-white backdrop-blur-[2px]',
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
      className={cn('rounded-[var(--radius-card)] p-6', variantClasses[variant], className)}
    >
      {children}
    </div>
  )
}
