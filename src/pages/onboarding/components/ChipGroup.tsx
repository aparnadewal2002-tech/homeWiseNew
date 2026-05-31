import Eyebrow from '@/components/ui/Eyebrow'
import { cn } from '@/lib/cn'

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

const pillToneClasses = {
  selected: 'bg-ink-900 text-white border-ink-900',
  unselected: 'hairline border-ink-200 card-white text-ink-900',
} as const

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
      <Eyebrow className="mb-2.5">
        {String(number).padStart(2, '0')} · {label}
      </Eyebrow>
      {note ? <p className="mb-2.5 text-xs text-ink-400">{note}</p> : null}
      <div className="flex flex-wrap gap-2">
        {options.map((opt) => {
          const val = typeof opt === 'string' ? opt : (opt.value ?? opt.label)
          const optionLabel = typeof opt === 'string' ? opt : opt.label
          const icon = typeof opt === 'string' ? undefined : opt.icon
          const isSelected = multi
            ? Array.isArray(selected) && selected.includes(val)
            : selected === val

          return (
            <button
              key={val}
              type="button"
              onClick={() => toggle(val)}
              className={cn(
                'flex cursor-pointer items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[13.5px] font-medium transition-all duration-[120ms]',
                isSelected ? pillToneClasses.selected : pillToneClasses.unselected,
              )}
            >
              {icon && <span className="text-xs">{icon}</span>}
              {optionLabel}
            </button>
          )
        })}
      </div>
    </section>
  )
}