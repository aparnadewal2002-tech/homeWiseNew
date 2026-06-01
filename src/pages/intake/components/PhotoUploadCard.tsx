import Icon from '@/components/common/Icon'
import Button from '@/components/ui/Button'

type PhotoUploadCardProps = {
  photos: string[]
  photoUploaded?: boolean
  showPhotoUpload: boolean
  onUpload: () => void
  isUploading?: boolean
  uploadProgress?: number
  uploadError?: string | null
  time?: string
}

export default function PhotoUploadCard({
  photos,
  photoUploaded,
  showPhotoUpload,
  onUpload,
  isUploading = false,
  uploadProgress = 0,
  uploadError,
  time,
}: PhotoUploadCardProps) {
  return (
    <article className="mt-2 overflow-hidden rounded-[14px] border border-dashed border-ink-200 bg-canvas-soft/50">
      <header className="border-b border-ink-100/80 px-4 py-2.5">
        <div className="flex items-center gap-1.5">
          <Icon name="camera" size={12} color="var(--color-ink-500)" stroke={2} />
          <span className="text-[11px] font-semibold tracking-[0.12em] text-ink-500 uppercase">
            Photos requested · {photos.length} shots
          </span>
        </div>
      </header>
      <ul className="py-1">
        {photos.map((label, index) => (
          <li key={label} className="flex items-start gap-2.5 px-4 py-2">
            <span className="mt-px min-w-4 text-xs font-medium text-ink-400">{index + 1}</span>
            <span className="text-[13px] leading-snug text-ink-700">{label}</span>
          </li>
        ))}
      </ul>
      {photoUploaded && !isUploading ? (
        <footer className="flex items-center gap-1.5 border-t border-ink-100 px-4 py-2.5">
          <Icon name="check" size={13} color="var(--color-trust)" stroke={2} />
          <span className="text-[13px] font-medium text-trust">Photos uploaded</span>
          {time ? (
            <span className="ml-auto text-[11px] text-ink-400">{time}</span>
          ) : null}
        </footer>
      ) : null}
      {(showPhotoUpload || isUploading) && !photoUploaded ? (
        <footer className="space-y-2 border-t border-ink-100 px-4 py-3">
          <Button
            type="button"
            variant="primary"
            size="md"
            className="h-10 w-full gap-1.5 rounded-full"
            onClick={onUpload}
            disabled={isUploading}
          >
            <Icon name="camera" size={13} color="var(--color-canvas-soft)" stroke={2} />
            {isUploading ? `Uploading… ${uploadProgress}%` : 'Upload photos'}
          </Button>
          {isUploading ? (
            <div className="h-1 overflow-hidden rounded-full bg-ink-100">
              <div
                className="h-full bg-sage-600 transition-[width] duration-150"
                style={{ width: `${uploadProgress}%` }}
              />
            </div>
          ) : null}
          {uploadError ? (
            <p className="body-md text-[12px] text-ember-500">{uploadError}</p>
          ) : null}
          {time ? (
            <p className="text-right text-[11px] text-ink-400">{time}</p>
          ) : null}
        </footer>
      ) : null}
    </article>
  )
}
