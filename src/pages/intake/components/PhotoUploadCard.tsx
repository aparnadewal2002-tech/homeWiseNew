import Icon from '@/components/common/Icon'

type PhotoUploadCardProps = {
  photos: string[]
  photoUploaded?: boolean
  showPhotoUpload: boolean
  onUpload: () => void
  time?: string
}

export default function PhotoUploadCard({
  photos,
  photoUploaded,
  showPhotoUpload,
  onUpload,
  time,
}: PhotoUploadCardProps) {
  return (
    <article className="mt-2 overflow-hidden rounded-[14px] border border-dashed border-ink-200 bg-canvas-soft/50">
      <header className="border-b border-ink-100/80 px-4 py-2.5">
        <div className="flex items-center gap-1.5">
          <Icon name="camera" size={12} color="var(--color-ink-500)" />
          <span className="text-[11px] font-semibold tracking-[0.12em] text-ink-500 uppercase">
            Photos requested · {photos.length} shots
          </span>
        </div>
      </header>
      <ul className="py-1">
        {photos.map((p, pi) => (
          <li key={p} className="flex items-start gap-2.5 px-4 py-2">
            <span className="mt-px min-w-4 text-xs font-medium text-ink-400">{pi + 1}</span>
            <span className="text-[13px] leading-snug text-ink-700">{p}</span>
          </li>
        ))}
      </ul>
      {photoUploaded ? (
        <footer className="flex items-center gap-1.5 border-t border-ink-100 px-4 py-2.5">
          <Icon name="check" size={13} color="var(--color-trust)" stroke={2} />
          <span className="text-[13px] font-medium text-trust">Photos uploaded</span>
          {time && (
            <span className="ml-auto text-[11px] text-ink-400">{time}</span>
          )}
        </footer>
      ) : (
        showPhotoUpload && (
          <footer className="space-y-2 border-t border-ink-100 px-4 py-3">
            <button
              type="button"
              onClick={onUpload}
              className="grain-dark flex h-10 w-full cursor-pointer items-center justify-center gap-1.5 rounded-full border-none bg-ink-900 text-[13px] font-medium text-canvas-soft shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]"
            >
              <Icon name="camera" size={13} color="#FAF8F3" />
              Upload photos
            </button>
            {time && (
              <p className="text-right text-[11px] text-ink-400">{time}</p>
            )}
          </footer>
        )
      )}
    </article>
  )
}
