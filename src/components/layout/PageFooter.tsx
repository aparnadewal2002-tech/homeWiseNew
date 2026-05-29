export default function PageFooter({ className }: { className?: string }) {
  return (
    <footer
      className={`footer-pad flex flex-wrap items-center justify-between gap-3 border-t border-ink-100 px-10 py-4 ${className ?? ''}`}
    >
      <div className="flex items-center gap-2">
        <span className="text-[13px] font-semibold tracking-[-0.02em] text-ink-700">
          Homewise
        </span>
        <span className="text-xs text-ink-400">· Your AI home command center</span>
      </div>
      <div className="flex items-center gap-4">
        <span className="text-xs text-ink-400">Privacy</span>
        <span className="text-xs text-ink-400">Trust & safety</span>
        <div className="flex items-center gap-1.5">
          <span className="size-1.5 rounded-full bg-trust" />
          <span className="text-xs text-ink-400">All systems normal</span>
        </div>
      </div>
    </footer>
  )
}
