type ChipOption = string | { label: string; value?: string; icon?: string }

type ChipGroupProps = {
  label: string
  note?: string
  number: number
  options: ChipOption[]
  selected: string | string[]
  onSelect: (value: string | string[]) => void
  multi?: boolean
}

export default function ChipGroup({
  label,
  note,
  number,
  options,
  selected,
  onSelect,
  multi = false,
}: ChipGroupProps) {
  const toggle = (val: string) => {
    if (multi && Array.isArray(selected)) {
      onSelect(
        selected.includes(val)
          ? selected.filter((v) => v !== val)
          : [...selected, val],
      )
    } else {
      onSelect(val)
    }
  }

  return (
    <section className="mb-7">
      <header className="mb-2.5 flex items-center gap-2.5">
        <span className="text-[13px] font-medium text-ink-500">
          {String(number).padStart(2, '0')}
        </span>
        <span className="h-px w-4 bg-ink-300" />
        <span className="text-sm font-medium">{label}</span>
        {note && <span className="text-xs text-ink-400">{note}</span>}
      </header>
      <div className="flex flex-wrap gap-2">
        {options.map((opt) => {
          const val = typeof opt === 'string' ? opt : (opt.value ?? opt.label)
          const label = typeof opt === 'string' ? opt : opt.label
          const icon = typeof opt === 'string' ? undefined : opt.icon
          const isSelected = multi
            ? Array.isArray(selected) && selected.includes(val)
            : selected === val

          return (
            <button
              key={val}
              type="button"
              onClick={() => toggle(val)}
              className={[
                'flex cursor-pointer items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-[13.5px] font-medium transition-all duration-120',
                isSelected
                  ? 'border-ink-900 bg-ink-900 text-canvas-soft'
                  : 'border-ink-200 bg-white text-ink-900',
              ].join(' ')}
            >
              {icon && <span className="text-xs">{icon}</span>}
              {label}
            </button>
          )
        })}
      </div>
    </section>
  )
}
