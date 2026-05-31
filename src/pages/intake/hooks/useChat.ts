import { useCallback, useEffect, useRef, useState } from 'react'
import type { ChatMessage } from '@/types'

export const INITIAL_CHAT_MESSAGES: ChatMessage[] = []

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

    await onSubmit(text)
  }, [input, onSubmit])

  return {
    messages,
    input,
    setInput,
    isTyping: false,
    bottomRef,
    handleSend,
    resetChat,
  }
}
