import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router'
import Icon from '@/components/common/Icon'
import TypingIndicator from '@/components/common/TypingIndicator'
import Card from '@/components/ui/Card'
import Pill from '@/components/ui/Pill'
import { ROUTES } from '@/constants/routes'
import { useAppContext } from '@/contexts/AppContext'
import ChatMessage from './components/ChatMessage'
import DiagnosisShimmer from './components/DiagnosisShimmer'
import MessageInput from './components/MessageInput'
import { useChat } from './hooks/useChat'
import { useJobIntake } from './hooks/useJobIntake'

const DEFAULT_DESCRIPTION = 'My bathroom sink is leaking and I need someone this week.'

const QUICK_PROMPTS = [
  DEFAULT_DESCRIPTION,
  'My kitchen sink is leaking and I need someone this week.',
  'My shower is leaking and I need someone this week.',
]

const PHOTO_OPTIONS = [
  {
    label: 'Under sink',
    url: 'https://images.unsplash.com/photo-1583853038597-ce80b7e4c6d2?w=800',
  },
  {
    label: 'Faucet base',
    url: 'https://images.unsplash.com/photo-1504307651254-35680f356dfd?w=800',
  },
  {
    label: 'Cabinet area',
    url: 'https://images.unsplash.com/photo-1517048676732-d65bc937f952?w=800',
  },
]

