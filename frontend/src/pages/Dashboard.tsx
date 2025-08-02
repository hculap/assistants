import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { Plus, Bot, MessageSquare } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { assistantApi, handleApiError } from '@/services/api'
import { useToast } from '@/hooks/use-toast'
import { generateAvatarColor } from '@/lib/utils'
import type { Assistant } from '@/types'
import AddAssistantDialog from '@/components/AddAssistantDialog'

export default function Dashboard() {
  const [assistants, setAssistants] = useState<Assistant[]>([])
  const [loading, setLoading] = useState(true)
  const [showAddDialog, setShowAddDialog] = useState(false)
  const navigate = useNavigate()
  const { toast } = useToast()

  useEffect(() => {
    loadAssistants()
  }, [])

  const loadAssistants = async () => {
    try {
      setLoading(true)
      const data = await assistantApi.getAll()
      setAssistants(data)
    } catch (error) {
      toast({
        title: 'Error',
        description: handleApiError(error),
        variant: 'destructive',
      })
    } finally {
      setLoading(false)
    }
  }

  const handleAssistantClick = (assistant: Assistant) => {
    navigate(`/chat/${assistant.id}`)
  }

  const handleAddAssistant = async (data: any) => {
    try {
      await assistantApi.create(data)
      setShowAddDialog(false)
      toast({
        title: 'Success',
        description: 'Assistant created successfully',
      })
      loadAssistants() // Refresh the list
    } catch (error) {
      toast({
        title: 'Error',
        description: handleApiError(error),
        variant: 'destructive',
      })
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background p-4 mobile-safe-area">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-responsive-2xl font-bold mb-2">Home Chat Assistants</h1>
          <p className="text-muted-foreground text-responsive">
            Choose an assistant to start chatting
          </p>
        </div>

        {/* Assistants Grid */}
        {assistants.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 mb-6">
            {assistants.map((assistant) => (
              <Card
                key={assistant.id}
                className="cursor-pointer transition-all hover:shadow-lg hover:scale-105 active:scale-95"
                onClick={() => handleAssistantClick(assistant)}
              >
                <CardHeader className="pb-3">
                  <div className="flex items-center space-x-3">
                    <div
                      className="w-10 h-10 rounded-full flex items-center justify-center text-white font-semibold"
                      style={{ backgroundColor: assistant.color || generateAvatarColor(assistant.name) }}
                    >
                      {assistant.icon ? (
                        <span className="text-lg">{assistant.icon}</span>
                      ) : (
                        <Bot className="w-5 h-5" />
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <CardTitle className="text-responsive-lg truncate">
                        {assistant.name}
                      </CardTitle>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <CardDescription className="text-responsive mb-3 line-clamp-2">
                    {assistant.description || 'No description available'}
                  </CardDescription>
                  <div className="flex items-center text-xs text-muted-foreground">
                    <MessageSquare className="w-3 h-3 mr-1" />
                    {assistant.chat_count || 0} conversations
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <div className="text-center py-16">
            <Bot className="mx-auto h-16 w-16 text-muted-foreground mb-4" />
            <h3 className="text-responsive-xl font-semibold mb-2">No assistants yet</h3>
            <p className="text-muted-foreground text-responsive mb-6">
              Create your first assistant to get started
            </p>
          </div>
        )}

        {/* Add Assistant Button */}
        <div className="fixed bottom-6 right-6 sm:static sm:flex sm:justify-center">
          <Button
            onClick={() => setShowAddDialog(true)}
            size="lg"
            className="h-14 w-14 rounded-full sm:h-auto sm:w-auto sm:rounded-md sm:px-6 shadow-lg"
          >
            <Plus className="h-6 w-6 sm:mr-2" />
            <span className="hidden sm:inline">Add Assistant</span>
          </Button>
        </div>

        {/* Add Assistant Dialog */}
        <AddAssistantDialog
          open={showAddDialog}
          onOpenChange={setShowAddDialog}
          onSubmit={handleAddAssistant}
        />
      </div>
    </div>
  )
}