import { useAppContext } from '@/contexts/AppContext'
import type { ChatMessage as ChatMessageType } from '@/types'
import AIMessage from './AIMessage'

type ChatMessageProps = {
  msg: ChatMessageType
  showPhotoUpload: boolean
  onUpload: () => void
  isUploading?: boolean
  uploadProgress?: number
  uploadError?: string | null
}

export default function ChatMessage({
  msg,
  showPhotoUpload,
  onUpload,
  isUploading,
  uploadProgress,
  uploadError,
}: ChatMessageProps) {
  const { user } = useAppContext()

  if (msg.role === 'user') {
    return (
      <div className="flex items-end justify-end gap-2.5">
        <div className="max-w-[min(420px,85%)]">
          <div className="rounded-[18px_18px_4px_18px] bg-ink-900 px-4 py-3 text-sm leading-relaxed text-canvas-soft">
            <p>{msg.content}</p>
            {msg.time && (
              <p className="mt-2 text-right text-[11px] text-ink-400">{msg.time}</p>
            )}
          </div>
        </div>
        <div className="flex size-8 shrink-0 items-center justify-center rounded-full bg-[#e5d5bc] text-[11px] font-semibold text-ink-800">
          {user.initials.charAt(0) || 'M'}
        </div>
      </div>
    )
  }

  return (
    <AIMessage
      msg={msg}
      showPhotoUpload={showPhotoUpload}
      onUpload={onUpload}
      isUploading={isUploading}
      uploadProgress={uploadProgress}
      uploadError={uploadError}
    />
  )
}
