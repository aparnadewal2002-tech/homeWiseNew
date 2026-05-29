import { useCallback, useEffect, useRef, useState } from 'react'
import type { ChatMessage } from '@/types'

const DEFAULT_DESCRIPTION = 'My bathroom sink is leaking and I need someone this week.'

const PHOTO_SHOTS = [
  'Wide shot of the area around the bathroom sink',
  'Close-up of the faucet base or connection point',
  'Photo of any visible water damage or dripping',
]

export const INITIAL_CHAT_MESSAGES: ChatMessage[] = [
  {
    role: 'ai',
    content: "What's happening at home?",
    time: '10:28 AM',
  },
  {
    role: 'user',
    content: DEFAULT_DESCRIPTION,
    time: '10:28 AM',
  },
  {
    role: 'ai',
    isTyping: true,
    typingLabel: 'One sec, figuring out what I need to see...',
  },
  {
    role: 'ai',
    content:
      'Got it. Before I scope this for contractors, I need a couple of photos to rule things out. Specifically these shots:',
    photos: PHOTO_SHOTS,
  },
]

type UseChatOptions = {
  onSubmit?: (description: string) => Promise<void>
}

export function useChat({ onSubmit }: UseChatOptions) {
  const [messages, setMessages] = useState<ChatMessage[]>(INITIAL_CHAT_MESSAGES)
  const [input, setInput] = useState('')
  const bottomRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const resetChat = useCallback(() => {
    setMessages(INITIAL_CHAT_MESSAGES)
    setInput('')
  }, [])

  const handleSend = useCallback(async () => {
    const text = input.trim()
    if (!text || !onSubmit) return

    const time = new Date().toLocaleTimeString([], {
      hour: 'numeric',
      minute: '2-digit',
    })

    setMessages((current) => [
      ...current,
      { role: 'user', content: text, time },
    ])
    setInput('')

    const description =
      messages.find((m) => m.role === 'user')?.content?.toString() ?? DEFAULT_DESCRIPTION

    await onSubmit(description)
  }, [input, messages, onSubmit])

  return {
    messages,
    input,
    setInput,
    bottomRef,
    handleSend,
    resetChat,
  }
}
