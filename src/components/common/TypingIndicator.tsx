type TypingIndicatorProps = {
  compact?: boolean
}

export default function TypingIndicator({ compact = false }: TypingIndicatorProps) {
  return (
    <div className={compact ? 'flex items-center gap-1' : 'flex items-center gap-1 px-4 py-3'}>
      {[0, 1, 2].map((i) => (
        <span
          key={i}
          className="inline-block size-[5px] rounded-full bg-ink-300"
          style={{
            animation: `typing 1.4s ease ${i * 0.2}s infinite`,
          }}
        />
      ))}
    </div>
  )
}
