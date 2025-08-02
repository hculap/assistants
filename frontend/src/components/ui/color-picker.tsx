import { useState } from 'react'
import { Label } from '@/components/ui/label'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { Check, Palette } from 'lucide-react'

interface ColorPickerProps {
  value: string
  onChange: (color: string) => void
  label?: string
}

const PRESET_COLORS = [
  '#3B82F6', // blue
  '#EF4444', // red
  '#10B981', // green
  '#F59E0B', // yellow
  '#8B5CF6', // purple
  '#06B6D4', // cyan
  '#F97316', // orange
  '#84CC16', // lime
  '#F43F5E', // rose
  '#8B5A2B', // brown
  '#6B7280', // gray
  '#000000', // black
]

export default function ColorPicker({ value, onChange, label = 'Color' }: ColorPickerProps) {
  const [customColor, setCustomColor] = useState(value)
  const [isOpen, setIsOpen] = useState(false)

  const handleCustomColorChange = (color: string) => {
    setCustomColor(color)
    if (color.match(/^#[0-9A-Fa-f]{6}$/)) {
      onChange(color)
    }
  }

  const handlePresetColorClick = (color: string) => {
    onChange(color)
    setCustomColor(color)
  }

  return (
    <div className="space-y-2">
      <Label>{label}</Label>
      
      {/* Preset Colors */}
      <div className="grid grid-cols-6 gap-2">
        {PRESET_COLORS.map((color) => (
          <button
            key={color}
            type="button"
            onClick={() => handlePresetColorClick(color)}
            className={`aspect-square rounded-md border-2 transition-all ${
              value === color
                ? 'border-foreground scale-110'
                : 'border-transparent hover:scale-105'
            }`}
            style={{ backgroundColor: color }}
            title={color}
          />
        ))}
      </div>

      {/* Custom Color Picker */}
      <div className="flex items-center space-x-2">
        <div
          className="w-8 h-8 rounded-md border border-border"
          style={{ backgroundColor: value }}
        />
        <Input
          type="text"
          value={customColor}
          onChange={(e) => handleCustomColorChange(e.target.value)}
          placeholder="#000000"
          className="flex-1"
        />
        <Popover open={isOpen} onOpenChange={setIsOpen}>
          <PopoverTrigger asChild>
            <Button variant="outline" size="icon">
              <Palette className="w-4 h-4" />
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-64">
            <div className="space-y-2">
              <Label>Custom Color</Label>
              <Input
                type="color"
                value={value}
                onChange={(e) => {
                  onChange(e.target.value)
                  setCustomColor(e.target.value)
                }}
                className="h-10 w-full"
              />
            </div>
          </PopoverContent>
        </Popover>
      </div>
    </div>
  )
} 