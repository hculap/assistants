import { useState } from 'react'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import ColorPicker from '@/components/ui/color-picker'
import EmojiPicker from '@/components/ui/emoji-picker'
import type { CreateAssistantData } from '@/types'

interface AddAssistantDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSubmit: (data: CreateAssistantData) => void
}



export default function AddAssistantDialog({ open, onOpenChange, onSubmit }: AddAssistantDialogProps) {
  const [formData, setFormData] = useState<CreateAssistantData>({
    name: '',
    description: '',
    icon: '🤖',
    color: '#3B82F6',
    webhook_url: '',
  })

  const [errors, setErrors] = useState<Record<string, string>>({})

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()

    // Validate form
    const newErrors: Record<string, string> = {}
    if (!formData.name.trim()) newErrors.name = 'Name is required'
    if (!formData.webhook_url.trim()) newErrors.webhook_url = 'Webhook URL is required'

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors)
      return
    }

    onSubmit(formData)
    
    // Reset form
    setFormData({
      name: '',
      description: '',
      icon: '🤖',
      color: '#3B82F6',
      webhook_url: '',
    })
    setErrors({})
  }

  const handleInputChange = (field: keyof CreateAssistantData, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }))
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }))
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Add New Assistant</DialogTitle>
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

          {/* Webhook URL */}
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
              Create Assistant
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}