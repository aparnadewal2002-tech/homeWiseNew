import Icon from '@/components/common/Icon'
import TypingIndicator from '@/components/common/TypingIndicator'
import type { ChatMessage } from '@/types'
import { cn } from '@/lib/cn'
import PhotoUploadCard from './PhotoUploadCard'

type AIMessageProps = {
  msg: ChatMessage
  showPhotoUpload: boolean
  onUpload: () => void
  isUploading?: boolean
  uploadProgress?: number
  uploadError?: string | null
}

export default function AIMessage({
  msg,
  showPhotoUpload,
  onUpload,
  isUploading,
  uploadProgress,
  uploadError,
}: AIMessageProps) {
  return (
    <div
      className={cn(
        'flex gap-2.5',
        msg.isTyping ? 'items-end' : 'items-start',
      )}
    >
      <div
        className={cn(
          'flex size-8 shrink-0 items-center justify-center rounded-full bg-sage-600',
          !msg.isTyping && 'mt-0.5',
        )}
      >
        <Icon name="sparkles" size={13} color="#FAF8F3" stroke={2} />
      </div>
      {msg.isTyping ? (
        <div className="max-w-[min(520px,85%)] rounded-[4px_18px_18px_18px] bg-canvas-deep/80 px-4 py-3">
          <div className="flex items-center gap-2.5">
            <TypingIndicator compact />
            {msg.typingLabel ? (
              <span className="text-[13px] leading-snug text-ink-500">{msg.typingLabel}</span>
            ) : null}
          </div>
        </div>
      ) : (
        <div className="max-w-[min(520px,85%)] flex-1">
          {msg.content && (
            <div
              className={cn(
                'rounded-[4px_18px_18px_18px] bg-canvas-deep/80 px-4 py-3 text-sm leading-relaxed text-ink-900',
                msg.isAnalysis && 'border-l-[3px] border-l-trust bg-white',
              )}
            >
              <p>{msg.content}</p>
              {msg.time && !msg.photos && (
                <p className="mt-2 text-right text-[11px] text-ink-400">{msg.time}</p>
              )}
            </div>
          )}
          {msg.photos && (
            <PhotoUploadCard
              photos={msg.photos}
              photoUploaded={msg.photoUploaded}
              showPhotoUpload={showPhotoUpload}
              onUpload={onUpload}
              isUploading={isUploading}
              uploadProgress={uploadProgress}
              uploadError={uploadError}
              time={msg.time}
            />
          )}
        </div>
      )}
    </div>
  )
}
