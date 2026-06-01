import { useRef } from 'react'
import Icon from '@/components/common/Icon'
import Button from '@/components/ui/Button'
import { cn } from '@/lib/cn'
import { UPLOAD_ACCEPT_ATTRIBUTE } from '@/lib/uploadValidation'
import type { UploadItemState } from '@/types/upload'

type IntakePhotoPickerProps = {
  items: UploadItemState[]
  isUploading: boolean
  error: string | null
  onSelectFiles: (files: FileList | File[]) => void
  onRemove: (id: string) => void
}

function formatFileSize(bytes: number) {
  if (bytes < 1024 * 1024) {
    return `${Math.round(bytes / 1024)} KB`
  }

  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

export default function IntakePhotoPicker({
  items,
  isUploading,
  error,
  onSelectFiles,
  onRemove,
}: IntakePhotoPickerProps) {
  const inputRef = useRef<HTMLInputElement>(null)

  const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const { files } = event.target

    if (files?.length) {
      onSelectFiles(files)
    }

    event.target.value = ''
  }

  return (
    <div className="space-y-3">
      <div>
        <p className="text-[11px] font-semibold tracking-[0.14em] text-ink-500 uppercase">
          Photos
        </p>
        <p className="mt-1 body-md text-[12.5px] text-ink-500">
          JPEG, PNG, WebP, HEIC, or MP4 · up to 50MB each
        </p>
      </div>

      <input
        ref={inputRef}
        type="file"
        accept={UPLOAD_ACCEPT_ATTRIBUTE}
        multiple
        className="sr-only"
        onChange={handleChange}
        disabled={isUploading}
      />

      <Button
        type="button"
        variant="secondary"
        size="md"
        className="h-10 w-full gap-2 sm:w-auto"
        onClick={() => inputRef.current?.click()}
        disabled={isUploading}
      >
        <Icon name="camera" size={15} color="var(--color-ink-700)" stroke={1.8} />
        Choose files
      </Button>

      {error ? (
        <p className="body-md text-ember-500">{error}</p>
      ) : null}

      {items.length > 0 ? (
        <ul className="space-y-2">
          {items.map((item) => (
            <li
              key={item.id}
              className="hairline rounded-[14px] card-white px-3 py-2.5"
            >
              <div className="flex items-start gap-2">
                <div className="min-w-0 flex-1">
                  <p className="title-md truncate text-[13px]">{item.file.name}</p>
                  <p className="body-md text-[11px] text-ink-500">
                    {formatFileSize(item.file.size)}
                    {item.status === 'done' && item.publicUrl ? ' · Uploaded' : null}
                    {item.status === 'error' ? ' · Failed' : null}
                  </p>
                  {item.status === 'uploading' || item.status === 'presigning' ? (
                    <div className="mt-2">
                      <div className="h-1 overflow-hidden rounded-full bg-ink-100">
                        <div
                          className="h-full bg-sage-600 transition-[width] duration-150"
                          style={{ width: `${item.progress}%` }}
                        />
                      </div>
                      <p className="mt-1 body-md text-[11px] text-ink-500">
                        {item.status === 'presigning'
                          ? 'Preparing upload…'
                          : `Uploading… ${item.progress}%`}
                      </p>
                    </div>
                  ) : null}
                  {item.error ? (
                    <p className="mt-1 body-md text-[11px] text-ember-500">{item.error}</p>
                  ) : null}
                </div>
                <button
                  type="button"
                  onClick={() => onRemove(item.id)}
                  disabled={isUploading}
                  className={cn(
                    'shrink-0 rounded-lg px-2 py-1 body-md text-[11px] text-ink-500',
                    isUploading
                      ? 'cursor-not-allowed opacity-50'
                      : 'cursor-pointer hover:bg-canvas-deep',
                  )}
                >
                  Remove
                </button>
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <p className="body-md text-sm text-ink-500">
          Add at least one photo or video before submitting.
        </p>
      )}
    </div>
  )
}