export default function IntakePage() {
  const navigate = useNavigate()
  const { setHasTask } = useAppContext()
  const [submitError, setSubmitError] = useState<string | null>(null)
  const [customPhotoUrl, setCustomPhotoUrl] = useState('')
  const [selectedPhotoUrls, setSelectedPhotoUrls] = useState<string[]>([])
  const chatContainerRef = useRef<HTMLDivElement>(null)
  const responseRef = useRef<HTMLDivElement>(null)
  const { loading, job, createJob } = useJobIntake()

  const { messages, input, setInput, isTyping, bottomRef, handleSend } = useChat({
    onSubmit: async (description) => {
      setSubmitError(null)

      if (selectedPhotoUrls.length === 0) {
        setSubmitError('Please select at least one photo URL before submitting.')
        return
      }

      setHasTask(true)

      try {
        await createJob(description, selectedPhotoUrls)
      } catch (error) {
        setSubmitError(
          error instanceof Error
            ? error.message
            : 'Something went wrong while creating the job.',
        )
      }
    },
  })

  const togglePhotoUrl = (url: string) => {
    setSubmitError(null)
    setSelectedPhotoUrls((current) =>
      current.includes(url)
        ? current.filter((item) => item !== url)
        : [...current, url],
    )
  }

  const addCustomPhotoUrl = () => {
    const trimmedUrl = customPhotoUrl.trim()

    if (!trimmedUrl) {
      return
    }

    try {
      const parsed = new URL(trimmedUrl)
      if (!['http:', 'https:'].includes(parsed.protocol)) {
        throw new Error()
      }
    } catch {
      setSubmitError('Please enter a valid http or https image URL.')
      return
    }

    setSubmitError(null)

    if (!selectedPhotoUrls.includes(trimmedUrl)) {
      setSelectedPhotoUrls((current) => [...current, trimmedUrl])
    }

    setCustomPhotoUrl('')
  }

  const hasSelectedPhotos = selectedPhotoUrls.length > 0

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
      const nextTop = Math.max(target - 12, 0)

      container.scrollTo({ top: nextTop, behavior: 'smooth' })
    }

    requestAnimationFrame(scrollToResponse)
  }, [loading, job])

  return (
    <div className="flex flex-1 flex-col overflow-hidden">
      <header className="flex shrink-0 items-center justify-between border-b border-ink-100 bg-canvas-soft px-4 py-2.5">
        <button
          type="button"
          onClick={() => navigate(ROUTES.OVERVIEW)}
          className="flex h-[34px] cursor-pointer items-center gap-1.5 rounded-[10px] border border-ink-100 bg-white px-3 text-[13px] font-medium text-ink-700"
        >
          <Icon name="arrowLeft" size={13} color="var(--color-ink-700)" />
          <span className="hide-mobile">Back to overview</span>
        </button>
        <span className="text-[11px] font-medium tracking-[0.16em] text-ink-400 uppercase">
          New AI Task · Intake
        </span>
      </header>

      <div className="flex shrink-0 items-center justify-between border-b border-ink-100 bg-white px-4 py-2">
        <div className="flex items-center gap-2">
          <Pill tone="live">Live</Pill>
          <span className="text-[13px] font-medium">Intake conversation</span>
          <span className="hide-mobile text-xs text-ink-400">· started 10:28 AM</span>
        </div>
        <div className="hide-mobile flex items-center gap-1.5">
          <Icon name="camera" size={13} color="var(--color-ink-400)" />
          <span className="text-xs text-ink-400">Photos auto-analyzed</span>
        </div>
      </div>

      <section className="intake-hero shrink-0 border-b border-ink-100 bg-canvas px-6 py-5 text-center">
        <div className="mb-2 flex items-center justify-center gap-2">
          <Icon name="sparkles" size={12} color="var(--color-sage-600)" stroke={2.2} />
          <span className="text-[11px] font-medium tracking-[0.16em] text-sage-600 uppercase">
            Live intake · Homewise is listening
          </span>
        </div>
        <h2 className="mb-1 text-[clamp(17px,4vw,22px)] font-medium tracking-[-0.04em]">
          Tell Homewise what happened.
        </h2>
        <p className="text-[13px] leading-normal text-ink-500">
          Use the quick prompts below, edit the description, and choose the photos before submitting.
        </p>
      </section>



      <div
        ref={chatContainerRef}
        className="chat-pad flex flex-1 flex-col gap-4 overflow-y-auto px-4 py-4 pb-20"
      >


        <div className="px-4 py-4">
          <Card className="p-4">
            <div className="space-y-4">
              <div>
                <p className="text-[11px] font-semibold tracking-[0.14em] text-ink-500 uppercase">
                  Quick prompts
                </p>
                <div className="mt-2 flex flex-wrap gap-2">
                  {QUICK_PROMPTS.map((prompt) => {
                    const isActive = input === prompt

                    return (
                      <button
                        key={prompt}
                        type="button"
                        onClick={() => setInput(prompt)}
                        className={
                          isActive
                            ? 'rounded-full border border-ink-900 bg-ink-900 px-3.5 py-1.5 text-[13px] font-medium text-canvas-soft'
                            : 'rounded-full border border-ink-200 bg-white px-3.5 py-1.5 text-[13px] font-medium text-ink-900'
                        }
                      >
                        {prompt}
                      </button>
                    )
                  })}
                </div>
              </div>

              <div>
                <p className="text-[11px] font-semibold tracking-[0.14em] text-ink-500 uppercase">
                  Choose photo source
                </p>
                <div className="mt-2 flex flex-wrap gap-2">
                  {PHOTO_OPTIONS.map((option) => {
                    const isSelected = selectedPhotoUrls.includes(option.url)

                    return (
                      <button
                        key={option.url}
                        type="button"
                        onClick={() => togglePhotoUrl(option.url)}
                        className={
                          isSelected
                            ? 'rounded-full border border-ink-900 bg-ink-900 px-3.5 py-1.5 text-[13px] font-medium text-canvas-soft'
                            : 'rounded-full border border-ink-200 bg-white px-3.5 py-1.5 text-[13px] font-medium text-ink-900'
                        }
                      >
                        {option.label}
                      </button>
                    )
                  })}
                </div>
              </div>

              <div>
                <p className="text-[11px] font-semibold tracking-[0.14em] text-ink-500 uppercase">
                  Add image URL
                </p>
                <div className="mt-2 flex flex-col gap-2 sm:flex-row">
                  <input
                    value={customPhotoUrl}
                    onChange={(e) => setCustomPhotoUrl(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault()
                        addCustomPhotoUrl()
                      }
                    }}
                    placeholder="https://example.com/photo.jpg"
                    className="h-10 flex-1 rounded-full border border-ink-200 bg-canvas-soft px-3.5 text-sm text-ink-900 outline-none focus:border-ink-400"
                  />
                  <button
                    type="button"
                    onClick={addCustomPhotoUrl}
                    className="rounded-full border border-ink-200 bg-white px-3.5 py-2 text-[13px] font-medium text-ink-900"
                  >
                    Add URL
                  </button>
                </div>
              </div>

              <div className="rounded-[16px] border border-ink-100 bg-canvas-soft px-3.5 py-3">
                <p className="text-[11px] font-semibold tracking-[0.14em] text-ink-500 uppercase">
                  Selected photos
                </p>
                {hasSelectedPhotos ? (
                  <div className="mt-2 flex flex-wrap gap-2">
                    {selectedPhotoUrls.map((url) => (
                      <span
                        key={url}
                        className="rounded-full border border-sage-200 bg-white px-3 py-1 text-[12px] text-ink-700"
                      >
                        {url.length > 60 ? `${url.slice(0, 60)}…` : url}
                      </span>
                    ))}
                  </div>
                ) : (
                  <p className="mt-2 text-sm text-ink-500">
                    Select at least one photo URL to unlock submit.
                  </p>
                )}
              </div>
            </div>
          </Card>
        </div>
        {messages.map((msg, i) => (
          <div key={`${msg.role}-${i}`} className="animate-fade">
            <ChatMessage msg={msg} showPhotoUpload={false} onUpload={() => undefined} />
          </div>
        ))}

        <div ref={responseRef}>
          {loading && (
            <div className="animate-fade">
              <DiagnosisShimmer />
            </div>
          )}

          {submitError && (
            <div className="rounded-[16px] border border-ink-100 bg-white px-4 py-3 text-sm text-ink-700">
              {submitError}
            </div>
          )}

          {job && (
            <Card className="p-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-[11px] font-semibold tracking-[0.14em] text-ink-500 uppercase">
                    Job status
                  </p>
                  <p className="mt-1 text-sm text-ink-900">
                    {job.status ?? 'Processing'}
                  </p>
                </div>
                <span className="rounded-full bg-sage-100 px-2.5 py-1 text-[11px] font-semibold text-sage-700">
                  {job.jobId || 'pending'}
                </span>
              </div>

              {job.diagnosis ? (
                <div className="mt-4 space-y-3">
                  <div>
                    <p className="text-[11px] font-semibold tracking-[0.14em] text-ink-500 uppercase">
                      Issue
                    </p>
                    <p className="mt-1 text-sm leading-relaxed text-ink-900">
                      {job.diagnosis.issue ?? 'Diagnosis is being finalized.'}
                    </p>
                  </div>

                  <div>
                    <p className="text-[11px] font-semibold tracking-[0.14em] text-ink-500 uppercase">
                      Severity
                    </p>
                    <p className="mt-1 text-sm text-ink-900">
                      {job.diagnosis.severity ?? 'Unknown'}
                    </p>
                  </div>

                  <div>
                    <p className="text-[11px] font-semibold tracking-[0.14em] text-ink-500 uppercase">
                      Scope of work
                    </p>
                    <p className="mt-1 text-sm leading-relaxed text-ink-900">
                      {job.diagnosis.scopeOfWork ?? 'Pending contractor review.'}
                    </p>
                  </div>

                  <div className="grid gap-3 sm:grid-cols-2">
                    <div>
                      <p className="text-[11px] font-semibold tracking-[0.14em] text-ink-500 uppercase">
                        Estimated cost
                      </p>
                      <p className="mt-1 text-sm text-ink-900">
                        {job.diagnosis.estimatedCost?.min ?? 0} - {job.diagnosis.estimatedCost?.max ?? 0}
                      </p>
                    </div>
                    <div>
                      <p className="text-[11px] font-semibold tracking-[0.14em] text-ink-500 uppercase">
                        Confidence
                      </p>
                      <p className="mt-1 text-sm text-ink-900">
                        {job.diagnosis.confidence ? `${Math.round(job.diagnosis.confidence * 100)}%` : 'Pending'}
                      </p>
                    </div>
                  </div>
                </div>
              ) : (
                <p className="mt-3 text-sm leading-relaxed text-ink-700">
                  {job.message ?? 'Job received. AI is analyzing your photos.'}
                </p>
              )}
            </Card>
          )}
        </div>

        {isTyping && (
          <div className="flex items-end gap-2">
            <div className="flex size-7 shrink-0 items-center justify-center rounded-full bg-sage-100">
              <Icon name="sparkles" size={12} color="var(--color-sage-600)" stroke={2} />
            </div>
            <div className="rounded-[4px_18px_18px_18px] border border-ink-100 bg-white">
              <TypingIndicator />
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      <MessageInput
        input={input}
        setInput={setInput}
        onSend={handleSend}
        placeholder="Edit description and submit"
        buttonIcon="check"
        disabled={!hasSelectedPhotos}
      />
    </div>
  )
}
