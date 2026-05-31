import { cn } from '@/lib/cn'

type ButtonVariant =
  | 'primary'
  | 'secondary'
  | 'ghost'
  | 'sage'
  | 'outline'
  | 'soft'

type ButtonSize = 'sm' | 'md' | 'lg'

const sizeClasses: Record<ButtonSize, string> = {
  sm: 'h-8 px-3 text-[12.5px]',
  md: 'h-10 px-4 text-[13.5px]',
  lg: 'h-11 px-5 text-sm',
}

const variantClasses: Record<ButtonVariant, string> = {
  primary: 'hairline-strong border-ink-900 bg-ink-900 text-canvas-soft',
  secondary: 'hairline bg-card-white text-ink-900',
  ghost: 'border border-transparent bg-transparent text-ink-700',
  sage: 'hairline border-trust bg-trust text-canvas-soft',
  outline: 'hairline bg-transparent text-ink-900',
  soft: 'border border-transparent bg-ink-100/60 text-ink-900',
}

type ButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: ButtonVariant
  size?: ButtonSize
}

export default function Button({
  variant = 'primary',
  size = 'md',
  className,
  children,
  ...props
}: ButtonProps) {
  return (
    <button
      type="button"
      className={cn(
        'inline-flex items-center justify-center gap-1.5 rounded-[var(--radius-btn)] leading-none font-medium tracking-[-0.005em] whitespace-nowrap transition-[opacity,transform] duration-150 hover:opacity-[0.82] active:scale-[0.98]',
        sizeClasses[size],
        variantClasses[variant],
        className,
      )}
      {...props}
    >
      {children}
    </button>
  )
}
