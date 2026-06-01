import { useCallback, useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router'
import { useAuth } from '@clerk/clerk-react'
import Icon from '@/components/common/Icon'
import Pill from '@/components/ui/Pill'
import { ROUTES } from '@/constants/routes'
import { useAppContext } from '@/contexts/AppContext'
import { resolveAuthToken } from '@/lib/authToken'
import { uploadFilesWithPresign } from '@/lib/uploadApi'
import { UPLOAD_ACCEPT_ATTRIBUTE } from '@/lib/uploadValidation'
import ChatMessage from './components/ChatMessage'
import DiagnosisShimmer from './components/DiagnosisShimmer'
import MessageInput from './components/MessageInput'
import { STAGES, type ChatStage } from './constants'
import { useChat } from './hooks/useChat'
import { useJobIntake } from './hooks/useJobIntake'

function getStatusLabel(stage: ChatStage, photoUploaded: boolean): string {
  if (stage === STAGES.ANALYZING) {
    return 'Analyzing photos'
  }

  if (stage === STAGES.DONE) {
    return 'Scope ready'
  }

  if (photoUploaded) {
    return 'Photos uploaded'
  }

  return 'Photos needed'
}

function getUserDescription(
  messages: { role: string; content?: string | null }[],
): string {
  const lastUser = [...messages]
    .reverse()
    .find((message) => message.role === 'user' && message.content?.trim())

  return lastUser?.content?.trim() ?? ''
}

export default function IntakePage() {
  const navigate = useNavigate()
  const { getToken } = useAuth()
  const { setHasTask, intakeSessionKey } = useAppContext()
  const fileInputRef = useRef<HTMLInputElement>(null)
  const chatContainerRef = useRef<HTMLDivElement>(null)
  const responseRef = useRef<HTMLDivElement>(null)

  const [stage, setStage] = useState<ChatStage>(STAGES.INIT)
  const [photoUploaded, setPhotoUploaded] = useState(false)
  const [isUploadingPhotos, setIsUploadingPhotos] = useState(false)
  const [uploadProgress, setUploadProgress] = useState(0)
  const [uploadError, setUploadError] = useState<string | null>(null)
  const [submitError, setSubmitError] = useState<string | null>(null)

  const { loading, job, createJob, resetJob } = useJobIntake(getToken)
  const {
    messages,
    setMessages,
    stage: chatStage,
    setStage: setChatStage,
    input,
    setInput,
    isTyping,
    bottomRef,
    handleSend,
    resetChat,
  } = useChat()

  const showPhotoUpload =
    chatStage === STAGES.PHOTOS_REQUESTED && !photoUploaded
  const isBusy = loading || isTyping || isUploadingPhotos

  const openFilePicker = useCallback(() => {
    fileInputRef.current?.click()
  }, [])

  const handleUploadFiles = useCallback(
    async (fileList: FileList | File[]) => {
      const files = Array.from(fileList)

      if (files.length === 0) {
        return
      }

      const description = getUserDescription(messages)

      if (!description) {
        setUploadError('Describe the issue in the chat before uploading photos.')
        return
      }

      setUploadError(null)
      setSubmitError(null)
      setUploadProgress(0)
      setIsUploadingPhotos(true)
      setStage(STAGES.ANALYZING)
      setChatStage(STAGES.ANALYZING)
      setHasTask(true)

      try {
        const token = await resolveAuthToken(getToken)
        const jobId = crypto.randomUUID()

        const publicUrls = await uploadFilesWithPresign(
          jobId,
          files,
          token,
          setUploadProgress,
        )

        const result = await createJob(description, publicUrls, token)

        setPhotoUploaded(true)
        setIsUploadingPhotos(false)

        const analysisTime = new Date().toLocaleTimeString([], {
          hour: 'numeric',
          minute: '2-digit',
        })

        setMessages((current) => [
          ...current
            .filter((message) => !message.isTyping)
            .map((message) =>
              message.photos
                ? { ...message, photoUploaded: true, time: analysisTime }
                : message,
            ),
          {
            role: 'ai',
            content:
              result.diagnosis?.issue ??
              result.diagnosis?.scopeOfWork ??
              result.message ??
              'Your scope is ready for contractor review.',
            isAnalysis: true,
            time: analysisTime,
          },
        ])
        setStage(STAGES.DONE)
        setChatStage(STAGES.DONE)
      } catch (error) {
        const message =
          error instanceof Error
            ? error.message
            : 'Something went wrong while uploading or creating your job.'

        setUploadError(message)
        setSubmitError(null)
        setPhotoUploaded(false)
        setIsUploadingPhotos(false)
        setStage(STAGES.PHOTOS_REQUESTED)
        setChatStage(STAGES.PHOTOS_REQUESTED)
      }
    },
    [createJob, getToken, messages, setChatStage, setHasTask, setMessages],
  )

  const handleFileInputChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const { files } = event.target

    if (files?.length) {
      void handleUploadFiles(files)
    }

    event.target.value = ''
  }

  const handleStartOver = useCallback(() => {
    resetChat()
    resetJob()
    setPhotoUploaded(false)
    setIsUploadingPhotos(false)
    setStage(STAGES.INIT)
    setChatStage(STAGES.INIT)
    setUploadProgress(0)
    setUploadError(null)
    setSubmitError(null)
    setHasTask(false)
  }, [
    resetChat,
    resetJob,
    setChatStage,
    setHasTask,
  ])

  const lastIntakeSessionKey = useRef(intakeSessionKey)

  useEffect(() => {
    if (lastIntakeSessionKey.current === intakeSessionKey) {
      return
    }

    lastIntakeSessionKey.current = intakeSessionKey
    handleStartOver()
  }, [intakeSessionKey, handleStartOver])

  useEffect(() => {
    if (chatStage === STAGES.PHOTOS_REQUESTED && stage === STAGES.INIT) {
      setStage(STAGES.PHOTOS_REQUESTED)
    }
  }, [chatStage, stage])

  useEffect(() => {
    if (!loading && !job) {
      return
    }

    const scrollToResponse = () => {
      const container = chatContainerRef.current
      if (!container) {
        return
      }

      const target = responseRef.current?.offsetTop ?? 0
      container.scrollTo({ top: Math.max(target - 12, 0), behavior: 'smooth' })
    }

    requestAnimationFrame(scrollToResponse)
  }, [loading, job])

  return (
    <div className="flex flex-1 flex-col overflow-hidden bg-canvas">
      <input
        ref={fileInputRef}
        type="file"
        accept={UPLOAD_ACCEPT_ATTRIBUTE}
        multiple
        className="sr-only"
        onChange={handleFileInputChange}
      />

      <header className="shrink-0 px-4 py-3 sm:px-6">
        <button
          type="button"
          onClick={() => navigate(ROUTES.OVERVIEW)}
          className="hairline flex h-[34px] cursor-pointer items-center gap-1.5 rounded-[10px] card-white px-3 text-[13px] font-medium text-ink-700"
        >
          <Icon name="arrowLeft" size={13} color="var(--color-ink-700)" stroke={2} />
          Back to home
        </button>
      </header>

      <div className="flex min-h-0 flex-1 flex-col px-4 pb-4 sm:px-6">
        <div className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-[var(--radius-card)] hairline card-white">
          <div className="flex shrink-0 items-center justify-between border-b border-ink-100 px-4 py-3">
            <Pill tone="live">{getStatusLabel(stage, photoUploaded)}</Pill>
            <button
              type="button"
              onClick={handleStartOver}
              className="flex cursor-pointer items-center gap-1.5 body-md text-[13px] font-medium text-ink-500 transition-colors hover:text-ink-800"
            >
              <Icon name="refresh" size={13} color="var(--color-ink-500)" stroke={2} />
              Start over
            </button>
          </div>

          <div
            ref={chatContainerRef}
            className="chat-pad flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto px-4 py-4"
          >
            {messages.map((msg, index) => (
              <div key={`${msg.role}-${index}-${msg.content ?? msg.typingLabel ?? 'typing'}`} className="animate-fade">
                <ChatMessage
                  msg={msg}
                  showPhotoUpload={showPhotoUpload && Boolean(msg.photos)}
                  onUpload={openFilePicker}
                  isUploading={Boolean(msg.photos) && isUploadingPhotos}
                  uploadProgress={uploadProgress}
                  uploadError={msg.photos ? uploadError : null}
                />
              </div>
            ))}

            <div ref={responseRef}>
              {loading && stage === STAGES.ANALYZING && (
                <div className="animate-fade">
                  <DiagnosisShimmer />
                </div>
              )}

              {submitError ? (
                <div className="hairline rounded-[16px] card-white px-4 py-3 body-md text-ember-500">
                  {submitError}
                </div>
              ) : null}

              {job && stage === STAGES.DONE && job.diagnosis ? (
                <div className="mt-2 hairline rounded-[14px] card-white p-4">
                  <p className="text-[11px] font-semibold tracking-[0.14em] text-ink-500 uppercase">
                    Scope of work
                  </p>
                  <p className="mt-1 body-md text-ink-900">
                    {job.diagnosis.scopeOfWork ?? 'Pending contractor review.'}
                  </p>
                  <p className="mt-3 text-[11px] font-semibold tracking-[0.14em] text-ink-500 uppercase">
                    Estimated cost
                  </p>
                  <p className="mt-1 figure body-md text-ink-900">
                    ${job.diagnosis.estimatedCost?.min ?? 0} – $
                    {job.diagnosis.estimatedCost?.max ?? 0}
                  </p>
                </div>
              ) : null}
            </div>

            <div ref={bottomRef} />
          </div>

          <MessageInput
            input={input}
            setInput={setInput}
            onSend={handleSend}
            onAttach={openFilePicker}
            placeholder="Reply to Homewise..."
            disabled={isBusy || chatStage === STAGES.ANALYZING || chatStage === STAGES.DONE}
          />
        </div>
      </div>
    </div>
  )
}
