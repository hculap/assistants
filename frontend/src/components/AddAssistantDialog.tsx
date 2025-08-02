import { useState } from 'react'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import type { CreateAssistantData } from '@/types'

interface AddAssistantDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSubmit: (data: CreateAssistantData) => void
}

const ICONS = ['🤖', '🎯', '💡', '🔧', '📊', '🎨', '📝', '🌟', '🚀', '💭']
const COLORS = [
  '#3B82F6', // blue
  '#EF4444', // red
  '#10B981', // green
  '#F59E0B', // yellow
  '#8B5CF6', // purple
  '#06B6D4', // cyan
  '#F97316', // orange
  '#84CC16', // lime
]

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
          <div>
            <Label>Icon</Label>
            <div className="grid grid-cols-5 gap-2 mt-2">
              {ICONS.map((icon) => (
                <button
                  key={icon}
                  type="button"
                  onClick={() => handleInputChange('icon', icon)}
                  className={`aspect-square flex items-center justify-center text-xl rounded-md border transition-colors ${
                    formData.icon === icon
                      ? 'border-primary bg-primary/10'
                      : 'border-border hover:bg-accent'
                  }`}
                >
                  {icon}
                </button>
              ))}
            </div>
          </div>

          {/* Color */}
          <div>
            <Label>Color</Label>
            <div className="grid grid-cols-4 gap-2 mt-2">
              {COLORS.map((color) => (
                <button
                  key={color}
                  type="button"
                  onClick={() => handleInputChange('color', color)}
                  className={`aspect-square rounded-md border-2 transition-all ${
                    formData.color === color
                      ? 'border-foreground scale-110'
                      : 'border-transparent'
                  }`}
                  style={{ backgroundColor: color }}
                />
              ))}
            </div>
          </div>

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