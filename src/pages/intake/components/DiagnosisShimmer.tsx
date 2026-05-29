export default function DiagnosisShimmer() {
  return (
    <div className="animate-pulse rounded-[14px] border border-ink-100 bg-canvas-soft/60 p-4">
      <div className="mb-3 h-5 w-40 rounded-full bg-ink-100" />
      <div className="mb-2 h-3.5 rounded-full bg-ink-100" />
      <div className="mb-2 h-3.5 w-[90%] rounded-full bg-ink-100" />
      <div className="mb-4 h-3.5 w-[60%] rounded-full bg-ink-100" />
      <div className="flex gap-2">
        <div className="h-9 w-24 rounded-full bg-ink-100" />
        <div className="h-9 w-28 rounded-full bg-ink-100" />
      </div>
    </div>
  )
}
