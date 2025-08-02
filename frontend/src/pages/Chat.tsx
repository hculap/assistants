import { useState, useEffect, useRef } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { ArrowLeft, Send, Paperclip, Mic, MicOff, Bot, Menu } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { Card } from '@/components/ui/card'
import { assistantApi, messageApi, handleApiError } from '@/services/api'
import { useToast } from '@/hooks/use-toast'
import { formatDate, generateAvatarColor } from '@/lib/utils'
import ChatSidebar from '@/components/ChatSidebar'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import type { Assistant, Chat as ChatType, Message } from '@/types'

export default function Chat() {
  const { assistantId, chatId } = useParams()
  const navigate = useNavigate()
  const { toast } = useToast()
  
  const [assistant, setAssistant] = useState<Assistant | null>(null)
  const [chat, setChat] = useState<ChatType | null>(null)
  const [messages, setMessages] = useState<Message[]>([])
  const [newMessage, setNewMessage] = useState('')
  const [isLoading, setIsLoading] = useState(true)
  const [isSending, setIsSending] = useState(false)
  const [isRecording, setIsRecording] = useState(false)
  const [attachments, setAttachments] = useState<File[]>([])
  const [sidebarOpen, setSidebarOpen] = useState(true)
  
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const textareaRef = useRef<HTMLTextAreaElement>(null)
  const mediaRecorderRef = useRef<MediaRecorder | null>(null)
  const audioChunksRef = useRef<Blob[]>([])

  useEffect(() => {
    if (assistantId) {
      loadAssistant()
      if (chatId) {
        loadChat()
      }
    }
  }, [assistantId, chatId])

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  useEffect(() => {
    autoResizeTextarea()
  }, [newMessage])

  // Poll for new messages every 2 seconds
  useEffect(() => {
    if (!chat) return

    const interval = setInterval(async () => {
      try {
        const response = await messageApi.getMessages(chat.id)
        
        // Only add new assistant messages, don't touch existing messages
        setMessages(prev => {
          const serverMessages = response.messages || []
          
          // Only get assistant messages from server
          const assistantMessages = serverMessages.filter(msg => msg.role === 'assistant')
          
          // Get existing message IDs (both optimistic and real) to avoid duplicates
          const existingIds = new Set(prev.map(msg => msg.id))
          const newAssistantMessages = assistantMessages.filter(msg => !existingIds.has(msg.id))
          
          // Only add new assistant messages if there are any
          if (newAssistantMessages.length > 0) {
            return [...prev, ...newAssistantMessages]
          }
          
          // Return unchanged if no new messages
          return prev
        })
      } catch (error) {
        console.error('Polling error:', error)
      }
    }, 3000) // Increased to 3 seconds to reduce load

    return () => clearInterval(interval)
  }, [chat])

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  const autoResizeTextarea = () => {
    if (textareaRef.current) {
      const textarea = textareaRef.current
      textarea.style.height = 'auto'
      const scrollHeight = textarea.scrollHeight
      const maxHeight = 128 // max-h-32 = 8rem = 128px
      textarea.style.height = `${Math.min(scrollHeight, maxHeight)}px`
    }
  }

  const loadAssistant = async () => {
    try {
      const assistants = await assistantApi.getAll()
      const foundAssistant = assistants.find(a => a.id === parseInt(assistantId!))
      if (foundAssistant) {
        setAssistant(foundAssistant)
      } else {
        toast({
          title: 'Error',
          description: 'Assistant not found',
          variant: 'destructive',
        })
        navigate('/')
      }
    } catch (error) {
      toast({
        title: 'Error',
        description: handleApiError(error),
        variant: 'destructive',
      })
    } finally {
      setIsLoading(false)
    }
  }

  const loadChat = async () => {
    try {
      const response = await messageApi.getMessages(parseInt(chatId!))
      setChat(response.chat)
      setMessages(response.messages)
    } catch (error) {
      toast({
        title: 'Error',
        description: handleApiError(error),
        variant: 'destructive',
      })
    }
  }

  const handleSendMessage = async () => {
    if (!newMessage.trim() && attachments.length === 0) return
    if (!assistant) return

    // Create optimistic message
    const optimisticMessage: Message = {
      id: -Date.now(), // Use negative ID to avoid conflicts
      chat_id: chat?.id || 0,
      role: 'user',
      content: newMessage,
      created_at: new Date().toISOString(),
      status: 'completed', // Show as completed, not pending
      attachments: attachments.map(file => ({
        id: Date.now(),
        message_id: 0,
        filename: file.name,
        mime_type: file.type,
        file_size: file.size,
        created_at: new Date().toISOString(),
      })),
    }

    // Add optimistic message immediately
    setMessages(prev => [...prev, optimisticMessage])
    
    // Clear the form
    setNewMessage('')
    setAttachments([])
    
    // Reset textarea height
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto'
    }

    try {
      setIsSending(true)

      const response = await messageApi.sendMessage({
        chatId: chat?.id,
        assistantId: assistant.id,
        content: optimisticMessage.content,
        attachments: attachments.length > 0 ? attachments : undefined,
      })

      // Update chat but DON'T add the server message - keep the optimistic one
      setChat(response.chat)

      if (response.transcribed_text) {
        toast({
          title: 'Audio Transcribed',
          description: `"${response.transcribed_text}"`,
        })
      }

    } catch (error) {
      // On error, update the optimistic message status
      setMessages(prev =>
        prev.map(msg =>
          msg.id === optimisticMessage.id
            ? { ...optimisticMessage, status: 'error' }
            : msg
        )
      )
      
      toast({
        title: 'Error',
        description: handleApiError(error),
        variant: 'destructive',
      })
    } finally {
      setIsSending(false)
    }
  }

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files
    if (files) {
      setAttachments(prev => [...prev, ...Array.from(files)])
    }
  }

  const removeAttachment = (index: number) => {
    setAttachments(prev => prev.filter((_, i) => i !== index))
  }

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      const mediaRecorder = new MediaRecorder(stream)
      mediaRecorderRef.current = mediaRecorder
      audioChunksRef.current = []

      mediaRecorder.ondataavailable = (event) => {
        audioChunksRef.current.push(event.data)
      }

      mediaRecorder.onstop = () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/wav' })
        const audioFile = new File([audioBlob], 'recording.wav', { type: 'audio/wav' })
        
        // Send message with audio
        messageApi.sendMessage({
          chatId: chat?.id,
          assistantId: assistant!.id,
          content: newMessage,
          audio: audioFile,
        }).then((response) => {
          setChat(response.chat)
          setMessages(prev => [...prev, response.message])
          setNewMessage('')
          
          // Reset textarea height
          if (textareaRef.current) {
            textareaRef.current.style.height = 'auto'
          }
          
          if (response.transcribed_text) {
            toast({
              title: 'Audio Transcribed',
              description: `"${response.transcribed_text}"`,
            })
          }
        }).catch((error) => {
          toast({
            title: 'Error',
            description: handleApiError(error),
            variant: 'destructive',
          })
        })

        // Stop all tracks
        stream.getTracks().forEach(track => track.stop())
      }

      mediaRecorder.start()
      setIsRecording(true)
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Could not access microphone',
        variant: 'destructive',
      })
    }
  }

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop()
      setIsRecording(false)
    }
  }

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    )
  }

  return (
    <div className="h-screen bg-background flex mobile-safe-area overflow-hidden">
      {/* Sidebar */}
      {assistant && (
        <ChatSidebar
          assistantId={assistant.id}
          assistantName={assistant.name}
          isOpen={sidebarOpen}
          onClose={() => setSidebarOpen(false)}
          onToggle={() => setSidebarOpen(!sidebarOpen)}
        />
      )}
      
      {/* Main Content */}
      <div className={`flex-1 flex flex-col h-full transition-all duration-200 ${sidebarOpen ? 'lg:ml-80' : 'lg:ml-16'}`}>
        {/* Header */}
        <div className="border-b bg-card px-4 h-16 flex items-center space-x-3">
          <Button 
            variant="ghost" 
            size="icon" 
            onClick={() => setSidebarOpen(true)}
            className="lg:hidden"
          >
            <Menu className="h-5 w-5" />
          </Button>
          
          <Button variant="ghost" size="icon" onClick={() => navigate('/')}>
            <ArrowLeft className="h-5 w-5" />
          </Button>
          
          {assistant && (
            <>
              <div
                className="w-8 h-8 rounded-full flex items-center justify-center text-white text-sm font-semibold"
                style={{ backgroundColor: assistant.color || generateAvatarColor(assistant.name) }}
              >
                {assistant.icon || <Bot className="w-4 h-4" />}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center space-x-2">
                  <h1 className="font-semibold truncate">{assistant.name}</h1>
                  {chat?.title && (
                    <span className="text-sm text-muted-foreground">• {chat.title}</span>
                  )}
                </div>
              </div>
            </>
          )}
        </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 min-h-0 bg-muted/30">
        {messages.length === 0 ? (
          <div className="text-center py-16">
            <Bot className="mx-auto h-16 w-16 text-muted-foreground mb-4" />
            <h3 className="text-lg font-semibold mb-2">Start a conversation</h3>
            <p className="text-muted-foreground">
              Send a message to {assistant?.name} to get started
            </p>
          </div>
        ) : (
          messages.map((message) => (
            <div
              key={message.id}
              className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'} message-enter`}
            >
              <Card className={`max-w-[85%] sm:max-w-md ${
                message.role === 'user' 
                  ? 'bg-primary text-primary-foreground' 
                  : 'bg-muted'
              }`}>
                <div className="p-3">
                  <div className="prose prose-sm dark:prose-invert max-w-none break-words">
                    <ReactMarkdown remarkPlugins={[remarkGfm]}>
                      {message.content}
                    </ReactMarkdown>
                  </div>
                  
                  {message.attachments && message.attachments.length > 0 && (
                    <div className="mt-2 space-y-1">
                      {message.attachments.map((attachment) => (
                        <div key={attachment.id} className="text-xs flex items-center space-x-2">
                          <Paperclip className="w-3 h-3" />
                          <span>{attachment.filename}</span>
                        </div>
                      ))}
                    </div>
                  )}
                  
                  <div className={`text-xs mt-2 ${
                    message.role === 'user' 
                      ? 'text-primary-foreground/70' 
                      : 'text-muted-foreground'
                  }`}>
                    {formatDate(message.created_at)}
                    {message.status === 'pending' && ' • Sending...'}
                    {message.status === 'error' && ' • Failed'}
                  </div>
                </div>
              </Card>
            </div>
          ))
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Composer */}
      <div className="border-t bg-card p-4">
        {/* Attachments Preview */}
        {attachments.length > 0 && (
          <div className="mb-3 flex flex-wrap gap-2">
            {attachments.map((file, index) => (
              <div key={index} className="flex items-center space-x-2 bg-muted rounded-md px-2 py-1 text-sm">
                <Paperclip className="w-3 h-3" />
                <span className="truncate max-w-[100px]">{file.name}</span>
                <button
                  onClick={() => removeAttachment(index)}
                  className="text-muted-foreground hover:text-foreground"
                >
                  ×
                </button>
              </div>
            ))}
          </div>
        )}

        <div className="flex items-end space-x-2">
          <div className="flex-1">
            <Textarea
              ref={textareaRef}
              value={newMessage}
              onChange={(e) => setNewMessage(e.target.value)}
              placeholder="Type a message..."
              rows={1}
              className="min-h-[44px] max-h-32 resize-none overflow-y-auto"
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault()
                  handleSendMessage()
                }
              }}
            />
          </div>
          
          <div className="flex space-x-1">
            <input
              ref={fileInputRef}
              type="file"
              multiple
              onChange={handleFileUpload}
              className="hidden"
            />
            
            <Button
              variant="outline"
              size="icon"
              onClick={() => fileInputRef.current?.click()}
              className="touch-target"
            >
              <Paperclip className="h-4 w-4" />
            </Button>
            
            <Button
              variant="outline"
              size="icon"
              onClick={isRecording ? stopRecording : startRecording}
              className={`touch-target ${isRecording ? 'bg-destructive text-destructive-foreground' : ''}`}
            >
              {isRecording ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
            </Button>
            
            <Button
              onClick={handleSendMessage}
              disabled={(!newMessage.trim() && attachments.length === 0) || isSending}
              className="touch-target"
            >
              {isSending ? (
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-current" />
              ) : (
                <Send className="h-4 w-4" />
              )}
            </Button>
          </div>
        </div>
      </div>
    </div>
  </div>
  )
}