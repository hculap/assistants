import { useState, useEffect } from 'react'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import ColorPicker from '@/components/ui/color-picker'
import EmojiPicker from '@/components/ui/emoji-picker'
import type { CreateAssistantData, Assistant } from '@/types'

interface EditAssistantDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSubmit: (id: number, data: CreateAssistantData) => void
  assistant: Assistant | null
}



export default function EditAssistantDialog({ open, onOpenChange, onSubmit, assistant }: EditAssistantDialogProps) {
  const [formData, setFormData] = useState<CreateAssistantData>({
    name: '',
    description: '',
    icon: '🤖',
    color: '#3B82F6',
    webhook_url: '',
  })

  const [errors, setErrors] = useState<Record<string, string>>({})

  // Update form data when assistant changes
  useEffect(() => {
    if (assistant) {
      setFormData({
        name: assistant.name,
        description: assistant.description || '',
        icon: assistant.icon || '🤖',
        color: assistant.color || '#3B82F6',
        webhook_url: assistant.webhook_url,
      })
      setErrors({})
    }
  }, [assistant])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()

    if (!assistant) return

    // Validate form
    const newErrors: Record<string, string> = {}
    if (!formData.name.trim()) newErrors.name = 'Name is required'
    if (!formData.webhook_url.trim()) newErrors.webhook_url = 'Webhook URL is required'

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors)
      return
    }

    onSubmit(assistant.id, formData)
  }

  const handleInputChange = (field: keyof CreateAssistantData, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }))
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }))
    }
  }

  if (!assistant) return null

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Edit Assistant</DialogTitle>
        </DialogHeader>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Name */}
          <div>
            <Label htmlFor="name">Name *</Label>
            <Input
              id="name"
              value={formData.name}
              onChange={(e) => handleInputChange('name', e.target.value)}
              placeholder="Enter assistant name"
              className={errors.name ? 'border-destructive' : ''}
            />
            {errors.name && (
              <p className="text-sm text-destructive mt-1">{errors.name}</p>
            )}
          </div>

          {/* Description */}
          <div>
            <Label htmlFor="description">Description</Label>
            <Textarea
              id="description"
              value={formData.description}
              onChange={(e) => handleInputChange('description', e.target.value)}
              placeholder="Describe what this assistant does"
              rows={3}
            />
          </div>

          {/* Icon */}
          <EmojiPicker
            value={formData.icon}
            onChange={(icon) => handleInputChange('icon', icon)}
            label="Icon"
          />

          {/* Color */}
          <ColorPicker
            value={formData.color}
            onChange={(color) => handleInputChange('color', color)}
            label="Color"
          />

          {/* Workflow ID */}
          <div>
            <Label htmlFor="webhook_url">Webhook URL *</Label>
            <Input
              id="webhook_url"
              value={formData.webhook_url}
              onChange={(e) => handleInputChange('webhook_url', e.target.value)}
              placeholder="Enter webhook URL (e.g., http://localhost:5678/webhook/your-id)"
              className={errors.webhook_url ? 'border-destructive' : ''}
            />
            {errors.webhook_url && (
              <p className="text-sm text-destructive mt-1">{errors.webhook_url}</p>
            )}
          </div>

          {/* Actions */}
          <div className="flex justify-end space-x-2 pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
            >
              Cancel
            </Button>
            <Button type="submit">
              Update Assistant
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
} 