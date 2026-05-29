import { cn } from '@/lib/cn'
import Rule from './Rule'

type EyebrowProps = {
  children: React.ReactNode
  className?: string
}

export default function Eyebrow({ children, className }: EyebrowProps) {
  return (
    <div className={cn('flex items-center gap-2', className)}>
      <Rule tone="strong" />
      <span className="text-[11px] font-medium tracking-[0.2em] text-ink-500 uppercase">
        {children}
      </span>
    </div>
  )
}
