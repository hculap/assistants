export interface Assistant {
  id: number
  name: string
  description: string
  icon: string
  color: string
  webhook_url: string
  created_at: string
  chat_count: number
}

export interface Chat {
  id: number
  assistant_id: number
  title: string
  created_at: string
  message_count: number
  last_message_at: string | null
  messages?: Message[]
}

export interface Message {
  id: number
  chat_id: number
  role: 'user' | 'assistant' | 'system'
  content: string
  created_at: string
  status: 'pending' | 'processing' | 'completed' | 'error'
  attachments?: Attachment[]
}

export interface Attachment {
  id: number
  message_id: number
  filename: string
  mime_type: string
  file_size: number
  created_at: string
}

export interface CreateAssistantData {
  name: string
  description: string
  icon: string
  color: string
  webhook_url: string
}

export interface SendMessageData {
  chatId?: number
  assistantId: number
  content: string
  attachments?: File[]
  audio?: File
}

export interface ApiResponse<T> {
  data?: T
  error?: string
  message?: string
}

export interface ChatResponse {
  chat: Chat
  messages: Message[]
}

export interface ChatsResponse {
  chats: Chat[]
  total: number
  pages: number
  current_page: number
  has_next: boolean
  has_prev: boolean
}