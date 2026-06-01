import { useRef } from 'react'
import Icon from '@/components/common/Icon'
import { cn } from '@/lib/cn'

type MessageInputProps = {
  input: string
  setInput: (value: string) => void
  onSend: () => void
  onAttach?: () => void
  placeholder?: string
  disabled?: boolean
  buttonIcon?: 'arrowUp' | 'check'
  className?: string
}

export default function MessageInput({
  input,
  setInput,
  onSend,
  onAttach,
  placeholder = 'Reply to Homewise...',
  disabled = false,
  buttonIcon = 'arrowUp',
  className,
}: MessageInputProps) {
  const inputRef = useRef<HTMLInputElement>(null)
  const canSubmit = input.trim().length > 0 && !disabled

  return (
    <footer
      className={cn(
        'flex shrink-0 items-center gap-2.5 border-t border-ink-100 bg-white px-4 py-3.5',
        className,
      )}
    >
      <button
        type="button"
        onClick={onAttach}
        disabled={disabled || !onAttach}
        className="cursor-pointer rounded-lg p-1.5 text-ink-400 transition-colors hover:text-ink-600 disabled:cursor-not-allowed disabled:opacity-50"
        aria-label="Attach file"
      >
        <Icon name="paperclip" size={18} color="var(--color-ink-400)" stroke={1.8} />
      </button>

      <div className="relative min-w-0 flex-1">
        <input
          ref={inputRef}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => {
            if (disabled) return
            if (e.key === 'Enter' && !e.shiftKey) {
              e.preventDefault()
              if (canSubmit) onSend()
            }
          }}
          placeholder={placeholder}
          disabled={disabled}
          className="h-11 w-full rounded-full border border-ink-200 bg-white pr-11 pl-4 text-sm text-ink-900 outline-none transition-colors placeholder:text-ink-400 focus:border-ink-300 disabled:cursor-not-allowed disabled:opacity-60"
        />
        <button
          type="button"
          onClick={canSubmit ? onSend : undefined}
          disabled={!canSubmit}
          className={cn(
            'absolute top-1/2 right-1.5 flex size-8 -translate-y-1/2 items-center justify-center rounded-full transition-colors',
            canSubmit
              ? 'cursor-pointer bg-ink-100 text-ink-700 hover:bg-ink-200'
              : 'cursor-default text-ink-300',
          )}
          aria-label="Send message"
        >
          <Icon
            name={buttonIcon}
            size={buttonIcon === 'check' ? 14 : 15}
            color={canSubmit ? 'var(--color-ink-700)' : 'var(--color-ink-300)'}
            stroke={2.2}
          />
        </button>
      </div>

      <button
        type="button"
        className="cursor-pointer rounded-lg p-1.5 text-ink-400 transition-colors hover:text-ink-600"
        aria-label="Voice input"
      >
        <Icon name="mic" size={18} color="var(--color-ink-400)" />
      </button>
    </footer>
  )
}
