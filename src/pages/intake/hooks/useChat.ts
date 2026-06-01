import { useCallback, useEffect, useRef, useState } from 'react'
import type { ChatMessage } from '@/types'
import { PHOTO_SHOTS, STAGES, type ChatStage } from '../constants'

function formatTime() {
  return new Date().toLocaleTimeString([], {
    hour: 'numeric',
    minute: '2-digit',
  })
}

export const INITIAL_CHAT_MESSAGES: ChatMessage[] = [
  {
    role: 'ai',
    content: "What's happening at home?",
    time: formatTime(),
  },
]

const TYPING_DELAY_MS = 1400

export function useChat() {
  const [messages, setMessages] = useState<ChatMessage[]>(INITIAL_CHAT_MESSAGES)
  const [stage, setStage] = useState<ChatStage>(STAGES.INIT)
  const [input, setInput] = useState('')
  const [isTyping, setIsTyping] = useState(false)
  const bottomRef = useRef<HTMLDivElement>(null)
  const typingTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, isTyping])

  useEffect(() => {
    return () => {
      if (typingTimerRef.current) {
        clearTimeout(typingTimerRef.current)
      }
    }
  }, [])

  const resetChat = useCallback(() => {
    if (typingTimerRef.current) {
      clearTimeout(typingTimerRef.current)
      typingTimerRef.current = null
    }

    setMessages(INITIAL_CHAT_MESSAGES)
    setStage(STAGES.INIT)
    setInput('')
    setIsTyping(false)
  }, [])

  const handleSend = useCallback(() => {
    const text = input.trim()
    if (!text || isTyping) {
      return
    }

    const time = formatTime()

    setMessages((current) => [...current, { role: 'user', content: text, time }])
    setInput('')

    if (stage !== STAGES.INIT) {
      return
    }

    setIsTyping(true)
    setMessages((current) => [
      ...current,
      {
        role: 'ai',
        isTyping: true,
        typingLabel: 'One sec, figuring out what I need to see...',
      },
    ])

    typingTimerRef.current = setTimeout(() => {
      setMessages((current) => {
        const withoutTyping = current.filter((message) => !message.isTyping)

        return [
          ...withoutTyping,
          {
            role: 'ai',
            content:
              'Got it. Before I scope this for contractors, I need a couple of photos to rule things out. Specifically these shots:',
            photos: PHOTO_SHOTS,
            time: formatTime(),
          },
        ]
      })
      setIsTyping(false)
      setStage(STAGES.PHOTOS_REQUESTED)
      typingTimerRef.current = null
    }, TYPING_DELAY_MS)
  }, [input, isTyping, stage])

  return {
    messages,
    setMessages,
    stage,
    setStage,
    input,
    setInput,
    isTyping,
    bottomRef,
    handleSend,
    resetChat,
  }
}
