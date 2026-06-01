import Eyebrow from '@/components/ui/Eyebrow'
import { cn } from '@/lib/cn'

type ChipOption = string | { label: string; value?: string; icon?: string }

type ChipGroupProps = {
  label: string
  note?: string
  number: number
  options: ChipOption[]
  selected: string | string[] | null
  onSelect: (value: string | string[]) => void
  multi?: boolean
}

const pillBase =
  'flex cursor-pointer items-center gap-1.5 rounded-full border px-4 py-2 text-[13.5px] font-medium transition-all duration-[120ms]'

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
    if (multi) {
      const current = Array.isArray(selected) ? selected : []
      onSelect(
        current.includes(val) ? current.filter((v) => v !== val) : [...current, val],
      )
      return
    }

    onSelect(val)
  }

  return (
    <section className="mb-7 border-b border-ink-100 pb-7 last:mb-0 last:border-b-0 last:pb-0">
      <Eyebrow className="mb-2">
        {String(number).padStart(2, '0')} · {label}
      </Eyebrow>
      {note ? <p className="mb-2.5 text-[12px] font-normal text-ink-500">{note}</p> : null}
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
                pillBase,
                isSelected
                  ? 'border-ink-900 bg-ink-900 text-canvas-soft'
                  : 'hairline border-ink-200 bg-card-white text-ink-900 hover:border-ink-300',
              )}
            >
              {icon ? <span className="text-[14px] leading-none">{icon}</span> : null}
              {optionLabel}
            </button>
          )
        })}
      </div>
    </section>
  )
}
