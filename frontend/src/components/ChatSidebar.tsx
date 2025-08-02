import { useState, useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { MessageSquare, Plus, Search, Menu, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { chatApi, handleApiError } from '@/services/api'
import { useToast } from '@/hooks/use-toast'
import { formatDate } from '@/lib/utils'
import type { Chat } from '@/types'

interface ChatSidebarProps {
  assistantId: number
  assistantName: string
  isOpen: boolean
  onClose: () => void
  onToggle: () => void
}

export default function ChatSidebar({ assistantId, assistantName, isOpen, onClose, onToggle }: ChatSidebarProps) {
  const navigate = useNavigate()
  const { chatId } = useParams()
  const { toast } = useToast()
  
  const [chats, setChats] = useState<Chat[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')
  const [page, setPage] = useState(1)
  const [hasMore, setHasMore] = useState(true)

  useEffect(() => {
    loadChats()
  }, [assistantId, page])

  const loadChats = async () => {
    try {
      setIsLoading(true)
      const response = await chatApi.getByAssistant(assistantId, page)
      if (page === 1) {
        setChats(response.chats)
      } else {
        setChats(prev => [...prev, ...response.chats])
      }
      setHasMore(response.has_next)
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

  const handleChatSelect = (chat: Chat) => {
    navigate(`/chat/${assistantId}/${chat.id}`)
    onClose()
  }

  const handleNewChat = () => {
    navigate(`/chat/${assistantId}`)
    onClose()
  }

  const handleDeleteChat = async (chat: Chat, event: React.MouseEvent) => {
    event.stopPropagation() // Prevent chat selection
    
    if (!confirm(`Are you sure you want to delete "${chat.title || 'this chat'}"? This action cannot be undone.`)) {
      return
    }

    try {
      await chatApi.delete(chat.id)
      
      // Remove the chat from the local state
      setChats(prev => prev.filter(c => c.id !== chat.id))
      
      // If we're currently viewing this chat, navigate to the assistant page
      if (chatId === chat.id.toString()) {
        navigate(`/chat/${assistantId}`)
      }
      
      toast({
        title: 'Chat deleted',
        description: 'The chat has been deleted successfully.',
      })
    } catch (error) {
      toast({
        title: 'Error',
        description: handleApiError(error),
        variant: 'destructive',
      })
    }
  }

  const filteredChats = chats.filter(chat =>
    chat.title?.toLowerCase().includes(searchQuery.toLowerCase())
  )

  return (
    <>
      {/* Backdrop for mobile */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={onClose}
        />
      )}
      
      {/* Sidebar */}
      <div className={`
        fixed inset-y-0 left-0 z-50 w-80 bg-card border-r transform transition-all duration-200 ease-in-out
        ${isOpen ? 'translate-x-0' : '-translate-x-full'}
        lg:fixed lg:z-50 h-screen
        ${isOpen ? 'lg:w-80 lg:translate-x-0' : 'lg:w-16 lg:translate-x-0'}
      `}>
        <div className="flex flex-col h-full overflow-hidden">
          {/* Header - hidden when minimized on desktop */}
          <div className={`border-b px-4 h-16 flex items-center ${!isOpen ? 'lg:hidden' : ''}`}>
            <div className="flex items-center justify-between w-full">
              <h2 className="font-semibold text-lg lg:block lg:truncate">Chats with {assistantName}</h2>
              <div className="flex items-center space-x-2">
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={onToggle}
                  className="hidden lg:flex lg:items-center lg:justify-center"
                >
                  <Menu className="h-5 w-5" />
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={onClose}
                  className="lg:hidden flex items-center justify-center"
                >
                  ×
                </Button>
              </div>
            </div>
          </div>

          {/* Minimized header - only show when minimized on desktop */}
          {!isOpen && (
            <div className="lg:flex lg:items-center lg:justify-center lg:h-16 lg:border-b">
              <Button
                variant="ghost"
                size="icon"
                onClick={onToggle}
                className="lg:flex lg:items-center lg:justify-center"
              >
                <Menu className="h-5 w-5" />
              </Button>
            </div>
          )}

          {/* Minimized content - only show when minimized on desktop */}
          {!isOpen && (
            <div className="lg:flex lg:flex-col lg:flex-1 lg:items-center">
              {/* Spacer to push + button to bottom */}
              <div className="lg:flex-1"></div>
              
              {/* New Chat Button at bottom */}
              <div className="lg:border-t lg:p-4">
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={handleNewChat}
                  className="lg:flex lg:items-center lg:justify-center"
                >
                  <Plus className="h-5 w-5" />
                </Button>
              </div>
            </div>
          )}

          {/* Content - hidden when minimized on desktop */}
          <div className={`flex flex-col flex-1 overflow-hidden ${!isOpen ? 'lg:hidden' : ''}`}>
            {/* Search */}
            <div className="p-4 border-b flex-shrink-0">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
                <Input
                  placeholder="Search chats..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>

            {/* Chat List - Scrollable */}
            <div className="flex-1 overflow-y-auto min-h-0 scroll-smooth">
              {isLoading && page === 1 ? (
                <div className="p-4 text-center">
                  <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-primary mx-auto"></div>
                </div>
              ) : filteredChats.length === 0 ? (
                <div className="p-4 text-center text-muted-foreground">
                  {searchQuery ? 'No chats found' : 'No chats yet'}
                </div>
              ) : (
                <div className="p-2">
                  {filteredChats.map((chat) => (
                    <div
                      key={chat.id}
                      onClick={() => handleChatSelect(chat)}
                      className={`
                        p-3 rounded-lg cursor-pointer transition-colors group
                        ${chatId === chat.id.toString() 
                          ? 'bg-primary text-primary-foreground' 
                          : 'hover:bg-muted'
                        }
                      `}
                    >
                      <div className="flex items-start space-x-3">
                        <MessageSquare className="w-4 h-4 mt-0.5 flex-shrink-0" />
                        <div className="flex-1 min-w-0">
                          <div className="font-medium truncate">
                            {chat.title || 'New Chat'}
                          </div>
                          <div className="text-xs text-muted-foreground mt-1">
                            {chat.message_count} messages
                          </div>
                          {chat.last_message_at && (
                            <div className="text-xs text-muted-foreground">
                              {formatDate(chat.last_message_at)}
                            </div>
                          )}
                        </div>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={(e) => handleDeleteChat(chat, e)}
                          className={`
                            opacity-0 group-hover:opacity-100 transition-opacity
                            ${chatId === chat.id.toString() 
                              ? 'text-primary-foreground hover:bg-primary/80' 
                              : 'text-muted-foreground hover:text-foreground'
                            }
                          `}
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  ))}
                  
                  {hasMore && (
                    <div className="p-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setPage(prev => prev + 1)}
                        disabled={isLoading}
                        className="w-full"
                      >
                        {isLoading ? 'Loading...' : 'Load More'}
                      </Button>
                    </div>
                  )}
                </div>
              )}
            </div>
            
            {/* New Chat Button - Fixed at bottom */}
            <div className="border-t p-4 flex-shrink-0">
              <Button 
                onClick={handleNewChat}
                className="w-full"
                size="sm"
              >
                <Plus className="w-4 h-4 mr-2" />
                New Chat
              </Button>
            </div>
          </div>
        </div>
      </div>
    </>
  )
} 