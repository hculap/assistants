import axios, { AxiosResponse } from 'axios'
import type {
  Assistant,
  Chat,
  Message,
  CreateAssistantData,
  SendMessageData,
  ChatResponse,
  ChatsResponse,
} from '@/types'

// Create axios instance
const api = axios.create({
  baseURL: '/api',
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  },
})

// Request interceptor
api.interceptors.request.use(
  (config) => {
    console.log(`API Request: ${config.method?.toUpperCase()} ${config.url}`)
    return config
  },
  (error) => {
    console.error('API Request Error:', error)
    return Promise.reject(error)
  }
)

// Response interceptor
api.interceptors.response.use(
  (response) => {
    console.log(`API Response: ${response.status} ${response.config.url}`)
    return response
  },
  (error) => {
    console.error('API Response Error:', error.response?.data || error.message)
    return Promise.reject(error)
  }
)

// Assistant API
export const assistantApi = {
  // Get all assistants
  getAll: async (): Promise<Assistant[]> => {
    const response: AxiosResponse<Assistant[]> = await api.get('/assistants')
    return response.data
  },

  // Create new assistant
  create: async (data: CreateAssistantData): Promise<Assistant> => {
    const response: AxiosResponse<Assistant> = await api.post('/assistants', data)
    return response.data
  },

  // Update assistant
  update: async (id: number, data: CreateAssistantData): Promise<Assistant> => {
    const response: AxiosResponse<Assistant> = await api.put(`/assistants/${id}`, data)
    return response.data
  },

  // Delete assistant
  delete: async (id: number): Promise<{ message: string }> => {
    const response: AxiosResponse<{ message: string }> = await api.delete(`/assistants/${id}`)
    return response.data
  },
}

// Chat API
export const chatApi = {
  // Get chats for an assistant
  getByAssistant: async (assistantId: number, page = 1): Promise<ChatsResponse> => {
    const response: AxiosResponse<ChatsResponse> = await api.get(
      `/chats?assistantId=${assistantId}&page=${page}`
    )
    return response.data
  },

  // Get all chats
  getAll: async (page = 1): Promise<ChatsResponse> => {
    const response: AxiosResponse<ChatsResponse> = await api.get(`/chats?page=${page}`)
    return response.data
  },

  // Delete a chat
  delete: async (chatId: number): Promise<{ message: string }> => {
    const response: AxiosResponse<{ message: string }> = await api.delete(`/chats/${chatId}`)
    return response.data
  },
}

// Message API
export const messageApi = {
  // Get messages for a chat
  getMessages: async (chatId: number, since?: string): Promise<ChatResponse> => {
    const url = since ? `/messages/${chatId}?since=${encodeURIComponent(since)}` : `/messages/${chatId}`
    const response: AxiosResponse<ChatResponse> = await api.get(url)
    return response.data
  },

  // Send a message
  sendMessage: async (data: SendMessageData): Promise<{
    message: Message
    chat: Chat
    status: string
    transcribed_text?: string
  }> => {
    const formData = new FormData()
    
    // Add text data
    if (data.chatId) formData.append('chatId', data.chatId.toString())
    formData.append('assistantId', data.assistantId.toString())
    if (data.content) formData.append('content', data.content)
    
    // Add files
    if (data.attachments) {
      data.attachments.forEach((file, index) => {
        formData.append(`file_${index}`, file)
      })
    }
    
    // Add audio
    if (data.audio) {
      formData.append('audio', data.audio)
    }

    const response = await api.post('/messages', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    })
    
    return response.data
  },
}

// Health check
export const healthApi = {
  check: async (): Promise<{ status: string; service: string; version: string }> => {
    const response = await axios.get('/health')
    return response.data
  },
}

// Error helper
export const handleApiError = (error: any): string => {
  if (error.response?.data?.error) {
    return error.response.data.error
  }
  if (error.message) {
    return error.message
  }
  return 'An unexpected error occurred'
}

export default api