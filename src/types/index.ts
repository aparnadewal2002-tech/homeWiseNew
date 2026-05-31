export type User = {
  name: string
  initials: string
  email?: string
  avatar?: string
}

export type Home = {
  name: string
  city: string
}

export type ChatMessageRole = 'user' | 'ai'

export type ChatMessage = {
  role: ChatMessageRole
  content?: string | null
  time?: string
  isTyping?: boolean
  typingLabel?: string
  photos?: string[]
  photoAction?: string | null
  photoUploaded?: boolean
  isAnalysis?: boolean
}

export type IconName =
  | 'home'
  | 'messages'
  | 'calendar'
  | 'sparkles'
  | 'plus'
  | 'chevronDown'
  | 'chevronRight'
  | 'arrowLeft'
  | 'logOut'
  | 'arrowRight'
  | 'bell'
  | 'settings'
  | 'help'
  | 'shield'
  | 'mail'
  | 'check'
  | 'mic'
  | 'paperclip'
  | 'camera'
  | 'fileText'
  | 'users'
  | 'trendingUp'
  | 'mapPin'
  | 'refresh'
  | 'arrowUp'
