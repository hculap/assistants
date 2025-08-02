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
    workflow_id: '',
  })

  const [errors, setErrors] = useState<Record<string, string>>({})

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()

    // Validate form
    const newErrors: Record<string, string> = {}
    if (!formData.name.trim()) newErrors.name = 'Name is required'
    if (!formData.workflow_id.trim()) newErrors.workflow_id = 'Workflow ID is required'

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
      workflow_id: '',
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

          {/* Workflow ID */}
          <div>
            <Label htmlFor="workflow_id">n8n Workflow ID *</Label>
            <Input
              id="workflow_id"
              value={formData.workflow_id}
              onChange={(e) => handleInputChange('workflow_id', e.target.value)}
              placeholder="Enter n8n workflow ID"
              className={errors.workflow_id ? 'border-destructive' : ''}
            />
            {errors.workflow_id && (
              <p className="text-sm text-destructive mt-1">{errors.workflow_id}</p>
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